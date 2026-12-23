<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\LeadPresenter;
use App\Models\Lead;
use App\Services\LeadMessenger;
use App\Support\Xlsx;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/** PRD §6.4 lead management. Filters: q (name or WhatsApp digits), status, from/to = received date in WIB, inclusive. */
class LeadController extends Controller
{
    private const PER_PAGE = 20;

    public function index(Request $request): JsonResponse
    {
        $filters = $this->filters($request);
        $base = $this->query($filters, false);

        $counts = array_fill_keys(Lead::STATUSES, 0);
        foreach ((clone $base)->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status') as $status => $n) {
            $counts[$status] = (int) $n;
        }
        $counts = ['semua' => array_sum($counts)] + $counts;

        $rows = $filters['status'] ? (clone $base)->where('status', $filters['status']) : $base;
        $total = (clone $rows)->count();
        $pages = max(1, (int) ceil($total / self::PER_PAGE));
        $page = min(max(1, (int) $request->query('page', 1)), $pages);
        $items = $rows->orderByDesc('created_at')->orderByDesc('id')->forPage($page, self::PER_PAGE)->get();

        return response()->json([
            'items' => $items->map(fn (Lead $l) => LeadPresenter::summary($l))->all(),
            'total' => $total,
            'page' => $page,
            'perPage' => self::PER_PAGE,
            'counts' => $counts,
        ]);
    }

    public function show(Lead $lead): JsonResponse
    {
        return response()->json(LeadPresenter::detail($lead));
    }

    public function update(Request $request, Lead $lead): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(Lead::MANUAL_STATUSES)]]);
        $lead->update($data);

        return response()->json(LeadPresenter::detail($lead));
    }

    public function destroy(Lead $lead): JsonResponse
    {
        $lead->delete();

        return response()->json(null, 204);
    }

    public function resend(Lead $lead, LeadMessenger $messenger): JsonResponse
    {
        $result = $messenger->resend($lead);
        if (! $result['ok']) {
            return response()->json(['message' => 'Kirim ulang gagal: '.($result['detail'] ?? 'StarSender tidak merespons').'. Coba lagi sebentar lagi.'], 502);
        }

        return response()->json(LeadPresenter::detail($lead->refresh()));
    }

    /** Excel of every match (owner decision 23 Dec 2026), text cells only. */
    public function export(Request $request): BinaryFileResponse
    {
        $tz = config('diamengundang.timezone');
        $rows = $this->query($this->filters($request), true)->orderByDesc('created_at')->orderByDesc('id')->get()
            ->map(fn (Lead $l) => [
                $l->name,
                $l->whatsapp,
                $l->event_date?->toDateString() ?? '',
                $l->city ?? '',
                $l->origin === 'booking' ? 'Booking slot' : (Lead::SOURCES[$l->source] ?? (string) $l->source),
                $l->source_other ?? '',
                Lead::STATUS_LABELS[$l->status] ?? $l->status,
                $l->created_at->copy()->setTimezone($tz)->format('Y-m-d H:i'),
            ])->all();

        $path = Xlsx::write('Leads', ['Nama', 'WhatsApp', 'Tanggal acara', 'Kota', 'Sumber', 'Sumber lainnya', 'Status', 'Masuk (WIB)'], $rows, [24, 16, 14, 16, 20, 20, 12, 18]);
        $name = 'leads-diamengundang-'.Carbon::now($tz)->format('Y-m-d').'.xlsx';

        return response()->download($path, $name, ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])->deleteFileAfterSend();
    }

    /** @return array{q: string, status: ?string, from: ?string, to: ?string} */
    private function filters(Request $request): array
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'status' => ['nullable', Rule::in(Lead::STATUSES)],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        return [
            'q' => trim((string) $request->query('q', '')),
            'status' => $request->query('status') ?: null,
            'from' => $request->query('from') ?: null,
            'to' => $request->query('to') ?: null,
        ];
    }

    private function query(array $f, bool $withStatus): Builder
    {
        $tz = config('diamengundang.timezone');
        $q = Lead::query();
        if ($f['q'] !== '') {
            $digits = preg_replace('/\D/', '', $f['q']);
            // Wildcards are dropped rather than escaped: LIKE escaping differs between MySQL and SQLite.
            $like = '%'.str_replace(['%', '_', '\\'], '', mb_strtolower($f['q'])).'%';
            $q->where(function (Builder $w) use ($like, $digits) {
                $w->whereRaw('lower(name) like ?', [$like]);
                if (strlen($digits) >= 3) {
                    $w->orWhere('whatsapp', 'like', "%{$digits}%");
                }
            });
        }
        if ($f['from']) {
            $q->where('created_at', '>=', Carbon::parse($f['from'], $tz)->startOfDay()->utc());
        }
        if ($f['to']) {
            $q->where('created_at', '<=', Carbon::parse($f['to'], $tz)->endOfDay()->utc());
        }
        if ($withStatus && $f['status']) {
            $q->where('status', $f['status']);
        }

        return $q;
    }
}
