<?php

namespace Database\Seeders;

use App\Http\Controllers\Admin\FooterController;
use App\Http\Controllers\Admin\PageController;
use App\Models\Faq;
use App\Models\Feature;
use Illuminate\Database\Seeder;

/**
 * Copy the site already shows and that is not invented: footer, product pages, the 9 approved FAQ answers and the
 * 10 feature tiles (web/src/data/{footer,faqs,features}.ts). Runs in every environment, only fills empty tables.
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        FooterController::document();
        PageController::all();

        if (! Feature::query()->exists()) {
            $features = [
                ['rsvp', 'heart', 'RSVP & Ucapan', 'Tamu konfirmasi hadir atau berhalangan, lalu menulis ucapan. Rekap kehadiran tersimpan otomatis.'],
                ['countdown', 'calendar', 'Countdown Timer', 'Hitung mundur menuju hari acara, lengkap dengan tanggal dan jam akad.'],
                ['qr', 'qr', 'QR Check-in', 'Scan QR di pintu masuk, nama tamu langsung tercatat di buku tamu digital.'],
                [null, 'pin', 'Google Maps', 'Lokasi acara yang bisa langsung dibuka tamu di peta.'],
                [null, 'music', 'Musik', 'Musik latar yang menemani tamu saat membuka undangan.'],
                [null, 'images', 'Photo Gallery', 'Galeri hingga 25 foto untuk menampilkan momen berdua.'],
                [null, 'book', 'Love Story', 'Cerita singkat perjalanan kalian, ditampilkan berurutan.'],
                [null, 'gift', 'Wedding Gift', 'Amplop digital untuk tamu yang ingin mengirim hadiah.'],
                [null, 'shirt', 'Dresscode', 'Panduan busana dan palet warna untuk tamu yang hadir.'],
                [null, 'send', 'Kirim via WhatsApp', 'Satu tautan undangan untuk semua tamu, dibagikan lewat WhatsApp.'],
            ];
            foreach ($features as $i => [$key, $icon, $title, $description]) {
                Feature::query()->create(['feature_key' => $key, 'icon' => $icon, 'title' => $title, 'description' => $description, 'sort_order' => $i + 1]);
            }
        }

        if (! Faq::query()->exists()) {
            $faqs = [
                ['Berapa lama undangan selesai dibuat?', 'Setelah pembayaran berhasil, kamu bisa langsung membuat undangan sendiri. Cukup isi data mempelai dan detail acara, dan undangan siap dibagikan dalam 5–10 menit.'],
                ['Apa perbedaan kategori Aesthetic, Platinum, dan Exclusive?', 'Ketiganya dibedakan dari pemakaian foto dan animasi. Aesthetic tanpa foto mempelai, Platinum memakai foto tanpa animasi, dan Exclusive memakai foto sekaligus animasi.'],
                ['Apakah undangan bisa direvisi?', 'Bisa. Kamu bebas mengubah isi undangan sepuasnya, kapan saja, sampai hari acara.'],
                ['Apakah warna dan ornamen tema bisa diubah?', 'Warna, ornamen, dan elemen desain tema tidak bisa diubah sendiri. Kalau ingin tampilan yang berbeda, hubungi admin untuk memesan paket custom desain.'],
                ['Apakah tema bisa diganti setelah membeli?', 'Bisa, selama tema baru masih dalam kategori yang sama dengan tema yang kamu beli.'],
                ['Berapa lama undangan bisa diakses?', 'Undangan tetap aktif tanpa batas waktu selama layanan Diamengundang beroperasi.'],
                ['Metode pembayaran apa saja yang tersedia?', 'Pembayaran diproses melalui payment gateway, jadi tersedia banyak pilihan, termasuk QRIS. Semua metode yang bisa dipakai akan tampil di halaman pembayaran.'],
                ['Apakah ada batasan jumlah tamu dan foto?', 'Jumlah tamu undangan tidak dibatasi. Untuk kategori Platinum dan Exclusive, kamu bisa mengunggah hingga 25 foto, termasuk foto profil mempelai.'],
                ['Apa yang dibutuhkan untuk memakai Bukutamu Digital?', 'Cukup ponsel untuk memindai QR code tamu di lokasi acara. Kalau ingin lebih praktis, tersedia paket lengkap dengan petugas dan perangkat dari tim Diamengundang.'],
            ];
            foreach ($faqs as $i => [$q, $a]) {
                Faq::query()->create(['question' => $q, 'answer' => $a, 'context' => 'landing', 'sort_order' => $i + 1]);
            }
        }
    }
}
