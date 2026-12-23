<?php

namespace Tests\Feature;

use App\Models\GuestbookPackage;
use App\Models\InvitationTheme;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminCatalogTest extends TestCase
{
    use RefreshDatabase;

    private const JSON = ['Accept' => 'application/json'];

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->actingAs(User::query()->create(['name' => 'Admin', 'email' => 'admin@diamengundang.id', 'password' => 'x-12345678']));
    }

    private function theme(array $over = []): array
    {
        return array_merge([
            'name' => 'Garden 001', 'category' => 'Aesthetic', 'normal_price' => '249000', 'discount_price' => '149000', 'best_seller' => '1',
            'description' => 'Nuansa taman.', 'features' => ['RSVP tamu online', 'Musik latar'],
            'checkout_url' => 'https://app.diamengundang.id/checkout/garden/', 'demo_url' => '',
        ], $over);
    }

    public function test_theme_crud_with_cover_and_order(): void
    {
        $cover = UploadedFile::fake()->image('cover.jpg', 1000, 1300);
        $a = $this->post('/api/admin/themes', $this->theme(['cover' => $cover]), self::JSON)->assertCreated()
            ->assertJsonPath('order', 1)->assertJsonPath('discountPrice', 149000)->assertJsonPath('demoUrl', null)->assertJsonPath('bestSeller', true)->json();
        $this->assertNotNull($a['coverUrl']);
        $b = $this->post('/api/admin/themes', $this->theme(['name' => 'Aurora', 'category' => 'Platinum', 'discount_price' => '']), self::JSON)->assertCreated()
            ->assertJsonPath('order', 2)->assertJsonPath('discountPrice', null)->json();

        // validation: unique name (case-insensitive), discount < normal, http URL, cover ratio
        $this->post('/api/admin/themes', $this->theme(['name' => 'garden 001', 'discount_price' => '300000', 'checkout_url' => 'ftp://x', 'cover' => UploadedFile::fake()->image('c.jpg', 1000, 1000)]), self::JSON)
            ->assertUnprocessable()->assertJsonValidationErrors(['discount_price', 'checkout_url']);
        $this->post('/api/admin/themes', $this->theme(['name' => 'garden 001']), self::JSON)->assertJsonPath('errors.name.0', 'Nama tema sudah dipakai tema lain.');
        $this->post('/api/admin/themes', $this->theme(['name' => 'Baru', 'cover' => UploadedFile::fake()->image('c.jpg', 1000, 1000)]), self::JSON)
            ->assertJsonPath('errors.cover.0', 'Rasio cover harus 10:13 (mis. 1000 × 1300 px).');

        // update keeps the cover unless replaced/removed; own name is not a duplicate
        $this->post("/api/admin/themes/{$a['id']}", $this->theme(['_method' => 'PUT', 'description' => 'Baru.']), self::JSON)->assertOk()
            ->assertJsonPath('description', 'Baru.')->assertJsonPath('coverUrl', $a['coverUrl']);
        $this->post("/api/admin/themes/{$a['id']}", $this->theme(['_method' => 'PUT', 'remove_cover' => '1']), self::JSON)->assertOk()->assertJsonPath('coverUrl', null);
        $this->assertCount(0, Storage::disk('public')->allFiles('covers'));

        $this->putJson('/api/admin/themes/order', ['ids' => [$b['id'], $a['id']]])->assertNoContent();
        $this->getJson('/api/admin/themes')->assertJsonPath('0.name', 'Aurora')->assertJsonPath('1.order', 2);
        $this->putJson('/api/admin/themes/order', ['ids' => [$b['id']]])->assertUnprocessable()->assertJsonPath('message', 'Daftar tema berubah. Muat ulang halaman.');

        $this->deleteJson("/api/admin/themes/{$b['id']}")->assertNoContent();
        $this->getJson("/api/admin/themes/{$a['id']}")->assertJsonPath('order', 1);
        $this->getJson('/api/admin/themes/999')->assertNotFound();
    }

    public function test_packages_per_mode_move_and_reorder(): void
    {
        $body = fn (array $o = []) => array_merge(['name' => 'Basic', 'usher_mode' => 'tanpa', 'description' => 'Contoh.', 'normal_price' => 500000, 'discount_price' => null, 'popular' => false, 'features' => ['QR Code Check-in']], $o);
        $p1 = $this->postJson('/api/admin/guestbook-packages', $body())->assertCreated()->assertJsonPath('order', 1)->json();
        $p2 = $this->postJson('/api/admin/guestbook-packages', $body(['name' => 'Gold']))->assertCreated()->assertJsonPath('order', 2)->json();
        $this->postJson('/api/admin/guestbook-packages', $body(['name' => 'Basic', 'usher_mode' => 'pakai']))->assertCreated()->assertJsonPath('order', 1);
        $this->postJson('/api/admin/guestbook-packages', $body(['name' => 'basic']))->assertJsonPath('errors.name.0', 'Nama paket sudah dipakai di mode ini.');
        $this->postJson('/api/admin/guestbook-packages', $body(['name' => 'X', 'discount_price' => 600000]))->assertJsonValidationErrors('discount_price');

        // move Basic (tanpa #1) to pakai → last there; tanpa renumbered
        $this->putJson("/api/admin/guestbook-packages/{$p1['id']}", $body(['name' => 'Basic 2', 'usher_mode' => 'pakai']))->assertOk()->assertJsonPath('usherMode', 'pakai')->assertJsonPath('order', 2);
        $this->assertSame(1, GuestbookPackage::query()->find($p2['id'])->sort_order);

        $list = $this->getJson('/api/admin/guestbook-packages')->assertOk()->json();
        $this->assertSame(['tanpa', 'pakai', 'pakai'], array_column($list, 'usherMode'));

        $pakai = GuestbookPackage::query()->where('usher_mode', 'pakai')->orderBy('sort_order')->pluck('id')->map(fn ($i) => (string) $i)->all();
        $this->putJson('/api/admin/guestbook-packages/order', ['usher_mode' => 'pakai', 'ids' => array_reverse($pakai)])->assertNoContent();
        $this->assertSame(1, GuestbookPackage::query()->find($p1['id'])->sort_order);
        $this->putJson('/api/admin/guestbook-packages/order', ['usher_mode' => 'tanpa', 'ids' => $pakai])->assertUnprocessable();

        $this->deleteJson("/api/admin/guestbook-packages/{$p1['id']}")->assertNoContent();
        $this->assertSame([1], GuestbookPackage::query()->where('usher_mode', 'pakai')->pluck('sort_order')->all());
        $this->assertSame(0, InvitationTheme::query()->count());
    }
}
