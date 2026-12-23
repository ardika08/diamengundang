<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use App\Models\Feature;
use App\Models\InvitationTheme;
use App\Models\RecentActivity;
use App\Models\Testimonial;
use App\Support\Media;
use App\Support\Ordering;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Ordered content lists behind `/api/admin/{list}`: recent-activities | testimonials | features | faqs
 * (admin `listContent/getContent/...(kind)`). FAQ order is per context; the others have one scope.
 */
class ContentController extends Controller
{
    public const LISTS = ['recent-activities' => RecentActivity::class, 'testimonials' => Testimonial::class, 'features' => Feature::class, 'faqs' => Faq::class];

    private const NOUN = ['recent-activities' => 'Aktivitas', 'testimonials' => 'Testimoni', 'features' => 'Fitur', 'faqs' => 'Pertanyaan'];

    public function index(string $list): JsonResponse
    {
        $q = $this->model($list)::query();
        if ($list === 'faqs') {
            $q->orderByRaw("case context when 'landing' then 0 when 'tema' then 1 else 2 end");
        }

        return response()->json($q->orderBy('sort_order')->get()->map->toAdmin()->values());
    }

    public function show(string $list, string $id): JsonResponse
    {
        return response()->json($this->find($list, $id)->toAdmin());
    }

    public function store(Request $request, string $list): JsonResponse
    {
        $class = $this->model($list);
        $data = $this->validated($request, $list);
        $record = new $class($data);
        $record->sort_order = Ordering::next($this->scope($list, $record));
        if ($list === 'testimonials' && $request->hasFile('poster')) {
            $record->poster_path = $this->poster($request);
        }
        $record->save();

        return response()->json($record->toAdmin(), 201);
    }

    public function update(Request $request, string $list, string $id): JsonResponse
    {
        $record = $this->find($list, $id);
        $data = $this->validated($request, $list, $record);
        DB::transaction(function () use ($request, $list, $record, $data) {
            $oldContext = $record->context ?? null;
            $record->fill($data);
            // A changed FAQ context moves the question to the end of the new context.
            if ($list === 'faqs' && $oldContext !== $record->context) {
                $record->sort_order = Ordering::next($this->scope($list, $record));
            }
            if ($list === 'testimonials') {
                if ($request->hasFile('poster')) {
                    $old = $record->poster_path;
                    $record->poster_path = $this->poster($request);
                    Media::delete($old);
                } elseif ($request->boolean('remove_poster')) {
                    Media::delete($record->poster_path);
                    $record->poster_path = null;
                }
            }
            $record->touch();
            $record->save();
            if ($list === 'faqs' && $oldContext !== $record->context) {
                Ordering::renumber(Faq::query()->where('context', $oldContext));
            }
        });

        return response()->json($record->refresh()->toAdmin());
    }

    /** `{ active }` for recent-activities and testimonials. */
    public function setActive(Request $request, string $list, string $id): JsonResponse
    {
        abort_unless(in_array($list, ['recent-activities', 'testimonials'], true), 404);
        $record = $this->find($list, $id);
        $record->update($request->validate(['active' => ['required', 'boolean']]));

        return response()->json(null, 204);
    }

    public function destroy(string $list, string $id): JsonResponse
    {
        $record = $this->find($list, $id);
        DB::transaction(function () use ($list, $record) {
            $record->delete();
            Ordering::renumber($this->scope($list, $record));
        });
        if ($record instanceof Testimonial) {
            Media::delete($record->poster_path);
        }

        return response()->json(null, 204);
    }

    /** Full id list of one scope (FAQ: the context of the first id). */
    public function reorder(Request $request, string $list): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array', 'min:1'], 'ids.*' => ['required']])['ids'];
        $first = $this->model($list)::query()->find((int) $ids[0]);
        if (! $first) {
            abort(response()->json(['message' => 'Daftar berubah. Muat ulang halaman.', 'errors' => (object) []], 422));
        }
        Ordering::apply($this->scope($list, $first), $ids, 'Daftar berubah. Muat ulang halaman.');

