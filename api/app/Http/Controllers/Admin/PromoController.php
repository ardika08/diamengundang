<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BookingFeedItem;
use App\Models\BookingQuota;
use App\Models\SiteDocument;
use App\Support\Promo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Promo: announcement bar, booking popup schedule, monthly quotas, "Booking terbaru" feed. */
class PromoController extends Controller
{
    private const SCHEDULE_MESSAGES = ['ends_at.after' => 'Harus setelah waktu mulai.', 'starts_at.date' => 'Format waktu tidak dikenali.', 'ends_at.date' => 'Format waktu tidak dikenali.'];

    private static function present(SiteDocument $doc): array
    {
        return $doc->data + ['updatedAt' => $doc->updated_at->toJSON()];
    }

    public function announcement(): JsonResponse
    {
        return response()->json(self::present(Promo::announcement()));
    }

    public function updateAnnouncement(Request $request): JsonResponse
    {
        $d = $request->validate([
            'text' => ['nullable', 'string', 'max:120', Rule::requiredIf($request->boolean('active'))],
            'url' => ['nullable', 'string', 'max:300', 'regex:~^(/(?!/)\S*|#\S+|https?://\S+)$~'],
            'color' => ['required', Rule::in(['dark', 'blue'])],
            'active' => ['required', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', ...($request->filled('starts_at') ? ['after:starts_at'] : [])],
        ], self::SCHEDULE_MESSAGES + ['text.required' => 'Isi teks promo, atau matikan bar.', 'url.regex' => 'Pakai /halaman, #bagian, atau https://…']);

        $doc = Promo::announcement();
        $doc->data = [
            'text' => trim($d['text'] ?? ''), 'url' => ($d['url'] ?? '') !== '' ? trim($d['url']) : null, 'color' => $d['color'],
            'active' => (bool) $d['active'], 'startsAt' => Promo::iso($d['starts_at'] ?? null), 'endsAt' => Promo::iso($d['ends_at'] ?? null),
        ];
        $doc->touch();
        $doc->save();

        return response()->json(self::present($doc));
    }

    public function popup(): JsonResponse
    {
        return response()->json(self::present(Promo::popup()));
    }

    public function updatePopup(Request $request): JsonResponse
    {
        $d = $request->validate([
            'active' => ['required', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', ...($request->filled('starts_at') ? ['after:starts_at'] : [])],
        ], self::SCHEDULE_MESSAGES);
        $doc = Promo::popup();
        $doc->data = ['active' => (bool) $d['active'], 'startsAt' => Promo::iso($d['starts_at'] ?? null), 'endsAt' => Promo::iso($d['ends_at'] ?? null)];
        $doc->touch();
        $doc->save();

        return response()->json(self::present($doc));
    }

    public function quotas(): JsonResponse
    {
        return response()->json(BookingQuota::query()->orderBy('month')->get()->map->toArrayPublic()->values());
    }

    public function saveQuota(Request $request, string $month): JsonResponse
    {
        if (! preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)) {
            throw ValidationException::withMessages(['month' => 'Pilih bulan.']);
        }
        $d = $request->validate([
            'quota' => ['required', 'integer', 'min:1', 'max:100000'],
            'filled' => ['required', 'integer', 'min:0', 'lte:quota'],
        ], ['quota.min' => 'Isi angka minimal 1.', 'filled.min' => 'Isi angka 0 atau lebih.', 'filled.lte' => 'Tidak boleh lebih dari kuota.']);
        $q = BookingQuota::query()->updateOrCreate(['month' => $month], ['quota' => (int) $d['quota'], 'filled' => (int) $d['filled']]);

        return response()->json($q->toArrayPublic());
    }

    public function deleteQuota(string $month): JsonResponse
    {
        BookingQuota::query()->whereKey($month)->firstOrFail()->delete();

        return response()->json(null, 204);
    }

    public function feed(): JsonResponse
    {
        return response()->json(BookingFeedItem::query()->orderByDesc('booked_at')->orderByDesc('id')->get()->map->toAdmin()->values());
    }

    /** Manual entry (e.g. a booking that came in via WhatsApp); consent must be confirmed. */
    public function createFeedItem(Request $request): JsonResponse
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'event_date' => ['nullable', 'date_format:Y-m-d'],
            'booked_at' => ['required', 'date'],
            'consent' => ['required', 'accepted'],
        ], ['name.required' => 'Nama tampilan wajib diisi.', 'booked_at.required' => 'Isi waktu booking.', 'consent.accepted' => 'Tampilkan nama hanya bila pelanggan sudah setuju.']);
        $item = BookingFeedItem::query()->create([
            'name' => trim($d['name']), 'event_date' => $d['event_date'] ?? null, 'booked_at' => Carbon::parse($d['booked_at'])->utc(),
            'source' => 'manual', 'consent' => true,
        ]);

        return response()->json($item->toAdmin(), 201);
    }

    public function setConsent(Request $request, BookingFeedItem $item): JsonResponse
    {
        $item->update($request->validate(['consent' => ['required', 'boolean']]));

        return response()->json(null, 204);
    }

    public function deleteFeedItem(BookingFeedItem $item): JsonResponse
    {
        $item->delete();

        return response()->json(null, 204);
    }
}
