<?php

namespace Tests\Feature;

use App\Models\BookingFeedItem;
use App\Models\Lead;
use App\Models\SiteSetting;
use App\Models\User;
use App\Support\Promo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PromoTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): void
    {
        $this->actingAs(User::query()->firstOrCreate(['email' => 'admin@diamengundang.id'], ['name' => 'Admin', 'password' => 'x-12345678']));
    }

    public function test_announcement_rules_dashboard_and_bundle(): void
    {
        $this->admin();
        $this->getJson('/api/admin/announcement')->assertOk()->assertJsonPath('active', false)->assertJsonPath('color', 'dark');
        $this->putJson('/api/admin/announcement', ['text' => '', 'url' => '//evil.example', 'color' => 'red', 'active' => true, 'starts_at' => '2026-12-10T00:00:00+07:00', 'ends_at' => '2026-12-01T00:00:00+07:00'])
            ->assertUnprocessable()->assertJsonValidationErrors(['text', 'url', 'color', 'ends_at'])->assertJsonPath('errors.text.0', 'Isi teks promo, atau matikan bar.');

        $end = Carbon::now()->addDays(3)->toIso8601String();
        $this->putJson('/api/admin/announcement', ['text' => 'Diskon akhir tahun', 'url' => '/tema', 'color' => 'blue', 'active' => true, 'starts_at' => null, 'ends_at' => $end])
            ->assertOk()->assertJsonPath('url', '/tema');
        $this->getJson('/api/admin/dashboard')->assertJsonPath('stats.activePromos', 1)->assertJsonPath('promos.announcement.live', true)->assertJsonPath('promos.popup.live', false);
        $this->getJson('/api/site/content')->assertJsonPath('announcement.text', 'Diskon akhir tahun')->assertJsonPath('announcement.color', 'blue');

        $this->putJson('/api/admin/announcement', ['text' => 'Diskon akhir tahun', 'url' => null, 'color' => 'dark', 'active' => false, 'starts_at' => null, 'ends_at' => null])->assertOk();
        $this->getJson('/api/site/content')->assertJsonPath('announcement', null);
    }

    public function test_quotas_feed_consent_and_popup(): void
    {
        $this->admin();
        $month = Promo::month();
        $this->putJson("/api/admin/booking/quotas/{$month}", ['quota' => 10, 'filled' => 11])->assertJsonPath('errors.filled.0', 'Tidak boleh lebih dari kuota.');
        $this->putJson('/api/admin/booking/quotas/2026-13', ['quota' => 10, 'filled' => 1])->assertUnprocessable();
        $this->putJson("/api/admin/booking/quotas/{$month}", ['quota' => 30, 'filled' => 18])->assertOk()->assertJsonPath('filled', 18);
        $this->putJson("/api/admin/booking/quotas/{$month}", ['quota' => 30, 'filled' => 30])->assertOk();
        $this->getJson('/api/admin/booking/quotas')->assertJsonCount(1);
        $this->getJson('/api/admin/dashboard')->assertJsonPath('stats.quota.filled', 30)->assertJsonPath('promos.nextMonthQuotaSet', false);

        $this->putJson('/api/admin/booking/popup', ['active' => true, 'starts_at' => Carbon::now()->subDay()->toIso8601String(), 'ends_at' => Carbon::now()->addDays(5)->toIso8601String()])
            ->assertOk()->assertJsonPath('active', true);

        $this->postJson('/api/admin/booking/feed', ['name' => 'Raka & Nisa', 'event_date' => null, 'booked_at' => Carbon::now()->toIso8601String(), 'consent' => false])
            ->assertJsonPath('errors.consent.0', 'Tampilkan nama hanya bila pelanggan sudah setuju.');
        $manual = $this->postJson('/api/admin/booking/feed', ['name' => 'Raka & Nisa', 'event_date' => '2027-03-14', 'booked_at' => Carbon::now()->toIso8601String(), 'consent' => true])
            ->assertCreated()->assertJsonPath('source', 'manual')->json();

        // /booking form lead → hidden feed entry
        Http::fake(['*' => Http::response(['success' => true, 'message' => 'ok'])]);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/leads', ['origin' => 'booking', 'name' => 'Dimas & Laras', 'whatsapp' => '085700001111', 'website' => ''])->assertCreated();
        $form = BookingFeedItem::query()->where('source', 'form')->sole();
        $this->assertFalse($form->consent);

        $bundle = $this->getJson('/api/site/content')->assertOk();
        $bundle->assertJsonCount(1, 'booking.feed')->assertJsonPath('booking.feed.0.name', 'Raka & Nisa')
            ->assertJsonPath('booking.popup.active', true)->assertJsonPath('booking.quotas.0.month', $month);
        $this->assertStringNotContainsString('consent', $bundle->getContent());

        $this->admin();
        $this->patchJson("/api/admin/booking/feed/{$form->id}", ['consent' => true])->assertNoContent();
        $this->getJson('/api/admin/booking/feed')->assertJsonCount(2);
        $this->getJson('/api/site/content')->assertJsonCount(2, 'booking.feed');

        // deleting the lead keeps the approved entry; deleting the entry keeps the lead
        $this->deleteJson('/api/admin/leads/'.$form->lead_id)->assertNoContent();
        $this->assertNull($form->refresh()->lead_id);
        $this->deleteJson("/api/admin/booking/feed/{$manual['id']}")->assertNoContent();
        $this->deleteJson("/api/admin/booking/quotas/{$month}")->assertNoContent();
        $this->deleteJson("/api/admin/booking/quotas/{$month}")->assertNotFound();
        $this->assertSame(0, Lead::query()->count());
    }

    public function test_bundle_settings_are_non_secret(): void
    {
        SiteSetting::current()->update(['site_whatsapp' => '081234567890', 'ga4_id' => 'G-ABC123XYZ']);
        config(['services.starsender.key' => 'secret-key']);
        $res = $this->getJson('/api/site/content')->assertJsonPath('settings.siteWhatsapp', '081234567890')->assertJsonPath('settings.ga4Id', 'G-ABC123XYZ');
        $this->assertStringNotContainsString('secret-key', $res->getContent());
        $this->assertStringNotContainsString('leadRecipient', $res->getContent());
    }

    public function test_google_reviews_proxy(): void
    {
        $this->assertSame('null', $this->getJson('/api/site/reviews')->assertOk()->getContent());

        config(['services.google_places.key' => 'gkey', 'services.google_places.place_id' => 'ChIJabc']);
        Http::fake(['places.googleapis.com/*' => Http::response([
            'displayName' => ['text' => 'Diamengundang - Undangan Website Instan'], 'rating' => 4.8, 'userRatingCount' => 57, 'googleMapsUri' => 'https://maps.google.com/?cid=1',
            'reviews' => [
                ['rating' => 5, 'relativePublishTimeDescription' => '2 minggu lalu', 'text' => ['text' => 'Mantap.'], 'authorAttribution' => ['displayName' => 'Sinta', 'uri' => 'https://maps.google.com/u', 'photoUri' => 'https://lh3.googleusercontent.com/a']],
                ['rating' => 4, 'text' => ['text' => ''], 'authorAttribution' => ['displayName' => 'Kosong']],
            ],
        ])]);
        $this->getJson('/api/site/reviews')->assertOk()->assertJsonPath('totalRatings', 57)->assertJsonCount(1, 'reviews')
            ->assertJsonPath('reviews.0.authorName', 'Sinta')->assertJsonPath('writeReviewUrl', 'https://search.google.com/local/writereview?placeid=ChIJabc');
        Http::assertSent(fn ($r) => $r->hasHeader('X-Goog-Api-Key', 'gkey') && str_contains($r->url(), 'places/ChIJabc'));

        // cached: no second request; Google down after expiry → last good copy
        $this->getJson('/api/site/reviews');
        Http::assertSentCount(1);
        Cache::forget('google-reviews:fresh');
        Http::fake(['places.googleapis.com/*' => Http::response('down', 500)]);
        $this->getJson('/api/site/reviews')->assertJsonPath('reviews.0.authorName', 'Sinta');
    }
}
