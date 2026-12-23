<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicLeadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.starsender.key' => 'test-key', 'services.starsender.url' => 'https://api.starsender.online/api/send']);
    }

    private function payload(array $over = []): array
    {
        return array_merge([
            'name' => '  Rani   Wijaya ',
            'whatsapp' => '+62 812-3456-7890',
            'eventDate' => Carbon::now('Asia/Jakarta')->addMonth()->toDateString(),
            'city' => 'Bandung',
            'source' => 'instagram',
            'sourceOther' => 'ignored',
            'website' => '',
        ], $over);
    }

    public function test_lead_is_saved_then_both_messages_are_sent_and_logged(): void
    {
        Http::fake(['api.starsender.online/*' => Http::response(['success' => true, 'data' => [], 'message' => 'Success sent message'])]);
        SiteSetting::current()->update(['lead_recipient_whatsapp' => '081100002222']);

        $this->postJson('/api/leads', $this->payload())->assertCreated()->assertJson(['ok' => true]);

        $lead = Lead::query()->sole();
        $this->assertSame('Rani Wijaya', $lead->name);
        $this->assertSame('081234567890', $lead->whatsapp);
        $this->assertNull($lead->source_other);
        $this->assertSame('baru', $lead->status);
        $this->assertSame(2, $lead->messages()->where('status', 'terkirim')->where('attempt', 1)->count());

        Http::assertSent(fn (Request $r) => $r->hasHeader('Authorization', 'test-key') && $r['to'] === '081234567890' && $r['messageType'] === 'text'
            && $r['body'] === "Halo Rani Wijaya,\n\nTerima kasih telah menghubungi kami. silahkan beritahu kami apa yang bisa dibantu untuk layanan Undangan Website & Bukutamu Digital.");
        Http::assertSent(fn (Request $r) => $r['to'] === '081100002222' && str_contains($r['body'], 'Nama: Rani Wijaya')
            && str_contains($r['body'], 'Kota: Bandung') && str_contains($r['body'], 'Sumber: Instagram') && str_contains($r['body'], 'WIB'));
    }

    public function test_failed_send_marks_lead_gagal_kirim_with_reason_per_channel(): void
    {
        Http::fake(['api.starsender.online/*' => Http::sequence()
            ->push(['success' => true, 'message' => 'Success sent message'])
            ->push(['success' => false, 'message' => 'Device disconnected'], 400)]);

        $this->postJson('/api/leads', $this->payload())->assertCreated();

        $lead = Lead::query()->sole();
        $this->assertSame('gagal_kirim', $lead->status);
        $this->assertSame('terkirim', $lead->messages()->where('channel', 'pelanggan')->value('status'));
        $this->assertSame('HTTP 400: Device disconnected', $lead->messages()->where('channel', 'admin')->value('detail'));
    }

    public function test_missing_api_key_is_an_honest_failure(): void
    {
        config(['services.starsender.key' => '']);
        Http::fake();

        $this->postJson('/api/leads', $this->payload())->assertCreated();

        $this->assertSame('gagal_kirim', Lead::query()->sole()->status);
        Http::assertNothingSent();
    }

    public function test_honeypot_returns_success_without_saving_or_sending(): void
    {
        Http::fake();
        $this->postJson('/api/leads', $this->payload(['website' => 'http://spam.example']))->assertCreated();
        $this->assertSame(0, Lead::query()->count());
        Http::assertNothingSent();
    }

    public function test_server_side_validation_matches_the_form(): void
    {
        Http::fake();
        $this->postJson('/api/leads', $this->payload([
            'name' => 'A', 'whatsapp' => '0712345', 'eventDate' => Carbon::now('Asia/Jakarta')->subDay()->toDateString(),
            'city' => '', 'source' => 'lainnya', 'sourceOther' => '',
        ]))->assertUnprocessable()->assertJsonValidationErrors(['name', 'whatsapp', 'eventDate', 'city', 'sourceOther'])
            ->assertJsonPath('errors.eventDate.0', 'Tanggal acara tidak boleh sebelum hari ini.');
        $this->assertSame(0, Lead::query()->count());
    }

    public function test_booking_form_needs_only_name_and_whatsapp(): void
    {
        Http::fake(['*' => Http::response(['success' => true, 'message' => 'ok'])]);
        $this->postJson('/api/leads', ['origin' => 'booking', 'name' => 'Dimas', 'whatsapp' => '085700001111', 'theme' => 'Sakura Bloom', 'website' => ''])->assertCreated();

        $lead = Lead::query()->sole();
        $this->assertSame(['booking', null, null, 'Sakura Bloom'], [$lead->origin, $lead->city, $lead->source, $lead->theme]);
        Http::assertSent(fn (Request $r) => str_contains($r['body'], 'Booking slot baru') && str_contains($r['body'], 'Tema: Sakura Bloom'));
    }

    public function test_rate_limit(): void
    {
        Http::fake(['*' => Http::response(['success' => true, 'message' => 'ok'])]);
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/leads', $this->payload())->assertCreated();
        }
        $this->postJson('/api/leads', $this->payload())->assertStatus(429);
    }

    public function test_cors_allows_the_site_origin_only(): void
    {
        $this->call('OPTIONS', '/api/leads', [], [], [], ['HTTP_ORIGIN' => 'http://127.0.0.1:5174', 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST'])
            ->assertHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:5174');
        $this->assertNull($this->call('OPTIONS', '/api/leads', [], [], [], ['HTTP_ORIGIN' => 'https://evil.example', 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST'])
            ->headers->get('Access-Control-Allow-Origin'));
    }
}
