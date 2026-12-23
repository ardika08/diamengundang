<?php

namespace Tests\Feature;

use App\Models\Faq;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminContentTest extends TestCase
{
    use RefreshDatabase;

    private const JSON = ['Accept' => 'application/json'];

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seed(ContentSeeder::class);
        $this->actingAs(User::query()->create(['name' => 'Admin', 'email' => 'admin@diamengundang.id', 'password' => 'x-12345678']));
    }

    public function test_activity_crud_toggle_reorder(): void
    {
        $a = $this->postJson('/api/admin/recent-activities', ['couple' => 'Raka & Nadia', 'theme' => 'Tema Garden', 'category' => null, 'active' => true])->assertCreated()->json();
        $b = $this->postJson('/api/admin/recent-activities', ['couple' => 'Bima & Sekar', 'theme' => 'Tema Jawa', 'category' => 'Exclusive', 'active' => true])->assertCreated()->assertJsonPath('order', 2)->json();
        $this->patchJson("/api/admin/recent-activities/{$a['id']}", ['active' => false])->assertNoContent();
        $this->getJson("/api/admin/recent-activities/{$a['id']}")->assertJsonPath('active', false);
        $this->putJson('/api/admin/recent-activities/order', ['ids' => [$b['id'], $a['id']]])->assertNoContent();
        $this->getJson('/api/admin/recent-activities')->assertJsonPath('0.couple', 'Bima & Sekar');
        $this->postJson('/api/admin/recent-activities', ['couple' => '', 'theme' => 'x', 'active' => true])->assertJsonValidationErrors('couple');
        $this->patchJson('/api/admin/faqs/1', ['active' => true])->assertNotFound();
        $this->getJson('/api/admin/recent-activities/999')->assertNotFound()->assertJsonPath('message', 'Aktivitas tidak ditemukan. Mungkin sudah dihapus.');
    }

    public function test_testimonial_instagram_normalized_and_poster(): void
    {
        $t = $this->post('/api/admin/testimonials', [
            'instagram_url' => 'instagram.com/reels/AbC_123/?igsh=xyz', 'handle' => '@nadia', 'name' => 'Nadia', 'quote' => 'Cantik.', 'active' => '1',
            'poster' => UploadedFile::fake()->image('p.jpg', 1080, 1920),
        ], self::JSON)->assertCreated()->assertJsonPath('instagramUrl', 'https://www.instagram.com/reel/AbC_123/')->json();
        $this->assertNotNull($t['posterUrl']);

        $this->post('/api/admin/testimonials', ['instagram_url' => 'https://instagram.com/nadia', 'active' => '1'], self::JSON)
            ->assertJsonPath('errors.instagram_url.0', 'Bukan tautan post atau reel Instagram.');
        $this->post('/api/admin/testimonials', ['active' => '1', 'poster' => UploadedFile::fake()->image('p.jpg', 1000, 1000)], self::JSON)->assertJsonValidationErrors('poster');

        $this->post("/api/admin/testimonials/{$t['id']}", ['_method' => 'PUT', 'instagram_url' => '', 'active' => '0', 'remove_poster' => '1'], self::JSON)->assertOk()
            ->assertJsonPath('posterUrl', null)->assertJsonPath('instagramUrl', null)->assertJsonPath('handle', '');
        $this->assertCount(0, Storage::disk('public')->allFiles('posters'));
    }

    public function test_feature_key_unique_and_icon_whitelist(): void
    {
        $this->getJson('/api/admin/features')->assertJsonCount(10)->assertJsonPath('0.featureKey', 'rsvp');
        $this->postJson('/api/admin/features', ['icon' => 'heart', 'title' => 'Baru', 'description' => 'D.', 'feature_key' => 'rsvp'])
            ->assertJsonPath('errors.feature_key.0', 'Mini-UI ini sudah dipakai fitur RSVP & Ucapan.');
        $this->postJson('/api/admin/features', ['icon' => 'rocket', 'title' => 'Baru', 'description' => 'D.', 'feature_key' => null])->assertJsonValidationErrors('icon');
        $this->putJson('/api/admin/features/1', ['icon' => 'heart', 'title' => 'RSVP', 'description' => 'D.', 'feature_key' => 'rsvp'])->assertOk()->assertJsonPath('title', 'RSVP');
    }

    public function test_faq_context_order_and_move(): void
    {
        $this->getJson('/api/admin/faqs')->assertJsonCount(9);
        $q = $this->postJson('/api/admin/faqs', ['question' => 'Apa itu QR?', 'answer' => 'Kode.', 'context' => 'bukutamu'])->assertCreated()->assertJsonPath('order', 1)->json();
        $this->postJson('/api/admin/faqs', ['question' => 'apa itu qr?', 'answer' => 'x', 'context' => 'bukutamu'])->assertJsonPath('errors.question.0', 'Pertanyaan ini sudah ada di halaman yang sama.');
        $this->postJson('/api/admin/faqs', ['question' => 'Apa itu QR?', 'answer' => 'x', 'context' => 'tema'])->assertCreated();

        // move first landing FAQ to bukutamu → last there, landing renumbered 1..8
        $this->putJson('/api/admin/faqs/1', ['question' => 'Berapa lama undangan selesai dibuat?', 'answer' => 'A.', 'context' => 'bukutamu'])->assertOk()->assertJsonPath('order', 2);
        $this->assertSame(range(1, 8), Faq::query()->where('context', 'landing')->orderBy('sort_order')->pluck('sort_order')->all());

        $this->putJson('/api/admin/faqs/order', ['ids' => ['1', $q['id']]])->assertNoContent();
        $this->assertSame(1, Faq::query()->find(1)->sort_order);
        $this->deleteJson("/api/admin/faqs/{$q['id']}")->assertNoContent();
    }

    public function test_footer_and_pages(): void
    {
        $f = $this->getJson('/api/admin/footer')->assertOk()->assertJsonPath('whatsapp', '085924540663')->assertJsonCount(3, 'groups')->json();
        $body = ['tagline' => 'T', 'whatsapp' => '085924540663', 'email' => 'diamengundang@gmail.com', 'address' => 'A', 'maps_url' => '', 'instagram_url' => 'https://www.instagram.com/diamengundang/', 'tiktok_url' => '',
            'groups' => [['id' => 'produk', 'title' => 'Produk', 'links' => [['label' => 'Tema', 'url' => '/tema'], ['label' => 'Mail', 'url' => 'mailto:a@b.id']]]], 'copyright' => '©{year} Diamengundang'];
        $this->putJson('/api/admin/footer', $body)->assertOk()->assertJsonCount(1, 'groups')->assertJsonPath('mapsUrl', '');
        $this->putJson('/api/admin/footer', array_merge($body, ['copyright' => '© 2026', 'groups' => [['id' => 'x', 'title' => '', 'links' => [['label' => 'X', 'url' => '//evil.example']]]]]))
            ->assertUnprocessable()->assertJsonValidationErrors(['copyright', 'g0', 'g0l0url']);
        $this->assertNotSame($f['updatedAt'], null);

        $this->getJson('/api/admin/pages')->assertJsonCount(2)->assertJsonPath('1.heroHighlight', 'tanpa antre');
        $page = ['_method' => 'PUT', 'hero_title' => 'Bukutamu digital,', 'hero_title_line2' => 'tamu datang tanpa antre', 'hero_highlight' => 'tanpa antri', 'hero_subtitle' => 'S', 'seo_title' => 'Bukutamu', 'seo_description' => ''];
        $this->post('/api/admin/pages/bukutamu', $page, self::JSON)->assertJsonPath('errors.hero_highlight.0', 'Harus sama persis dengan kata di judul.');
        $this->post('/api/admin/pages/bukutamu', array_merge($page, ['hero_highlight' => 'tanpa antre', 'og_image' => UploadedFile::fake()->image('og.png', 1200, 630)]), self::JSON)
            ->assertOk()->assertJsonPath('path', '/bukutamu');
        $this->post('/api/admin/pages/bukutamu', array_merge($page, ['hero_highlight' => '', 'og_image' => UploadedFile::fake()->image('og.png', 800, 800)]), self::JSON)->assertJsonValidationErrors('og_image');
        $this->getJson('/api/admin/pages/blog')->assertNotFound();
    }

    public function test_public_bundle_shows_only_public_data(): void
    {
        $this->postJson('/api/admin/recent-activities', ['couple' => 'Tampil', 'theme' => 'T', 'active' => true]);
        $this->postJson('/api/admin/recent-activities', ['couple' => 'Disembunyikan', 'theme' => 'T', 'active' => false]);
        $this->postJson('/api/admin/guestbook-packages', ['name' => 'Gold', 'usher_mode' => 'pakai', 'description' => 'D', 'normal_price' => 100, 'discount_price' => null, 'popular' => true, 'features' => []]);

        $this->app['auth']->forgetGuards();
        $res = $this->getJson('/api/site/content')->assertOk()
            ->assertJsonCount(1, 'activities')->assertJsonPath('activities.0.couple', 'Tampil')
            ->assertJsonPath('packages.pakai.0.isPopular', true)->assertJsonPath('packages.tanpa', [])
            ->assertJsonCount(9, 'faqs.landing')->assertJsonPath('faqs.tema', [])
            ->assertJsonPath('pages.tema.path', '/tema')->assertJsonPath('footer.copyright', 'Copyright ©{year} All rights reserved | Diamengundang');
        $this->assertStringContainsString('max-age=60', $res->headers->get('Cache-Control'));
        $this->assertStringNotContainsString('updatedAt', $res->getContent());
    }
}
