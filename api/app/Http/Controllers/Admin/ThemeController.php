<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InvitationTheme;
use App\Support\Media;
use App\Support\Ordering;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Tema Undangan CRUD (multipart, cover 10:13 ≤ 2 MB). */
class ThemeController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(InvitationTheme::query()->orderBy('sort_order')->get()->map->toAdmin()->values());
    }

    public function show(InvitationTheme $theme): JsonResponse
    {
        return response()->json($theme->toAdmin());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $theme = new InvitationTheme($data);
        $theme->sort_order = Ordering::next(InvitationTheme::query());
        if ($request->hasFile('cover')) {
            $theme->cover_path = $this->cover($request);
        }
        $theme->save();

        return response()->json($theme->toAdmin(), 201);
    }

    public function update(Request $request, InvitationTheme $theme): JsonResponse
    {
        $data = $this->validated($request, $theme);
        $theme->fill($data);
        if ($request->hasFile('cover')) {
            $old = $theme->cover_path;
            $theme->cover_path = $this->cover($request);
            Media::delete($old);
        } elseif ($request->boolean('remove_cover')) {
            Media::delete($theme->cover_path);
            $theme->cover_path = null;
        }
        $theme->touch();
        $theme->save();

        return response()->json($theme->toAdmin());
    }

    public function destroy(InvitationTheme $theme): JsonResponse
    {
        DB::transaction(function () use ($theme) {
            $theme->delete();
            Ordering::renumber(InvitationTheme::query());
        });
        Media::delete($theme->cover_path);

        return response()->json(null, 204);
    }

    public function reorder(Request $request): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['required']])['ids'];
        Ordering::apply(InvitationTheme::query(), $ids, 'Daftar tema berubah. Muat ulang halaman.');

        return response()->json(null, 204);
    }

    private function validated(Request $request, ?InvitationTheme $current = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'category' => ['required', Rule::in(InvitationTheme::CATEGORIES)],
            'normal_price' => ['required', 'integer', 'min:1', 'max:100000000'],
            'discount_price' => ['nullable', 'integer', 'min:1', 'lt:normal_price'],
            'best_seller' => ['required', 'boolean'],
            'description' => ['required', 'string', 'max:300'],
            'features' => ['nullable', 'array', 'max:20'],
            'features.*' => ['required', 'string', 'max:80', 'distinct'],
            'checkout_url' => ['required', 'string', 'max:500', 'url:http,https'],
            'demo_url' => ['nullable', 'string', 'max:500', 'url:http,https'],
            'cover' => ['nullable', 'file', 'max:2048'],
            'remove_cover' => ['nullable', 'boolean'],
        ], [
            'name.required' => 'Nama tema wajib diisi.',
            'discount_price.lt' => 'Harga diskon harus lebih kecil dari harga normal.',
            'checkout_url.url' => 'URL checkout harus diawali http:// atau https://.',
            'demo_url.url' => 'URL demo harus diawali http:// atau https://.',
            'cover.max' => 'Ukuran cover maksimal 2 MB.',
        ]);
        $name = trim($data['name']);
        $taken = InvitationTheme::query()->whereRaw('lower(name) = ?', [mb_strtolower($name)])
            ->when($current, fn ($q) => $q->whereKeyNot($current->id))->exists();
        if ($taken) {
            throw ValidationException::withMessages(['name' => 'Nama tema sudah dipakai tema lain.']);
        }

        return [
            'name' => $name,
            'category' => $data['category'],
            'normal_price' => (int) $data['normal_price'],
            'discount_price' => isset($data['discount_price']) ? (int) $data['discount_price'] : null,
            'best_seller' => (bool) $data['best_seller'],
            'description' => trim($data['description']),
            'features' => array_values(array_map('trim', $data['features'] ?? [])),
            'checkout_url' => trim($data['checkout_url']),
            'demo_url' => isset($data['demo_url']) ? trim($data['demo_url']) : null,
        ];
    }

    private function cover(Request $request): string
    {
        return Media::storeImage($request->file('cover'), 'cover', 'covers', [10, 13], 'Rasio cover harus 10:13 (mis. 1000 × 1300 px).');
    }
}
