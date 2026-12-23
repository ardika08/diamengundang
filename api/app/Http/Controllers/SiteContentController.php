<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\FooterController;
use App\Http\Controllers\Admin\PageController;
use App\Models\BookingFeedItem;
use App\Models\BookingQuota;
use App\Models\Faq;
use App\Models\Feature;
use App\Models\GuestbookPackage;
use App\Models\InvitationTheme;
use App\Models\PageSetting;
use App\Models\RecentActivity;
use App\Models\SiteSetting;
use App\Models\Testimonial;
use App\Services\GoogleReviews;
use App\Support\Promo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

/**
 * GET /api/site/content: everything the public site renders from the CMS in one cached response.
 * Only public data: active activities/testimonials, no ids of hidden records, no timestamps.
 * Includes non-secret settings (WhatsApp, GA4/Pixel, logo), the announcement and the booking popup data.
 */
class SiteContentController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $faqs = array_fill_keys(Faq::CONTEXTS, []);
        foreach (Faq::query()->orderBy('sort_order')->get() as $f) {
            $faqs[$f->context][] = $f->toPublic();
        }
        $packages = array_fill_keys(GuestbookPackage::MODES, []);
        foreach (GuestbookPackage::query()->orderBy('sort_order')->get() as $p) {
            $packages[$p->usher_mode][] = $p->toPublic();
        }
        $footer = FooterController::document()->data;
        $settings = SiteSetting::current();
        $announcement = Promo::announcement()->data;
        $popup = Promo::popup()->data;

        return response()->json([
            // Non-secret settings only (PRD §9.8).
            'settings' => [
                'siteWhatsapp' => $settings->site_whatsapp,
                'ga4Id' => $settings->ga4_id,
                'metaPixelId' => $settings->meta_pixel_id,
                'logoUrl' => $settings->logoUrl(),
            ],
            // Sent only when switched on with text; the site still checks the schedule against its clock.
            'announcement' => ($announcement['active'] ?? false) && trim($announcement['text'] ?? '') !== ''
                ? array_intersect_key($announcement, array_flip(['text', 'url', 'color', 'startsAt', 'endsAt'])) : null,
            'booking' => [
                'popup' => ['active' => (bool) ($popup['active'] ?? false), 'startsAt' => $popup['startsAt'] ?? null, 'endsAt' => $popup['endsAt'] ?? null],
                'quotas' => BookingQuota::query()->whereIn('month', [Promo::month(), Promo::month(1)])->orderBy('month')->get()->map->toArrayPublic()->values(),
                // Names are public: consented entries only (PRD §16).
                'feed' => BookingFeedItem::query()->where('consent', true)->orderByDesc('booked_at')->limit(10)->get()->map->toPublic()->values(),
            ],
            'themes' => InvitationTheme::query()->orderBy('sort_order')->get()->map->toPublic()->values(),
            'packages' => $packages,
            'activities' => RecentActivity::query()->where('active', true)->orderBy('sort_order')->get()->map->toPublic()->values(),
            'testimonials' => Testimonial::query()->where('active', true)->orderBy('sort_order')->get()->map->toPublic()->values(),
            'features' => Feature::query()->orderBy('sort_order')->get()->map->toPublic()->values(),
            'faqs' => $faqs,
            'footer' => $footer,
            'pages' => collect(PageController::all())->mapWithKeys(fn (PageSetting $p) => [$p->key => $p->toPublic()]),
        ])->header('Cache-Control', 'public, max-age=60');
    }

    /** GET /api/site/reviews: Google reviews (cached server-side) or null → the site's Maps fallback. */
    public function reviews(GoogleReviews $reviews): Response
    {
        // Literal `null` (response()->json(null) would serialize as {}).
        $data = $reviews->get();

        return response($data === null ? 'null' : json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 200, [
            'Content-Type' => 'application/json',
            'Cache-Control' => 'public, max-age=600',
        ]);
    }
}