        return response()->json(null, 204);
    }

    /** @return class-string<Model> */
    private function model(string $list): string
    {
        return self::LISTS[$list] ?? abort(404);
    }

    private function find(string $list, string $id): Model
    {
        $record = ctype_digit($id) ? $this->model($list)::query()->find((int) $id) : null;
        if (! $record) {
            abort(response()->json(['message' => self::NOUN[$list].' tidak ditemukan. Mungkin sudah dihapus.'], 404));
        }

        return $record;
    }

    private function scope(string $list, Model $record): Builder
    {
        $q = $this->model($list)::query();

        return $list === 'faqs' ? $q->where('context', $record->context) : $q;
    }

    private function validated(Request $request, string $list, ?Model $current = null): array
    {
        return match ($list) {
            'recent-activities' => $this->activity($request),
            'testimonials' => $this->testimonial($request),
            'features' => $this->feature($request, $current),
            'faqs' => $this->faq($request, $current),
        };
    }

    private function activity(Request $request): array
    {
        $d = $request->validate([
            'couple' => ['required', 'string', 'max:40'],
            'theme' => ['required', 'string', 'max:40'],
            'category' => ['nullable', Rule::in(InvitationTheme::CATEGORIES)],
            'active' => ['required', 'boolean'],
        ], ['couple.required' => 'Nama mempelai wajib diisi.', 'theme.required' => 'Nama tema wajib diisi.']);

        return ['couple' => trim($d['couple']), 'theme' => trim($d['theme']), 'category' => $d['category'] ?? null, 'active' => (bool) $d['active']];
    }

    private function testimonial(Request $request): array
    {
        $d = $request->validate([
            'instagram_url' => ['nullable', 'string', 'max:200'],
            'handle' => ['nullable', 'string', 'max:31'],
            'name' => ['nullable', 'string', 'max:40'],
            'quote' => ['nullable', 'string', 'max:90'],
            'active' => ['required', 'boolean'],
            'poster' => ['nullable', 'file', 'max:1024'],
            'remove_poster' => ['nullable', 'boolean'],
        ], ['poster.max' => 'Ukuran poster maksimal 1 MB.', 'quote.max' => 'Kutipan maksimal 90 karakter.']);
        $url = null;
        if (! empty($d['instagram_url'])) {
            $url = Testimonial::normalizeInstagramUrl($d['instagram_url']);
            if (! $url) {
                throw ValidationException::withMessages(['instagram_url' => 'Bukan tautan post atau reel Instagram.']);
            }
        }

        return ['instagram_url' => $url, 'handle' => trim($d['handle'] ?? ''), 'name' => trim($d['name'] ?? ''), 'quote' => trim($d['quote'] ?? ''), 'active' => (bool) $d['active']];
    }

    private function feature(Request $request, ?Model $current): array
    {
        $d = $request->validate([
            'icon' => ['required', Rule::in(Feature::ICONS)],
            'title' => ['required', 'string', 'max:40'],
            'description' => ['required', 'string', 'max:140'],
            'feature_key' => ['nullable', Rule::in(Feature::KEYS)],
        ], ['icon.required' => 'Pilih ikon.', 'icon.in' => 'Pilih ikon dari daftar.', 'title.required' => 'Judul wajib diisi.', 'description.required' => 'Deskripsi wajib diisi.']);
        $key = $d['feature_key'] ?? null;
        if ($key) {
            $dupe = Feature::query()->where('feature_key', $key)->when($current, fn ($q) => $q->whereKeyNot($current->id))->first();
            if ($dupe) {
                throw ValidationException::withMessages(['feature_key' => "Mini-UI ini sudah dipakai fitur {$dupe->title}."]);
            }
        }

        return ['icon' => $d['icon'], 'title' => trim($d['title']), 'description' => trim($d['description']), 'feature_key' => $key];
    }

    private function faq(Request $request, ?Model $current): array
    {
        $d = $request->validate([
            'question' => ['required', 'string', 'max:150'],
            'answer' => ['required', 'string', 'max:600'],
            'context' => ['required', Rule::in(Faq::CONTEXTS)],
        ], ['question.required' => 'Pertanyaan wajib diisi.', 'answer.required' => 'Jawaban wajib diisi.']);
        $question = trim($d['question']);
        $dupe = Faq::query()->where('context', $d['context'])->whereRaw('lower(question) = ?', [mb_strtolower($question)])
            ->when($current, fn ($q) => $q->whereKeyNot($current->id))->exists();
        if ($dupe) {
            throw ValidationException::withMessages(['question' => 'Pertanyaan ini sudah ada di halaman yang sama.']);
        }

        return ['question' => $question, 'answer' => trim($d['answer']), 'context' => $d['context']];
    }

    private function poster(Request $request): string
    {
        return Media::storeImage($request->file('poster'), 'poster', 'posters', [9, 16], 'Rasio poster harus 9:16 (mis. 1080 × 1920 px).');
    }
}
