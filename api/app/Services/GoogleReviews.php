<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Google reviews for the site's "Ulasan Google" band (PRD §9.7), via Places API (New) Place Details:
 * GET https://places.googleapis.com/v1/places/{GOOGLE_PLACE_ID}, headers X-Goog-Api-Key + X-Goog-FieldMask.
 * Server-side only; the browser never calls Google. Returns the site's `GoogleReviewsData` shape or null
 * (not configured, no reviews, or Google unavailable with nothing cached) so the site shows its Maps fallback.
 */
class GoogleReviews
{
    private const FRESH = 'google-reviews:fresh';

    private const LAST_GOOD = 'google-reviews:last-good';

    public function get(): ?array
    {
        $key = (string) config('services.google_places.key');
        $placeId = (string) config('services.google_places.place_id');
        if ($key === '' || $placeId === '') {
            return null;
        }
        // Wrapped in ['v' => …] because a cached null would otherwise count as a miss.
        $fresh = Cache::get(self::FRESH);
        if (is_array($fresh) && array_key_exists('v', $fresh)) {
            return $fresh['v'];
        }

        $data = $this->fetch($key, $placeId);
        if ($data === false) {
            // Google failed: serve the last good copy for a while instead of hammering the API.
            $last = Cache::get(self::LAST_GOOD);
            Cache::put(self::FRESH, ['v' => $last], now()->addMinutes(10));

            return $last;
        }
        Cache::put(self::FRESH, ['v' => $data], now()->addHours((int) config('services.google_places.cache_hours', 6)));
        Cache::forever(self::LAST_GOOD, $data);

        return $data;
    }

    /** @return array|null|false false = request failed */
    private function fetch(string $key, string $placeId): array|null|false
    {
        try {
            $res = Http::withHeaders([
                'X-Goog-Api-Key' => $key,
                'X-Goog-FieldMask' => 'displayName,rating,userRatingCount,reviews,googleMapsUri',
            ])->acceptJson()->timeout(10)->get('https://places.googleapis.com/v1/places/'.rawurlencode($placeId), ['languageCode' => 'id']);
        } catch (Throwable $e) {
            Log::warning('Google Places request failed', ['error' => $e->getMessage()]);

            return false;
        }
        if (! $res->successful()) {
            Log::warning('Google Places error', ['status' => $res->status(), 'body' => mb_strimwidth($res->body(), 0, 300)]);

            return false;
        }

        $reviews = collect($res->json('reviews') ?? [])->map(fn (array $r) => array_filter([
            'authorName' => $r['authorAttribution']['displayName'] ?? null,
            'authorUrl' => $r['authorAttribution']['uri'] ?? null,
            'profilePhotoUrl' => $r['authorAttribution']['photoUri'] ?? null,
            'rating' => (int) ($r['rating'] ?? 0),
            'relativeTime' => $r['relativePublishTimeDescription'] ?? '',
            'text' => trim((string) ($r['text']['text'] ?? $r['originalText']['text'] ?? '')),
            'originalUrl' => $r['googleMapsUri'] ?? null,
        ], fn ($v) => $v !== null))->filter(fn (array $r) => ($r['authorName'] ?? '') !== '' && ($r['text'] ?? '') !== '')->values()->all();

        if (! $reviews) {
            return null;
        }

        return [
            'placeName' => (string) ($res->json('displayName.text') ?? 'Diamengundang'),
            'rating' => (float) ($res->json('rating') ?? 0),
            'totalRatings' => (int) ($res->json('userRatingCount') ?? count($reviews)),
            'mapsUrl' => (string) config('services.google_places.maps_url'),
            'writeReviewUrl' => 'https://search.google.com/local/writereview?placeid='.rawurlencode($placeId),
            'reviews' => $reviews,
        ];
    }
}
