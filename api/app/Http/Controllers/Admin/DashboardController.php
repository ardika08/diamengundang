<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\LeadPresenter;
use App\Models\BookingQuota;
use App\Models\Lead;
use App\Models\LeadMessageLog;
use App\Support\Promo;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

/** `DashboardData` (admin/src/lib/api/types.ts). */
class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $tz = config('diamengundang.timezone');
        $now = Carbon::now($tz);

        $failed = Lead::query()->where('status', 'gagal_kirim')->with('messages')->orderByDesc('created_at')->get()
            ->map(function (Lead $l) {
                $f = $l->failedChannels();
                /** @var LeadMessageLog|null $last */
                $last = collect($f)->sortByDesc('created_at')->first();

                return [
                    'id' => (string) $l->id,
                    'name' => $l->name,
                    'channel' => count($f) > 1 ? 'keduanya' : ($f[0]->channel ?? 'pelanggan'),
                    'reason' => $last?->detail ?? 'Tidak ada keterangan',
                    'failedAt' => ($last?->created_at ?? $l->created_at)->toJSON(),
                ];
            });

        $announcement = Promo::announcement()->data;
        $popup = Promo::popup()->data;
        $announcementLive = Promo::isLive($announcement) && trim($announcement['text'] ?? '') !== '';
        $popupLive = Promo::isLive($popup);
        $quota = BookingQuota::query()->find(Promo::month());
        $nextMonth = Promo::month(1);

        return response()->json([
            'stats' => [
                'newLeads7d' => Lead::query()->where('created_at', '>=', Carbon::now()->subDays(7))->count(),
                'newLeadsToday' => Lead::query()->where('created_at', '>=', $now->copy()->startOfDay()->utc())->count(),
                'failedLeads' => $failed->count(),
                'quota' => $quota?->toArrayPublic(),
                'activePromos' => (int) $announcementLive + (int) $popupLive,
            ],
            'failedLeads' => $failed->values()->all(),
            'recentLeads' => Lead::query()->orderByDesc('created_at')->orderByDesc('id')->limit(5)->get()->map(fn (Lead $l) => LeadPresenter::summary($l))->all(),
            'promos' => [
                'announcement' => trim($announcement['text'] ?? '') !== '' ? ['live' => $announcementLive, 'text' => $announcement['text'], 'endsAt' => $announcement['endsAt'] ?? null] : null,
                'popup' => ['live' => $popupLive, 'endsAt' => $popup['endsAt'] ?? null],
                'nextMonth' => $nextMonth,
                'nextMonthQuotaSet' => BookingQuota::query()->whereKey($nextMonth)->exists(),
            ],
        ]);
    }
}
