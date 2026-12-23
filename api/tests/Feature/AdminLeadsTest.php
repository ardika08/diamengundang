<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use ZipArchive;

class AdminLeadsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::query()->create(['name' => 'Admin', 'email' => 'admin@diamengundang.id', 'password' => 'x-12345678']));
        config(['services.starsender.key' => 'k']);
    }

    private function lead(array $a = []): Lead
    {
        $lead = Lead::query()->create(array_merge(['name' => 'Rani', 'whatsapp' => '081234567890', 'event_date' => '2027-05-01', 'city' => 'Bandung', 'source' => 'instagram'], $a));
        if (isset($a['created_at'])) {
            $lead->forceFill(['created_at' => $a['created_at']])->save();
        }

        return $lead;
    }

    public function test_list_filters_counts_and_pagination(): void
    {
        for ($i = 0; $i < 22; $i++) {
            $this->lead(['name' => "Lead {$i}"]);
        }
        $this->lead(['name' => 'Siti Aminah', 'whatsapp' => '085799998888', 'status' => 'dihubungi']);
        $this->lead(['name' => 'Lama', 'status' => 'selesai', 'created_at' => Carbon::parse('2026-01-01 10:00', 'Asia/Jakarta')->utc()]);

        $this->getJson('/api/admin/leads')->assertOk()
            ->assertJsonPath('total', 24)->assertJsonPath('perPage', 20)->assertJsonCount(20, 'items')
            ->assertJsonPath('counts', ['semua' => 24, 'baru' => 22, 'dihubungi' => 1, 'selesai' => 1, 'gagal_kirim' => 0]);
        $this->getJson('/api/admin/leads?page=2')->assertJsonCount(4, 'items')->assertJsonPath('page', 2);
        $this->getJson('/api/admin/leads?q=siti')->assertJsonPath('total', 1)->assertJsonPath('items.0.name', 'Siti Aminah');
        $this->getJson('/api/admin/leads?q=9998')->assertJsonPath('total', 1);
        $this->getJson('/api/admin/leads?status=selesai')->assertJsonPath('total', 1)->assertJsonPath('counts.semua', 24);
        $this->getJson('/api/admin/leads?from=2026-01-01&to=2026-01-01')->assertJsonPath('total', 1)->assertJsonPath('items.0.name', 'Lama');
        $this->getJson('/api/admin/leads?status=bogus')->assertUnprocessable();
    }

    public function test_detail_status_delete(): void
    {
        $lead = $this->lead();
        $lead->messages()->create(['channel' => 'pelanggan', 'status' => 'terkirim', 'detail' => 'ok', 'attempt' => 1]);

        $this->getJson("/api/admin/leads/{$lead->id}")->assertOk()
            ->assertJsonPath('id', (string) $lead->id)->assertJsonPath('eventDate', '2027-05-01')->assertJsonPath('messages.0.channel', 'pelanggan');
        $this->patchJson("/api/admin/leads/{$lead->id}", ['status' => 'dihubungi'])->assertOk()->assertJsonPath('status', 'dihubungi');
        $this->patchJson("/api/admin/leads/{$lead->id}", ['status' => 'gagal_kirim'])->assertUnprocessable();
        $this->deleteJson("/api/admin/leads/{$lead->id}")->assertNoContent();
        $this->getJson("/api/admin/leads/{$lead->id}")->assertNotFound();
        $this->assertDatabaseCount('lead_message_logs', 0);
    }

    public function test_resend_only_failed_channels_success_sets_baru(): void
    {
        $lead = $this->lead(['status' => 'gagal_kirim']);
        $lead->messages()->create(['channel' => 'pelanggan', 'status' => 'terkirim', 'detail' => 'ok', 'attempt' => 1]);
        $lead->messages()->create(['channel' => 'admin', 'status' => 'gagal', 'detail' => 'timeout', 'attempt' => 1]);
        Http::fake(['*' => Http::response(['success' => true, 'message' => 'Success sent message'])]);

        $this->postJson("/api/admin/leads/{$lead->id}/resend")->assertOk()->assertJsonPath('status', 'baru')->assertJsonCount(3, 'messages');
        Http::assertSentCount(1);
        $this->assertSame(2, $lead->messages()->where('channel', 'admin')->max('attempt'));
    }

    public function test_resend_failure_keeps_gagal_kirim_and_logs_attempt(): void
    {
        $lead = $this->lead(['status' => 'gagal_kirim']);
        $lead->messages()->create(['channel' => 'pelanggan', 'status' => 'gagal', 'detail' => 'x', 'attempt' => 1]);
        Http::fake(['*' => Http::response(['success' => false, 'message' => 'Device disconnected'], 400)]);

        $this->postJson("/api/admin/leads/{$lead->id}/resend")->assertStatus(502)->assertJsonPath('message', 'Kirim ulang gagal: HTTP 400: Device disconnected. Coba lagi sebentar lagi.');
        $this->assertSame('gagal_kirim', $lead->refresh()->status);
        $this->assertSame(2, $lead->messages()->max('attempt'));
    }

    public function test_export_is_xlsx_with_text_cells(): void
    {
        $this->lead(['name' => '=HYPERLINK("x")', 'whatsapp' => '081200001111']);
        $this->lead(['name' => 'Bukan', 'status' => 'selesai']);

        $res = $this->get('/api/admin/leads/export?status=baru')->assertOk();
        $this->assertStringContainsString('spreadsheetml', $res->headers->get('Content-Type'));
        $zip = new ZipArchive;
        $this->assertTrue($zip->open($res->getFile()->getPathname()));
        $sheet = $zip->getFromName('xl/worksheets/sheet1.xml');
        $this->assertStringContainsString('t="inlineStr"', $sheet);
        $this->assertStringContainsString('<t xml:space="preserve">081200001111</t>', $sheet);
        $this->assertStringContainsString('=HYPERLINK(&quot;x&quot;)', $sheet);
        $this->assertStringNotContainsString('Bukan', $sheet);
        $this->assertStringNotContainsString('<f>', $sheet);
    }

    public function test_dashboard(): void
    {
        $lead = $this->lead(['status' => 'gagal_kirim']);
        $lead->messages()->create(['channel' => 'admin', 'status' => 'gagal', 'detail' => 'Device disconnected', 'attempt' => 1]);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('stats.newLeadsToday', 1)->assertJsonPath('stats.failedLeads', 1)
            ->assertJsonPath('failedLeads.0.channel', 'admin')->assertJsonPath('failedLeads.0.reason', 'Device disconnected')
            ->assertJsonPath('recentLeads.0.id', (string) $lead->id);
    }

    public function test_settings_validation_and_logo(): void
    {
        Storage::fake('public');
        $this->getJson('/api/admin/settings')->assertOk()->assertJsonPath('leadRecipientWhatsapp', '085924540663')->assertJsonPath('logoUrl', null);

        $this->post('/api/admin/settings', ['_method' => 'PUT', 'lead_recipient_whatsapp' => '0812', 'site_whatsapp' => '085700001111', 'ga4_id' => 'g-1', 'meta_pixel_id' => '12'], ['Accept' => 'application/json'])
            ->assertUnprocessable()->assertJsonValidationErrors(['lead_recipient_whatsapp', 'ga4_id', 'meta_pixel_id']);

        $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="alert(1)"><script>alert(1)</script><a href="javascript:x"><rect width="10" height="10" fill="#005EFF"/></a><use href="https://evil.example/x.svg#a"/></svg>';
        $res = $this->post('/api/admin/settings', [
            '_method' => 'PUT', 'lead_recipient_whatsapp' => '081234567890', 'site_whatsapp' => '085700001111', 'ga4_id' => 'G-ABC123XYZ', 'meta_pixel_id' => '123456789012345',
            'logo' => UploadedFile::fake()->createWithContent('logo.svg', $svg),
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('siteWhatsapp', '085700001111')->assertJsonPath('ga4Id', 'G-ABC123XYZ');

        $path = SiteSetting::current()->logo_path;
        $stored = Storage::disk('public')->get($path);
        $this->assertStringNotContainsString('script', $stored);
        $this->assertStringNotContainsString('onload', $stored);
        $this->assertStringNotContainsString('evil.example', $stored);
        $this->assertStringNotContainsString('<rect', $stored); // inside a dropped <a>
        $this->assertNotNull($res->json('logoUrl'));

        $this->post('/api/admin/settings', ['_method' => 'PUT', 'lead_recipient_whatsapp' => '081234567890', 'site_whatsapp' => '085700001111', 'remove_logo' => '1'], ['Accept' => 'application/json'])
            ->assertOk()->assertJsonPath('logoUrl', null)->assertJsonPath('ga4Id', '');
        Storage::disk('public')->assertMissing($path);
    }
}
