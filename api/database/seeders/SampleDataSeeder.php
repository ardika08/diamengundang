<?php

namespace Database\Seeders;

use App\Models\BookingFeedItem;
use App\Models\BookingQuota;
use App\Models\GuestbookPackage;
use App\Models\InvitationTheme;
use App\Models\RecentActivity;
use App\Models\Testimonial;
use App\Support\Promo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * LOCAL ONLY: invented sample themes, packages, names and quotes (same as the admin mock) so the CMS is not empty
 * during development. Never run in production: real data comes from the owner (PRD §16).
 */
class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        if (! InvitationTheme::query()->exists()) {
            $base = ['RSVP tamu online', 'Buku tamu digital', 'Musik latar'];
            $photo = ['Galeri hingga 25 foto', 'RSVP tamu online', 'Buku tamu digital', 'Musik latar', 'Countdown acara'];
            $themes = [
                ['Garden 001', 'Aesthetic', 249000, 149000, true, 'Nuansa taman yang tenang dengan tipografi serif lembut. Cocok untuk pernikahan siang di ruang terbuka.'],
                ['Serene', 'Aesthetic', 199000, 129000, true, 'Desain minimal dengan banyak ruang kosong dan alur yang lapang.'],
                ['Dusty Rose', 'Aesthetic', 299000, 179000, false, 'Sentuhan merah muda yang lembut dengan aksen tipis.'],
                ['Aurora', 'Platinum', 499000, 299000, true, 'Biru malam dengan aksen emas dan lengkungan megah.'],
                ['Monochrome', 'Platinum', 449000, 279000, false, 'Hitam-putih editorial dengan kontras tinggi.'],
                ['Royal Jawa', 'Exclusive', 1299000, 899000, true, 'Perpaduan adat Jawa dan tata letak modern.'],
                ['Maharani', 'Exclusive', 1499000, 999000, true, 'Merah marun dengan detail emas dan tipografi serif besar.'],
            ];
            foreach ($themes as $i => [$name, $cat, $normal, $discount, $best, $desc]) {
                $slug = Str::slug($name);
                InvitationTheme::query()->create([
                    'name' => $name, 'category' => $cat, 'normal_price' => $normal, 'discount_price' => $discount, 'best_seller' => $best,
                    'description' => $desc, 'features' => $cat === 'Aesthetic' ? $base : $photo,
                    'checkout_url' => "https://app.diamengundang.id/checkout/{$slug}/", 'demo_url' => "https://diamengundang.id/demo/{$slug}", 'sort_order' => $i + 1,
                ]);
            }
        }

        if (! GuestbookPackage::query()->exists()) {
            $packages = [
                ['tanpa', 'Basic', 'Contoh paket untuk acara kecil.', 500000, 350000, false, ['QR Code Check-in', 'Dashboard', 'Laporan Export']],
                ['tanpa', 'Gold', 'Contoh paket paling lengkap untuk resepsi.', 1200000, 900000, true, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management']],
                ['tanpa', 'Platinum', 'Contoh paket dengan semua fitur.', 2000000, null, false, ['Semua fitur Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize']],
                ['pakai', 'Usher Basic', 'Contoh paket dengan usher untuk acara kecil.', 1000000, 750000, false, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'Portal Usher']],
                ['pakai', 'Usher Gold', 'Contoh paket dengan usher untuk resepsi.', 2200000, 1800000, true, ['QR Code Check-in', 'Dashboard', 'Laporan Export', 'WhatsApp Official', 'Souvenir Management', 'Portal Usher']],
                ['pakai', 'Usher Platinum', 'Contoh paket dengan usher dan semua fitur.', 3500000, null, false, ['Semua fitur Usher Gold', 'Selfie Check-in', 'Layar Sapa', 'Table Management', 'Doorprize']],
            ];
            foreach ($packages as $i => [$mode, $name, $desc, $normal, $discount, $popular, $features]) {
                GuestbookPackage::query()->create(['usher_mode' => $mode, 'name' => $name, 'description' => $desc, 'normal_price' => $normal, 'discount_price' => $discount, 'popular' => $popular, 'features' => $features, 'sort_order' => ($i % 3) + 1]);
            }
        }

        if (! RecentActivity::query()->exists()) {
            foreach ([['Raka & Nadia', 'Tema Garden 001', 'Aesthetic'], ['Bima & Sekar', 'Tema Royal Jawa', 'Exclusive'], ['Fajar & Laras', 'Tema Serene', 'Platinum'], ['Dimas & Ayu', 'Tema Monochrome', 'Platinum']] as $i => [$couple, $theme, $cat]) {
                RecentActivity::query()->create(['couple' => $couple, 'theme' => $theme, 'category' => $cat, 'active' => true, 'sort_order' => $i + 1]);
            }
        }

        // Booking popup live for the current WIB month with a quota and a few sample feed entries (one without consent).
        $popup = Promo::popup();
        if (! ($popup->data['active'] ?? false)) {
            $start = Carbon::now('Asia/Jakarta')->startOfMonth();
            $popup->update(['data' => ['active' => true, 'startsAt' => $start->toIso8601String(), 'endsAt' => $start->copy()->endOfMonth()->toIso8601String()]]);
        }
        if (! BookingQuota::query()->exists()) {
            BookingQuota::query()->create(['month' => Promo::month(), 'quota' => 30, 'filled' => 18]);
        }
        if (! BookingFeedItem::query()->exists()) {
            foreach ([['Raka & Nisa', 3, 18, true], ['Arga & Kirana', 2, 60, false], ['Dimas & Laras', 2, 104, true], ['Fajar & Intan', null, 185, true]] as [$name, $months, $minutes, $consent]) {
                BookingFeedItem::query()->create([
                    'name' => $name, 'event_date' => $months ? Carbon::now('Asia/Jakarta')->addMonths($months)->toDateString() : null,
                    'booked_at' => Carbon::now()->subMinutes($minutes), 'source' => $months ? 'form' : 'manual', 'consent' => $consent,
                ]);
            }
        }

        if (! Testimonial::query()->exists()) {
            foreach ([['Nadia & Raka', 'Undangannya cantik, tamu gampang membukanya.'], ['Diandra & Bayu', 'Buku tamu digitalnya bikin acara lebih rapi.'], ['Salsa & Arga', 'Fitur RSVP membantu kami menghitung tamu.']] as $i => [$name, $quote]) {
                Testimonial::query()->create(['handle' => '@namaartis', 'name' => $name, 'quote' => $quote, 'active' => true, 'sort_order' => $i + 1]);
            }
        }
    }
}
