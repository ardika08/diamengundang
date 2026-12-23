# PRD — Diamengundang Landing Page & Admin CMS

## 1. Executive Summary

### Problem Statement

Diamengundang membutuhkan website pemasaran untuk menampilkan layanan Undangan Website dan Bukutamu Digital, mengumpulkan lead calon pelanggan, serta memudahkan admin memperbarui konten, katalog, harga, promo, dan follow-up lead.

Konten dan harga yang sulit diperbarui tanpa CMS dapat memperlambat promosi dan pengelolaan katalog.

### Proposed Solution

Bangun website responsif Diamengundang dengan landing page, halaman Undangan Digital, halaman Bukutamu Digital, form lead, otomasi WhatsApp StarSender, analytics, dan admin CMS satu akun.

CMS memungkinkan admin mengelola katalog, paket, harga, promo, popup, fitur, FAQ, testimoni, footer, lead, serta pengaturan integrasi non-rahasia.

### Success Criteria

- Mendapatkan **50–100 lead per bulan** setelah sistem rilis 100%.
- Setiap lead valid tersimpan di CMS, termasuk saat pengiriman StarSender gagal.
- WhatsApp pelanggan dan admin dikirim otomatis setelah lead berhasil dikirim.
- Admin dapat mengubah konten CMS tanpa perubahan kode atau deployment frontend.
- Event utama tercatat pada GA4 dan Meta Pixel:
  - page view
  - klik CTA form
  - form mulai diisi
  - form berhasil dikirim
  - klik checkout tema/paket
  - popup tampil
  - klik CTA popup

---

## 2. Product Overview

### Brand

Diamengundang

### Target Pengguna

- Calon pengantin
- Wedding organizer

### Produk

- Undangan Digital / Website
- Bukutamu Digital

### Domain dan URL

| Halaman | URL |
|---|---|
| Landing page | `https://diamengundang.id/` |
| Undangan Digital | `https://diamengundang.id/tema` |
| Bukutamu Digital | `https://diamengundang.id/bukutamu` |
| Admin CMS | `https://admin.diamengundang.id` |

### Tech Stack

- Frontend: React + Vite
- Styling: Tailwind CSS
- UI components: shadcn/ui
- Backend CMS/API: Laravel
- Database: MySQL

### Integrasi

- StarSender API untuk WhatsApp pelanggan dan admin
- Mailketing SMTP untuk reset password
- Google Analytics 4
- Meta Pixel

---

## 3. User Personas

### Calon Pengantin

Mencari undangan website digital dan paket bukutamu digital untuk acara pernikahan.

### Wedding Organizer

Mencari layanan undangan digital atau bukutamu digital untuk klien.

### Admin Diamengundang

Satu pemilik akun CMS. Mengelola seluruh konten, promo, katalog, paket, lead, dan follow-up.

---

## 4. User Flow

### 4.1 Flow Pengunjung Landing Page

1. Pengunjung membuka `diamengundang.id`.
2. Sistem mencatat `page_view` pada GA4 dan Meta Pixel.
3. Pengunjung melihat promo announcement bar bila aktif dan masih dalam jadwal.
4. Pengunjung membaca hero, katalog, fitur, testimoni, FAQ, dan CTA.
5. Setelah scroll mencapai 30%, sistem menampilkan popup booking slot bila aktif dan masih dalam jadwal; "Booking Sekarang" membuka `/booking`.
6. Pengunjung dapat:
   - klik CTA hero **Lihat Koleksi Tema** menuju katalog tema (`/tema`);
   - klik CTA hero **Konsultasi Sekarang**, tombol navbar **Order Sekarang**, atau CTA lain menuju form lead;
   - membuka katalog tema Undangan Digital;
   - membuka modal tema;
   - klik checkout;
   - menuju halaman Undangan Digital;
   - menuju halaman Bukutamu Digital.
7. Pengunjung mengisi form lead.
8. Sistem memvalidasi data.
9. Sistem menyimpan lead ke database.
10. Sistem mengirim WhatsApp melalui StarSender:
    - pesan konfirmasi ke pelanggan;
    - notifikasi lead baru ke nomor admin.
11. Jika berhasil, sistem menampilkan pesan:

   > Data berhasil dikirim. Admin Diamengundang akan menghubungi Anda melalui WhatsApp.

12. Jika StarSender gagal:
    - lead tetap tersimpan;
    - status lead menjadi `gagal kirim`;
    - alasan kegagalan tersimpan;
    - admin dapat kirim ulang dari CMS.

### 4.2 Flow Katalog Undangan Digital

1. Pengunjung membuka `/tema` atau section katalog dari landing page.
2. Pengunjung memilih tab kategori: Aesthetic, Platinum, atau Exclusive.
3. Sistem menampilkan tema sesuai kategori.
4. Grid tema:
   - desktop: 4 kolom;
   - tablet: 3 kolom;
   - mobile: 2 kolom.
5. Pengunjung menekan **Muat lebih banyak** bila tersedia tema tambahan.
6. Pengunjung klik kartu tema.
7. Sistem membuka modal detail berisi cover, nama, harga normal, harga diskon, badge Best Seller, deskripsi, fitur, dan tombol checkout.
8. Tombol checkout menuju URL bebas dari CMS.

### 4.3 Flow Bukutamu Digital

1. Pengunjung membuka `/bukutamu`.
2. Pengunjung melihat hero, 5 paket harga, fitur, FAQ, dan CTA.
3. Pengunjung membuka modal detail paket.
4. Modal menampilkan fitur paket dan tombol checkout.
5. Tombol checkout menuju URL bebas dari CMS.
6. CTA memakai form lead yang sama dengan landing page.

### 4.4 Flow Admin CMS

1. Admin membuka `admin.diamengundang.id`.
2. Admin login memakai email dan password.
3. Admin dapat menampilkan atau menyembunyikan password pada field login.
4. Jika lupa password, admin memakai reset password via Mailketing.
5. Admin mengelola konten, katalog, paket, promo, lead, dan pengaturan.
6. Admin membuka detail lead.
7. Admin dapat mencari, memfilter, mengubah status, menghapus, export Excel, melihat riwayat WhatsApp, serta kirim ulang WhatsApp gagal.

---

## 5. MVP Scope

### 5.1 Halaman Publik

| Halaman | URL | Konten |
|---|---|---|
| Landing page | `/` | Navbar, hero, katalog, fitur, testimoni, Bukutamu Digital, Ulasan Google, FAQ, CTA form, footer |
| Undangan Digital | `/tema` | Hero, katalog kategori tema, CTA "Desain custom" (WhatsApp admin), SEO. Tanpa section fitur dan FAQ (keputusan pemilik, 22 Des 2026) |
| Bukutamu Digital | `/bukutamu` | Hero, 5 paket, fitur, FAQ, CTA lead, SEO. Status: hero (§13A.7l) dan section fitur QR Check-in (§13A.7m) selesai; Kirim Undangan (§13A.7n) selesai dan terverifikasi, memakai fakta yang dikonfirmasi pemilik 22 Desember 2026; lalu section 10 fitur Bukutamu Digital (komponen landing §13A.7d dipakai ulang, varian `page`: tanpa tautan ke `/bukutamu` sendiri, satu CTA "Konsultasi" → `/#form-lead`; tombol hero "Lihat Fitur" → `/bukutamu#bukutamu`); lalu section Cara Check-in (`#cara-checkin`, band abu, 3 tab: Scan QR Code lewat kamera HP/tablet atau alat scanner QR, Cari Tamu untuk tamu tanpa QR, Tambah Manual untuk tamu di luar daftar; dikonfirmasi pemilik 22 Desember 2026; demo tablet Portal Usher dengan data contoh, autoplay 6 detik per tab, berhenti saat hover/fokus/di luar layar, reduced motion = frame akhir statis); lalu section Harga (`#harga`, band putih; komponen pihak ketiga `components/ui/pricing.tsx` yang diadaptasi: switch "Tanpa Usher"/"Pakai Usher" (pengganti bulanan/tahunan; keputusan pemilik 22 Desember 2026: masing-masing mode punya 3 paket sendiri) dengan kartu bergaya kipas di ≥1024px (kartu samping 0,94 + digeser ke tengah, Terlaris naik 20px), angka beranimasi + confetti (tanpa keduanya saat reduced motion), harga normal dicoret + chip persen hanya bila diskon valid (aturan §6.5), badge "Terlaris", tombol "Pesan via WhatsApp" → `wa.me/6285924540663` dengan nama paket + mode usher di tab baru, event `guestbook_package_click` {`package_id`, `package_name`, `usher`, `value`, `currency`}; data `data/bukutamu-pricing.ts` masih CONTOH (`PRICING_IS_PLACEHOLDER`, label "Contoh", tidak dirender di build produksi sampai data pemilik diisi; nanti dari CMS `guestbook_packages`, perlu kolom mode usher); 3 kolom ≥768px, bertumpuk di bawahnya); lalu CTA penutup (`#cta-bukutamu`, band putih, kartu biru: "Siap merapikan penerimaan tamu di acaramu?", tombol "Konsultasi Sekarang" → `/#form-lead` + `trackLeadClick('bukutamu')` dan "Chat WhatsApp" → `wa.me/6285924540663` dengan pesan tanya paket Bukutamu Digital di tab baru; tanpa klaim harga/gratis/waktu respons), lalu footer; paket/FAQ/CTA/SEO menunggu data pemilik |
| Kebijakan Privasi | `/privacy-policy` | Konten statis di kode (draf di `web/src/data/legal.ts`) |
| Syarat & Ketentuan | `/terms-and-conditions` | Konten statis di kode (draf di `web/src/data/legal.ts`) |

### 5.2 Navbar

- Home
- Produk & Layanan
  - Undangan Digital → `/tema`
  - Bukutamu Digital → `/bukutamu`
- Testimoni
- FAQ
- Tombol **Order Sekarang** menuju form lead

### 5.3 Landing Page Sections

1. Promo announcement bar
2. Navbar
3. Hero
4. Strip Aktivitas Terkini (ticker berjalan: nama mempelai + tema yang dibeli, dari CMS)
5. Testimoni artis dari embed Instagram
6. Katalog tema Undangan Digital
7. Fitur Undangan Website
8. Bukutamu Digital (tambahan yang disetujui; 10 fitur dalam rail tab + demo perangkat, autoplay ±6 dtk)
9. Ulasan Google `#ulasan` (tambahan yang disetujui; ringkasan rating + dinding ulasan dari Google Places API via Laravel, lihat §13A.7e)
10. FAQ `#faq` (9 pertanyaan seed yang disetujui, dikelola lewat modul CMS FAQ; lihat §13A.7f)
11. CTA dan form lead
12. Footer
13. Popup booking slot setelah pengunjung scroll 30% (CTA ke `/booking`, lihat §6.10)

### 5.4 CMS Modules

| Modul | Kemampuan |
|---|---|
| Autentikasi | Login, logout, reset password email, show/hide password |
| Leads | Daftar, detail, cari, filter, ubah status, hapus, export Excel (.xlsx), resend WhatsApp |
| Undangan Digital | CRUD tema, kategori, harga, diskon, badge, fitur, checkout URL, demo URL (opsional), urutan |
| Bukutamu Digital | CRUD paket, harga, diskon, badge, fitur, checkout URL, urutan |
| Testimoni | Tambah URL Instagram (post/reel), atur urutan, maksimum 6 tampil; field opsional handle, nama, kutipan, poster; video dibuka dalam modal saat tombol play diklik (`embed.js` dimuat lazy) |
| Aktivitas terkini | Nama mempelai, nama tema, kategori tema (opsional), urutan, aktif/nonaktif; strip tampil bila ≥3 entri aktif |
| Fitur | Ikon (nama dari whitelist kode), judul, deskripsi, urutan; `fitur_key` opsional: `rsvp`/`countdown`/`qr` → tile besar dengan mini-UI, nilai lain/kosong → tile ikon |
| FAQ | Pertanyaan, jawaban, urutan, konteks halaman (`landing`/`tema`/`bukutamu`); 9 pertanyaan seed landing ada di `web/src/data/faqs.ts` sampai endpoint CMS tersedia |
| Announcement bar | Teks, URL opsional, warna, mulai, berakhir, aktif/nonaktif |
| Popup booking slot | Aktif/nonaktif, jadwal (WIB), kuota + terisi per bulan booking (manual), daftar booking terbaru (dari form atau input manual admin) |
| Footer | Logo, kontak, sosial media, tautan, copyright, urutan; seed di `web/src/data/footer.ts` (logo/wordmark, tagline, kontak, sosial media, grup tautan Produk/Jelajahi/Legal, template copyright `{year}`) sampai CMS tersedia |
| Halaman produk | Hero, katalog/paket, fitur, FAQ, CTA, SEO |
| Pengaturan | Nomor admin penerima lead, GA4 ID, Meta Pixel ID, logo, footer, promo, sosial, kontak |

Catatan: **Ulasan Google bukan modul CMS.** Tidak ada tabel/CRUD ulasan; konten berasal dari Google Places API (Place Details) yang dipanggil server Laravel lalu dikirim ke frontend lewat adapter `web/src/data/google-reviews.ts` (lihat §9.4, §9.7, §13A.7e).

---

## 6. Functional Requirements

### 6.1 Form Lead

| Field | Tipe | Aturan |
|---|---|---|
| Nama | Text | Wajib |
| Nomor WhatsApp | Text/tel | Wajib, harus diawali `08` |
| Tanggal acara | Date | Wajib, hanya hari ini atau masa depan |
| Kota asal | Text | Wajib |
| Tahu Diamengundang dari mana? | Dropdown | Wajib |
| Sumber lainnya | Text | Wajib bila memilih `Lainnya` |

#### Opsi Sumber Informasi

- Rekomendasi teman
- Instagram
- TikTok
- Undangan teman
- Vendor partner
- Lainnya

#### Aturan Form

- Gunakan honeypot field untuk proteksi spam.
- Terapkan rate limit pada endpoint lead.
- Lakukan validasi frontend dan server-side.
- Tidak memakai CAPTCHA pada MVP.
- Tampilkan pesan sukses:

  > Data berhasil dikirim. Admin Diamengundang akan menghubungi Anda melalui WhatsApp.

#### Catatan Implementasi Frontend

- Kode sumber: `web/src/components/LeadForm.tsx` (UI), `web/src/lib/lead.ts` (validasi + `submitLead`), `web/src/lib/analytics.ts`. Section `#form-lead` (pita muted setelah FAQ).
- Normalisasi nomor WhatsApp: spasi, `-`, `.`, dan `( )` dihapus; awalan `+62`/`62` diubah otomatis ke `08` saat blur dengan catatan "Disesuaikan otomatis ke format 08: …"; selain itu wajib cocok `^08\d{8,12}$` (10–14 digit).
- Kode `source` pada payload: `teman`, `instagram`, `tiktok`, `undangan_teman`, `vendor`, `lainnya`. Label dropdown: Rekomendasi teman, Instagram, TikTok, Undangan teman, Vendor partner, Lainnya. `sourceOther` hanya dikirim (dan hanya wajib) bila `source === 'lainnya'`; selain itu dikosongkan.
- Payload `submitLead`: `{ name, whatsapp, eventDate (YYYY-MM-DD), city, source, sourceOther?, website (honeypot) }`. Tanggal `min` = hari ini menurut waktu lokal; tanggal lampau ditolak.
- Honeypot `website` tersembunyi dari pembaca layar dan keyboard; bila terisi, form menampilkan sukses palsu tanpa request dan tanpa event analytics.
- `VITE_LEAD_ENDPOINT` diisi: `POST` JSON, timeout 10 dtk (`AbortController`), respons non-2xx = gagal. Tidak diisi: di mode dev (`import.meta.env.DEV`) sukses disimulasikan ±900 ms + `console.info`; di build produksi mengembalikan gagal (`not-configured`) dan form menampilkan banner error "Data belum terkirim. Coba lagi sebentar lagi." tanpa menghapus isian — tidak pernah sukses palsu. Endpoint Laravel wajib menyimpan lead sebelum memanggil StarSender (PRD §6.2).
- Analytics: `lead_form_start` sekali per page load (fokus/input pertama yang tepercaya), `lead_form_submit` `{ source }` hanya setelah sukses (bukan honeypot, bukan gagal); tidak pernah mengirim nama, nomor, atau kota.

### 6.2 StarSender Integration

#### Pesan Pelanggan

```text
Halo [Nama-Pelanggan],

Terima kasih telah menghubungi kami. silahkan beritahu kami apa yang bisa dibantu untuk layanan Undangan Website & Bukutamu Digital.
```

(Format diperbarui pemilik 23 Desember 2026: sapaan di baris sendiri, satu baris kosong, kalimat diakhiri titik.)

#### Pesan Admin

Pesan berbeda dari pelanggan. Minimal memuat:

- nama calon pelanggan;
- nomor WhatsApp;
- tanggal acara;
- kota asal;
- sumber informasi;
- waktu submit lead.

Nomor penerima admin dikelola dari CMS settings.

#### Kegagalan Pengiriman

- Simpan lead sebelum request API StarSender.
- Simpan status pesan pelanggan dan admin secara terpisah.
- Simpan respons atau alasan kegagalan dari StarSender bila tersedia.
- Set status lead menjadi `gagal kirim` jika salah satu pengiriman wajib gagal.
- Tampilkan tombol **Kirim ulang** pada detail lead.
- Setelah pengiriman ulang berhasil, status lead berubah menjadi `baru`.
- Endpoint, payload, autentikasi, format respons, dan error code mengikuti dokumentasi StarSender yang sudah dimiliki Diamengundang.

### 6.3 Status Lead

| Status | Arti |
|---|---|
| `baru` | Lead berhasil masuk dan siap ditindaklanjuti |
| `dihubungi` | Admin sudah menghubungi calon pelanggan |
| `selesai` | Follow-up selesai |
| `gagal kirim` | Pengiriman StarSender gagal dan perlu tindakan admin |

### 6.4 Manajemen Lead

- Data lead disimpan tanpa batas waktu sampai admin menghapus manual.
- Pencarian berdasarkan nama dan nomor WhatsApp.
- Filter berdasarkan status dan rentang tanggal.
- Export daftar lead menjadi file Excel `.xlsx` (keputusan pemilik 23 Desember 2026, menggantikan CSV); isi mengikuti filter aktif, semua sel berupa teks agar angka 0 di depan nomor WhatsApp tidak hilang dan isian form tidak dijalankan sebagai rumus.
- Hapus lead manual.
- Ubah status lead manual.
- Lihat detail lead dan riwayat pengiriman WhatsApp.

### 6.5 Undangan Digital

#### Kategori

- Aesthetic
- Platinum
- Exclusive

Satu tema hanya dapat berada pada satu kategori.

Perbedaan kategori (konfirmasi pemilik produk): **Aesthetic** tanpa foto mempelai; **Platinum** memakai foto tanpa animasi; **Exclusive** memakai foto sekaligus animasi. Batas galeri **25 foto termasuk foto profil mempelai hanya berlaku untuk Platinum dan Exclusive**; tema Aesthetic tidak memiliki fitur galeri/foto maupun Love story, dan deskripsi tema Aesthetic tidak boleh menjanjikan foto. Copy Photo Gallery di section Fitur tetap "Galeri hingga 25 foto untuk menampilkan momen berdua." (tidak menyebut kategori); item fitur tema Platinum/Exclusive adalah "Galeri hingga 25 foto". Pertanyaan kategori di FAQ menjawab aturan ini.

#### Data Tema

- nama tema;
- kategori;
- cover image;
- harga normal;
- harga diskon;
- Best Seller aktif/nonaktif;
- deskripsi;
- daftar fitur;
- URL checkout;
- URL demo (opsional; kosongkan bila tema belum punya halaman demo);
- urutan tampil.

#### Tampilan

- Harga normal ditampilkan dengan coret hanya bila ada diskon valid (harga diskon terisi, > 0, dan < harga normal).
- Harga diskon ditampilkan sebagai harga utama, bersama chip persentase (`-40%`) dan baris "Hemat Rp …".
- Bila harga diskon kosong atau ≥ harga normal: harga normal menjadi harga utama tanpa coret, tanpa chip diskon, dan tanpa "Hemat".
- Badge Best Seller hanya tampil bila aktif.
- Klik kartu membuka modal detail.
- Tombol "Lihat Demo" hanya tampil bila URL demo valid (`http`/`https`) dan dibuka di tab baru (`rel="noopener noreferrer"`).
- Tombol checkout hanya dirender bila URL checkout valid (`http`/`https`); URL bebas, contoh:

```text
https://app.diamengundang.id/checkout/motionart/?coupon=DISKON50
```

- Checkout (klik biasa): catat `checkout_click` sekali, jalankan animasi keranjang → "Thank You" (±2,7 dtk), lalu pindah ke URL checkout di tab yang sama secara otomatis tanpa tautan atau klik tambahan. Esc/X/backdrop saat animasi membatalkan animasi sekaligus navigasinya; klik dengan modifier (Ctrl/Cmd/Shift/Alt/tengah) dibiarkan mengikuti perilaku browser; `prefers-reduced-motion`: overlay statis "Thank You" lalu pindah ±0,6 dtk; batas aman navigasi 3,2 dtk; `pageshow` (back/forward cache) mereset overlay.

### 6.6 Bukutamu Digital

- Tidak memakai kategori.
- Menampilkan 5 paket harga awal.
- Paket dikelola CMS.

#### Data Paket

- nama paket;
- harga normal;
- harga diskon;
- daftar fitur;
- Best Seller aktif/nonaktif;
- URL checkout;
- urutan tampil.

#### Tampilan Paket

- Harga normal dicoret.
- Harga diskon ditampilkan jelas.
- Badge Best Seller tampil bila aktif.
- Modal detail berisi fitur paket dan tombol checkout.

### 6.7 Konten CMS

| Konten | Dikelola CMS |
|---|---|
| Navbar | Tidak, statis di kode |
| Hero landing | Tidak, statis di kode |
| Aktivitas terkini | Ya |
| Testimoni Instagram | Ya |
| Fitur | Ya — daftar fitur (ikon, judul, deskripsi, urutan, `fitur_key`); eyebrow/h2/lead section statis di kode |
| FAQ | Ya |
| Footer | Ya |
| Katalog Undangan Digital | Ya |
| Paket Bukutamu Digital | Ya |
| Announcement bar | Ya |
| Popup promo | Ya |
| Halaman Undangan Digital | Ya |
| Halaman Bukutamu Digital | Ya |
| Kebijakan Privasi | Tidak, statis di kode |
| Syarat & Ketentuan | Tidak, statis di kode |

### 6.8 Testimoni Instagram

- Admin memasukkan URL post atau reel Instagram (`https://www.instagram.com/(p|reel|reels|tv)/<id>/`; dinormalisasi ke `https://www.instagram.com/<jenis>/<id>/`, query/hash dibuang). URL yang tidak valid berarti kartu tampil sebagai poster statis tanpa tombol play.
- Field opsional per testimoni: `handle` (chip overlay), `nama` (overlay bawah), `kutipan` (satu kalimat pendek, maks 2 baris), `poster` (gambar poster facade, `loading="lazy"`); bila kosong dipakai poster gradient dan overlay hanya menampilkan yang tersedia.
- Admin mengatur urutan testimoni.
- Maksimum 6 video aktif tampil pada website; 0 testimoni aktif berarti section tidak dirender.
- Tampilan publik berupa kartu facade 9:16 (bukan embed inline). Script `embed.js` Instagram **tidak** dimuat saat halaman dibuka; script dimuat lazy hanya pada klik pertama tombol play (performansi + privasi).
- Klik tombol play membuka modal `<dialog>` native yang merender embed Instagram (`<blockquote class="instagram-media" data-instgrm-permalink=...>` lalu `window.instgrm.Embeds.process()`). Embed Instagram berlebar minimum ±326px, lebih lebar dari kartu (250–289px di desktop/tablet, 248–280px di mobile), sehingga tidak ditempatkan di dalam kartu.
- Modal: berlabel (`aria-labelledby`), tombol tutup (X), Esc menutup, klik backdrop menutup, fokus kembali ke tombol pemicu, scroll halaman terkunci tanpa lompatan. Skeleton tampil selama memuat.
- Bila `embed.js` gagal dimuat atau embed belum ter-render dalam ±8 detik: tampilkan fallback PRD §16, "Video tidak dapat dimuat." dengan tautan "Buka di Instagram" ke permalink (`target="_blank" rel="noopener noreferrer"`).
- Section publik: carousel scroll-snap horizontal dengan kontrol prev/next (menggeser tepat 1 kartu), indikator `01 / 06`, progress bar, tautan "Lihat di Instagram", tanpa autoplay.

### 6.9 Promo Announcement Bar

Field CMS:

- teks promo;
- URL opsional;
- warna;
- tanggal mulai;
- tanggal berakhir;
- aktif/nonaktif.

Aturan tampil:

- Muncul di atas navbar jika aktif.
- Muncul hanya dalam periode jadwal aktif.
- Tidak tampil jika nonaktif atau jadwal belum/sudah berakhir.

### 6.10 Popup Booking Slot + Halaman `/booking`

Menggantikan konsep popup gambar promo (keputusan pemilik, 22 Des 2026). Sumber visual: `wireframes/booking-slot/`.

Field CMS:

- aktif/nonaktif;
- tanggal mulai dan tanggal berakhir (WIB). Tanggal berakhir juga menjadi target hitung mundur "Promo berakhir dalam" di `/booking`;
- kuota per **bulan booking** (bulan saat booking dibuat, WIB): `bulan (YYYY-MM)`, `kuota`, `terisi`. Angka `terisi` **diisi manual** oleh admin. Pembatasan kuota bulanan memang berlaku (dikonfirmasi pemilik);
- daftar "Booking terbaru": nama tampilan pasangan, tanggal acara (opsional), waktu booking. Entri dapat berasal dari booking form (`source: form`) atau **diinput manual oleh admin** (`source: manual`, mis. booking lewat WhatsApp). Nama tampil publik, jadi setiap entri butuh persetujuan pelanggan (§16).

Aturan popup (hanya `/`):

- Tampil sekali per page load saat pengunjung mencapai minimal 30% scroll, hanya bila aktif dan berada dalam jadwal.
- Ditunda (lalu tampil begitu kondisi selesai) saat dialog lain terbuka (modal tema, dialog Instagram), saat pengunjung sedang mengetik di kolom form, atau saat `#form-lead` terlihat di layar.
- Tutup lewat X, "Nanti saja", Esc, atau klik backdrop; tidak tampil lagi pada load yang sama.
- Isi: judul "Slot Terbatas! Booking Dulu Aja", 3 label (Proses mudah, Dibantu admin, Tamu tidak dibatasi), 3 poin centang, kartu kuota bulan berjalan, catatan "Jumlah undangan dibatasi setiap bulan agar kualitas tetap terjaga.", CTA "Booking Sekarang" → `/booking`, tombol "Nanti saja".
- Kuota penuh: popup tetap tampil dengan jujur ("Slot bulan ini penuh. Booking untuk {bulan depan}"), menampilkan sisa slot bulan depan bila sudah diisi admin, dan tidak pernah menyatakan slot sudah diamankan. Kuota bulan berjalan belum diisi: kartu kuota dan catatan batas bulanan disembunyikan.

Halaman `/booking`:

- Hero "Amankan slot undanganmu.", kartu kuota, hitung mundur (hanya bila ada tanggal berakhir yang belum lewat), "Booking terbaru" (terbaru di atas; nama, tanggal acara, waktu booking WIB; chip "Baru" untuk < 24 jam), dan form.
- Form: Nama calon mempelai* dan Nomor WhatsApp* (aturan normalisasi sama dengan §6.1), Tanggal acara (opsional, tidak boleh lampau), Pilihan tema (opsional, dari katalog, dikelompokkan per kategori), Kota (opsional), honeypot.
- Submit: data dikirim ke endpoint lead yang sama (`VITE_LEAD_ENDPOINT`, `origin: "booking"`, `theme` = id tema). Setelah sukses, layar sukses ±1,2 dtk lalu **WhatsApp admin terbuka otomatis** di tab yang sama (`https://wa.me/6285924540663?text=…` berisi nama, tanggal acara atau "Belum ditentukan", dan tema). Nomor WhatsApp pengunjung tidak dimasukkan ke pesan. Tombol "Buka WhatsApp" tetap tersedia bila navigasi diblokir.
- Gagal kirim (termasuk build produksi tanpa endpoint): banner error + "Coba lagi" + tautan manual "Lanjut ke WhatsApp" dengan pesan yang sama, tanpa redirect otomatis; isian tetap ada.
- Form lead landing `#form-lead` **tetap ada**. Navbar "Order Sekarang", hero "Konsultasi Sekarang", FAQ/footer "Konsultasi" tetap ke `/#form-lead`; hanya CTA popup yang membuka `/booking`.

---

## 7. User Stories & Acceptance Criteria

### Story 1 — Pengunjung Mengirim Lead

**User story:** Sebagai calon pelanggan, saya ingin mengisi form minat agar admin Diamengundang dapat menghubungi saya melalui WhatsApp.

**Acceptance criteria:**

- Form memiliki seluruh input sesuai kebutuhan.
- Nama, nomor WhatsApp, tanggal acara, kota asal, dan sumber informasi wajib diisi.
- Nomor WhatsApp hanya valid bila diawali `08`.
- Tanggal acara tidak boleh sebelum hari ini.
- Input `Lainnya` muncul dan wajib bila opsi tersebut dipilih.
- Lead tersimpan sebelum proses pengiriman WhatsApp.
- Pesan sukses muncul bila proses lead berhasil diproses.
- Sistem mencatat event `lead_form_submit` pada GA4 dan Meta Pixel.

### Story 2 — Pengunjung Melihat Tema Undangan

**User story:** Sebagai calon pelanggan, saya ingin memfilter tema berdasarkan kategori agar dapat menemukan desain yang cocok.

**Acceptance criteria:**

- Tersedia tab Aesthetic, Platinum, dan Exclusive.
- Tema hanya muncul pada satu kategori.
- Layout katalog responsif 4/3/2 kolom.
- Tombol Muat lebih banyak tampil jika tema belum seluruhnya ditampilkan.
- Klik kartu membuka modal detail.
- Klik checkout mengarahkan ke URL checkout sesuai tema.
- Sistem mencatat event klik checkout.

### Story 3 — Pengunjung Melihat Paket Bukutamu

**User story:** Sebagai calon pelanggan, saya ingin membandingkan paket Bukutamu Digital agar dapat memilih paket sesuai kebutuhan.

**Acceptance criteria:**

- Halaman `/bukutamu` menampilkan paket dari CMS.
- Tiap paket menampilkan harga normal, harga diskon, fitur utama, dan Best Seller bila aktif.
- Klik paket membuka modal detail fitur.
- Modal memiliki CTA checkout.
- Klik checkout dicatat pada analytics.

### Story 4 — Admin Mengelola Katalog

**User story:** Sebagai admin, saya ingin menambah dan mengedit tema atau paket agar promo dan harga selalu terbaru.

**Acceptance criteria:**

- Admin dapat membuat, melihat, mengubah, dan menghapus tema.
- Admin dapat upload cover tema.
- Admin dapat mengatur harga normal, harga diskon, fitur, badge, URL checkout, dan urutan.
- Admin dapat mengelola paket Bukutamu dengan kemampuan setara.
- Perubahan konten tampil di website tanpa deploy kode baru.

### Story 5 — Admin Menindaklanjuti Lead

**User story:** Sebagai admin, saya ingin melihat dan mengelola lead agar tidak ada calon pelanggan yang terlewat.

**Acceptance criteria:**

- Lead memiliki status `baru`, `dihubungi`, `selesai`, atau `gagal kirim`.
- Admin dapat melakukan pencarian, filter, ubah status, hapus, dan export Excel.
- Admin dapat melihat alasan gagal kirim.
- Admin dapat melakukan kirim ulang pesan WhatsApp gagal.
- Sistem mencatat riwayat pengiriman WhatsApp.

### Story 6 — Admin Mengelola Promo

**User story:** Sebagai admin, saya ingin mengatur announcement bar dan popup promo agar promosi dapat berubah tanpa bantuan developer.

**Acceptance criteria:**

- Admin dapat aktif/nonaktifkan promo.
- Admin dapat mengatur jadwal mulai dan berakhir.
- Announcement bar mendukung teks, warna, dan URL opsional.
- Popup booking slot mendukung jadwal, kuota bulanan, CTA ke `/booking`, dan tombol tutup.
- Popup muncul setelah 30% scroll pada setiap page load saat aktif.

---

## 8. Non-Goals

Di luar MVP:

- Multi-admin, role, dan permission management.
- Registrasi akun publik.
- Pembayaran langsung di website Diamengundang.
- Sinkronisasi status pembayaran dari pihak checkout.
- CRM pihak ketiga selain CMS internal.
- Chatbot atau AI customer service.
- Multi-bahasa.
- CAPTCHA.
- Pengelolaan API key StarSender dan kredensial Mailketing dari CMS.
- Halaman detail tema terpisah; MVP memakai modal.
- Kategori Bukutamu Digital.

---

## 9. Technical Specifications

### 9.1 Architecture Overview

```text
Browser Pengunjung
    |
    | HTTPS
    v
React + Vite Frontend
    |
    | REST API
    v
Laravel API + CMS
    |
    +--> MySQL
    +--> StarSender API
    +--> Mailketing SMTP
    +--> Media Storage
    +--> GA4 / Meta Pixel via Frontend
```

### 9.2 Frontend

- React dengan Vite.
- Tailwind CSS untuk styling.
- shadcn/ui untuk primitive UI.
- Responsive breakpoint untuk desktop, tablet, dan mobile.
- Modal detail tema dan paket.
- Instagram embed.
- Event tracking GA4 dan Meta Pixel.
- SEO per halaman sesuai metadata CMS pada halaman produk.
- Env build frontend (non-rahasia): `VITE_LEAD_ENDPOINT` = URL endpoint lead Laravel (mis. `https://…/api/leads`) untuk `submitLead` (`POST` JSON). Tidak diisi → build produksi menampilkan error "belum terkirim" dan tidak mengirim data; dev server menyimulasikan sukses. Jangan taruh kredensial StarSender/Mailketing/Google di env `VITE_*`.

### 9.3 Backend

- Laravel sebagai REST API dan admin CMS backend.
- MySQL untuk konten, users, leads, dan riwayat pengiriman.
- Laravel authentication untuk satu admin.
- Password reset memakai konfigurasi Mailketing SMTP.
- Queue direkomendasikan untuk pengiriman StarSender agar proses form tidak bergantung penuh pada waktu respons API.
- Scheduler untuk aktivasi/nonaktif otomatis promo berdasarkan jadwal.

### 9.4 Database Entities

| Entity | Data utama |
|---|---|
| `users` | email, password hash, reset password fields |
| `leads` | nama, WhatsApp, tanggal acara, kota, sumber, sumber lain, status |
| `lead_message_logs` | lead ID, tujuan, payload ringkas, status kirim, respons/error, waktu |
| `invitation_categories` | Aesthetic, Platinum, Exclusive |
| `invitation_themes` | tema, kategori, cover, harga, diskon, badge, deskripsi, checkout URL, demo URL (opsional), urutan |
| `invitation_theme_features` | tema ID, fitur, urutan |
| `guestbook_packages` | nama, mode usher (`tanpa`/`pakai`), deskripsi singkat, harga, diskon, badge Terlaris, urutan (per mode); checkout URL tidak dipakai karena CTA paket = WhatsApp admin (keputusan 22 Desember 2026) |
| `guestbook_package_features` | paket ID, fitur, urutan |
| `recent_activities` | nama mempelai, nama tema, kategori (opsional), urutan, aktif |
| `testimonials` | URL Instagram, urutan, aktif; opsional: handle, nama, kutipan, poster |
| `features` | ikon, judul, deskripsi, urutan, konteks halaman, `fitur_key` (opsional; `rsvp`/`countdown`/`qr` untuk mini-UI, lainnya tile ikon) |
| `faqs` | pertanyaan, jawaban, urutan, konteks halaman |
| `announcement_bars` | teks, URL, warna, periode, aktif |
| `promo_popups` | periode (WIB), aktif |
| `booking_quotas` | bulan (YYYY-MM), kuota, terisi (manual) |
| `booking_feed_items` | nama tampilan, tanggal acara (opsional), waktu booking, sumber (form/manual), persetujuan |
| `site_settings` | nomor admin penerima lead, nomor WhatsApp tombol situs, logo, footer, analytics ID, sosial, kontak |
| `page_settings` | halaman (`tema`/`bukutamu`), judul hero baris 1–2, kata disorot, subjudul, judul SEO, deskripsi meta, gambar share (Open Graph) |

Catatan: **Ulasan Google tidak punya tabel/entitas database** dan tidak dikelola lewat CMS. Sumbernya Google Places API Place Details (via Laravel): `rating`, `user_ratings_total`, `reviews` (maks. 5 per place: `author_name`, `author_url`, `profile_photo_url`, `rating`, `relative_time_description`, `text`). Peta akun Google Bisnis: "Diamengundang - Undangan Website Instan", short link `https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8`, koordinat -6.2058985, 106.598668, CID `13513465469110609952` (hex `0xbb89793f2ad86820`). `place_id` belum diketahui. Backend menangani caching, atribusi/branding Google, dan fallback bila API gagal; frontend hanya merender payload atau CTA ringkas ke Google Maps.

### 9.5 Route Publik

| Route | Fungsi |
|---|---|
| `/` | Landing page |
| `/tema` | Undangan Digital |
| `/bukutamu` | Bukutamu Digital |
| `/booking` | Booking slot (form booking + kuota/hitung mundur/booking terbaru dari CMS; dibuka dari popup booking slot) |
| `/privacy-policy` | Kebijakan Privasi (statis di kode, draf — `components/LegalPage.tsx`, data `data/legal.ts`) |
| `/terms-and-conditions` | Syarat & Ketentuan (statis di kode, draf — `components/LegalPage.tsx`, data `data/legal.ts`) |

### 9.6 Route CMS

| Route | Fungsi |
|---|---|
| `admin.diamengundang.id/login` | Login admin |
| `admin.diamengundang.id/forgot-password` | Request reset password |
| `admin.diamengundang.id/reset-password` | Reset password |
| `admin.diamengundang.id/dashboard` | Dashboard CMS |
| `admin.diamengundang.id/leads` | Manajemen lead |
| `admin.diamengundang.id/themes` | Tema Undangan Digital |
| `admin.diamengundang.id/guestbook-packages` | Paket Bukutamu |
| `admin.diamengundang.id/content/*` | Testimoni, fitur, FAQ, footer |
| `admin.diamengundang.id/promotions/*` | Announcement bar dan popup |
| `admin.diamengundang.id/settings` | Pengaturan global |

Status implementasi (23 Desember 2026): aplikasi terpisah di `admin/` (lihat `admin/README.md`), sumber visual `wireframes/admin/`. Sudah dibangun: login, forgot/reset password, kerangka aplikasi (sidebar, header, menu akun, sheet mobile) dan dashboard (ringkasan, lead gagal kirim + kirim ulang, 5 lead terbaru, status promo, pintasan). Juga sudah dibangun tanpa wireframe (keputusan pemilik 23 Desember 2026): **Leads** (§6.4: cari nama/nomor WhatsApp, filter status dan rentang tanggal masuk, 20 per halaman, ubah status manual Baru/Dihubungi/Selesai, hapus dengan konfirmasi, export Excel sesuai filter, detail dengan riwayat WhatsApp per percobaan dan tombol Kirim ulang) dan **Tema Undangan** (§6.5: daftar sesuai urutan katalog dengan naik/turun, filter kategori, tambah/edit/hapus, upload cover rasio 10:13 (1000 × 1300 px) maks. 2 MB, harga normal + diskon dengan pratinjau aturan harga situs, Best Seller, daftar fitur, URL checkout wajib, URL demo opsional, peringatan bila tema Aesthetic menjanjikan foto, peringatan perubahan belum disimpan). Lalu **Paket Bukutamu** (§6.6, tanpa wireframe): daftar per mode Tanpa/Pakai Usher dengan urutan naik/turun di dalam mode, tambah/edit/hapus (nama, mode, deskripsi singkat, harga normal + diskon dengan pratinjau, badge Terlaris, daftar fitur, pratinjau kartu perkiraan), pindah mode (masuk urutan terakhir mode tujuan), catatan bila satu mode tidak berisi tepat 3 paket (tata letak kipas desktop) atau punya lebih dari satu Terlaris; tanpa field URL checkout karena CTA paket = WhatsApp admin (keputusan 22 Desember 2026). Lalu **Konten** (§5.4/§6.7/§6.8, tanpa wireframe): Aktivitas Terkini (aktif/nonaktif, catatan bila <3 aktif, pengingat persetujuan nama), Testimoni (URL post/reel Instagram divalidasi dan dinormalisasi sama seperti situs, handle/nama/kutipan, poster 9:16 opsional maks. 1 MB, catatan bila >6 aktif), Fitur (ikon dari whitelist kode, mini-UI RSVP/Countdown/QR opsional dan unik, peringatan "tanpa batas"), FAQ (per konteks halaman dengan urutan sendiri; catatan bahwa FAQ /tema dan /bukutamu belum tampil di situs), dan Footer (tagline, kontak, sosial media, grup tautan, copyright dengan `{year}`). **Halaman Produk** (keputusan pemilik 23 Desember 2026) untuk /tema dan /bukutamu: judul hero baris 1 dan baris 2 opsional (maks. 24 karakter per baris karena baris judul tidak dipatah di desktop), kata yang disorot (harus sama persis dengan bagian judul), subjudul, judul SEO (maks. 60), deskripsi meta opsional (maks. 160, disarankan 70–160), gambar share 1200 × 630 opsional maks. 1 MB, dengan pratinjau hero dan hasil Google; katalog, paket, fitur, dan FAQ tetap diatur di modulnya masing-masing. Lalu **Promo** (§6.9/§6.10, tanpa wireframe): Announcement Bar (teks, tautan opsional, warna Gelap/Biru, aktif, jadwal WIB opsional, status tayang + pratinjau bar) dan Popup Booking (jadwal + status tayang, waktu berakhir = target hitung mundur /booking; kuota per bulan booking dengan isian manual, catatan bila bulan ini penuh atau belum diisi, pengingat bulan depan; Booking terbaru dengan sumber Form/Manual, sakelar persetujuan per entri — hanya entri yang disetujui yang tampil publik — tambah manual dengan centang persetujuan wajib, hapus). Ukuran cover dikonfirmasi pemilik 23 Desember 2026 (contoh "Aesthetic 02", 1000 × 1300); filter tanggal = tanggal lead masuk (disetujui). Terakhir **Pengaturan** (§9.8, tanpa wireframe): nomor WhatsApp admin penerima notifikasi lead (dengan peringatan saat nomor berubah), nomor WhatsApp tombol situs (keputusan pemilik 23 Desember 2026: dipakai semua tombol wa.me — desain custom, paket Bukutamu, "Chat WhatsApp", pengalihan setelah booking — dengan pintasan "Samakan dengan nomor penerima lead"), GA4 Measurement ID dan Meta Pixel ID (opsional; kosong = tidak dipasang), logo PNG/WebP/SVG maks. 512 KB dengan pratinjau latar terang/gelap (tanpa logo = tulisan "diamengundang."); kontak, sosial media, dan promo ditautkan ke modul Footer dan Promo; kunci rahasia hanya dijelaskan, tidak bisa dilihat/diubah. Semua route CMS §9.6 sudah dibangun. **Backend Laravel** (`api/`, Laravel 13; SQLite lokal, MySQL di VPS produksi, `api.diamengundang.id`; keputusan pemilik 23 Desember 2026) dibangun bertahap. Tahap 1 selesai: login admin (Sanctum cookie, lupa/atur ulang password lewat SMTP Mailketing), endpoint form lead publik (honeypot, rate limit, validasi server sama dengan form; form /booking hanya wajib nama + WhatsApp), pengiriman WhatsApp StarSender lewat antrean setelah lead tersimpan (pesan pelanggan + admin, log per kanal, status `gagal kirim`, kirim ulang), modul Leads, angka lead di dashboard, dan Pengaturan. Tanpa API key StarSender, setiap pesan dicatat gagal dengan alasan yang jelas — tidak pernah pura-pura terkirim. Tahap 2 selesai: tema (cover 10:13 maks. 2 MB, urutan), paket Bukutamu (per mode usher, pindah mode, urutan), Aktivitas, Testimoni (tautan Instagram dinormalisasi, poster 9:16), Fitur (ikon whitelist, mini-UI unik), FAQ per halaman, Footer, Halaman Produk, plus satu endpoint publik `GET /api/site/content` berisi semua konten situs (hanya data publik: aktivitas dan testimoni yang aktif). Data awal produksi hanya salinan yang sudah tampil di situs (footer, halaman produk, 9 FAQ, 10 fitur); tema, paket, nama, dan testimoni contoh hanya diisi di lingkungan lokal. Tahap 3 selesai: Announcement Bar, popup booking (jadwal WIB), kuota per bulan, "Booking terbaru" (booking dari form /booking otomatis masuk dengan sakelar tampil mati sampai pelanggan setuju namanya ditampilkan; hanya entri yang disetujui yang dikirim ke situs), angka promo di dashboard, proxy ulasan Google di server (Places API (New), cache 6 jam, salinan terakhir dipakai saat Google gagal; tanpa API key/Place ID situs menampilkan tautan Google Maps), dan situs membaca data CMS bila dibangun dengan `VITE_API_URL`: katalog, paket, aktivitas, testimoni, fitur, FAQ, footer, hero + SEO halaman produk, promo, booking, nomor WhatsApp tombol situs, GA4/Meta Pixel, dan logo. Dengan CMS, situs tidak pernah menampilkan data contoh: bagian yang datanya kosong disembunyikan (katalog menampilkan keadaan kosong). Tanpa `VITE_API_URL` (dev biasa) situs memakai data contoh lokal seperti sebelumnya; admin memakai data tiruan kecuali dijalankan dengan `npm run dev:api`. Detail di `api/README.md`.

### 9.7 Konfigurasi Rahasia Server

Simpan pada environment server, bukan CMS:

```env
STARSENDER_API_KEY=
STARSENDER_API_URL=
MAIL_HOST=
MAIL_PORT=
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=
GOOGLE_PLACES_API_KEY=
GOOGLE_PLACE_ID=
```

- `GOOGLE_PLACES_API_KEY`: API key Google Maps Platform (Places API aktif + billing) untuk memanggil Place Details dari server Laravel. Tidak boleh ada di frontend, CMS, atau response API; tidak ada request langsung dari browser ke Google.
- `GOOGLE_PLACE_ID`: Place ID Google Bisnis "Diamengundang - Undangan Website Instan". **Belum diketahui** — resolve sekali lewat Places API (Text Search/Place Details dari CID `13513465469110609952` atau koordinat -6.2058985, 106.598668) lalu simpan di env. `writeReviewUrl` dibentuk backend sebagai `https://search.google.com/local/writereview?placeid=<GOOGLE_PLACE_ID>`; sampai ada, tombol "Tulis ulasan" memakai short link Google Maps.
- Kebijakan caching & atribusi Google Maps Platform (mis. batas cache konten Places dan aturan branding) adalah tanggung jawab backend; frontend menampilkan atribusi "Dari Google Maps" per kartu dan tidak memalsukan statistik (tidak ada bar distribusi bintang karena tidak tersedia di Places API).

### 9.8 Konfigurasi CMS

- nomor WhatsApp admin penerima lead;
- nomor WhatsApp tombol situs (semua tautan wa.me; boleh sama dengan nomor penerima lead);
- Google Analytics 4 Measurement ID;
- Meta Pixel ID;
- logo;
- footer;
- sosial media;
- kontak;
- announcement bar;
- popup promo.

---

## 10. Security & Privacy

- Password admin disimpan dalam bentuk hash.
- Endpoint CMS dilindungi authentication middleware.
- Endpoint form lead memakai rate limit dan honeypot.
- Seluruh validasi form dilakukan di frontend dan server.
- API key StarSender dan kredensial Mailketing tidak boleh dikirim ke frontend.
- API key disimpan dalam environment server.
- Website, CMS, dan API memakai HTTPS.
- Lead disimpan tanpa batas waktu sampai admin menghapus manual.
- Footer menyediakan halaman Kebijakan Privasi dan Syarat & Ketentuan.
- Form menampilkan informasi bahwa admin akan menghubungi pelanggan melalui WhatsApp, tanpa checkbox persetujuan tambahan.

---

## 11. SEO Requirements

### Berlaku untuk Landing dan Halaman Produk

- Meta title.
- Meta description.
- Open Graph title.
- Open Graph description.
- Open Graph image.
- Canonical URL.
- `sitemap.xml`.
- `robots.txt`.
- Struktur heading semantik.
- Alt text untuk gambar penting.
- FAQPage JSON-LD (`<script type="application/ld+json">`) yang dibangkitkan dari data FAQ yang sama (pertanyaan/jawaban terlihat), **hanya di landing page `/`**.

### SEO CMS

Halaman Undangan Digital dan Bukutamu Digital memiliki field:

- meta title;
- meta description;
- Open Graph title;
- Open Graph description;
- Open Graph image.

---

## 12. Analytics Requirements

| Event | Trigger |
|---|---|
| `page_view` | Halaman dibuka |
| `lead_cta_click` | CTA menuju form diklik |
| `lead_form_start` | Pengunjung mulai mengisi form |
| `lead_form_submit` | Form berhasil dikirim |
| `checkout_click` | Tombol checkout tema/paket diklik (klik biasa; sekali per klik, sebelum animasi checkout) |
| `demo_click` | Tombol "Lihat Demo" pada modal tema diklik |
| `promo_popup_view` | Popup booking slot tampil (`popup: booking_slot`, `quota`: open/low/full/unset) |
| `promo_popup_cta_click` | CTA "Booking Sekarang" diklik (parameter sama) |
| `booking_page_view` | Halaman `/booking` dibuka |
| `lead_form_start` / `lead_form_submit` | Juga dipakai form `/booking` dengan `form: booking` (`lead_form_submit` + `has_date`, `has_theme`; hanya setelah sukses) |
| `custom_design_click` | Tombol "Konsultasi Desain Custom" di `/tema` diklik (`page: tema`) |
| `whatsapp_redirect` | WhatsApp admin dibuka dari `/booking` (`via`: auto/manual/fallback) |

Semua event booking tanpa PII (tanpa nama, nomor, atau kota).

Parameter `checkout_click` dan `demo_click` (GA4 `event` + Meta Pixel `trackCustom`): `theme_id`, `theme_name`, `category`, `value` (angka, harga utama yang tampil), `currency` (`IDR`). Keduanya tidak boleh melempar error saat GA4/Pixel tidak terpasang.

Lead menyimpan sumber informasi dari dropdown. Capture UTM belum ditentukan, sehingga tidak masuk MVP.

---

## 13. Responsive & Browser Support

### Device

- Mobile wajib.
- Tablet wajib.
- Desktop wajib.

### Grid Katalog

| Device | Kolom |
|---|---:|
| Desktop | 4 |
| Tablet | 3 |
| Mobile | 2 |

### Browser

Dukung versi terbaru:

- Google Chrome
- Safari iPhone
- Mozilla Firefox
- Microsoft Edge

---

## 13A. UI/UX Design Specification

Revisi visual: **Clean, Modern, Minimalist, Premium SaaS Website with Ambient Floating Features.** Bagian ini hanya mengatur tampilan; seluruh functional requirements, user flow, dan struktur produk di atas tetap berlaku. Detail token dan komponen: `DESIGN.md`.

### 13A.1 Prinsip

- Background dominan putih, whitespace lega, tipografi bold dengan hierarki kuat.
- Biru hanya sebagai aksen, bukan background dominan.
- Border tipis dan shadow sangat halus; minim card dan container.
- Tanpa gradient berlebihan, glassmorphism dominan, ornamen floral/pernikahan, atau animasi yang mengganggu.

### 13A.2 Design Tokens

| Token | Nilai |
|---|---|
| Background | `#FFFFFF` |
| Secondary Background | `#F8FAFC` |
| Primary | `#005EFF` |
| Primary Hover | `#004DD6` |
| Heading | `#111318` |
| Body Text | `#475569` |
| Muted Text | `#64748B` |
| Border / Grid Line | `#E5E7EB` |
| Floating Icon | `#60A5FA` |

- Font: Plus Jakarta Sans (self-hosted).
- Hero heading: 64–72px desktop (maks 72px agar "Undangan Digital" tetap satu baris di kolom 45% pada batas konten 1440px; tiap baris heading `nowrap`), weight 800, line-height 1.08, letter-spacing -0.04em; 36–44px mobile. Seluruh ukuran memakai `clamp()`.
- Section heading 36–48px, body 16–18px, navigasi 15px, floating label 13px.
- Lebar konten maks 1440px; padding horizontal 64px (≥1280px), 32px (768–1279px), 20px (<768px). Spacing kelipatan 4/8px.
- Radius tombol 12px, floating label 10px.

### 13A.3 Navbar

- Putih, sticky, tanpa shadow.
- Kiri wordmark **diamengundang.** (bold, `#111318`); tengah Home, Produk & Layanan (dropdown hover/klik/keyboard), Testimoni, FAQ; kanan tombol **Order Sekarang** (`#111318`, teks putih).
- <900px: tombol menu ikon, navigasi tampil sebagai panel.

### 13A.4 Hero

- Background putih dengan grid 44px, garis 1px `#E5E7EB`, opacity 40%, memudar dengan radial mask.
- Desktop dua kolom 45/55, tinggi 760–860px mengikuti viewport.
- Heading: "Undangan Digital / untuk **Momen** / **Tak Terlupakan**" (tanpa titik) — frasa "Momen Tak Terlupakan" `#005EFF`.
- Deskripsi: "Undangan website dan buku tamu digital untuk merayakan hari istimewamu dengan lebih praktis dan berkesan."
- CTA primary **Lihat Koleksi Tema** (biru) → katalog `/tema`. CTA secondary **Konsultasi Sekarang** (outline `#111318`) → form lead, tercatat sebagai `lead_cta_click`.
- Diagram hub "Satu undangan, semua terhubung" menggantikan mockup iMac di kolom kanan: kartu 560×540 (radius 20px, border 1px `#E5E7EB`, latar `#F8FAFC` + grid titik 18px, tanda potong `#CBD5E1` di luar sudut) berisi foto mockup dua ponsel di stand aluminium (`hub-phones-640.webp` 640×612, ditampilkan 260×249) dengan glow biru lembut + ground shadow, 4 pill fitur di sudut (Kirim via WhatsApp, RSVP & Ucapan, Wedding Gift, QR Check-in — sub-label "Bukutamu Digital"), dan 4 kurva S dashed `#B6C0CF` (1.5px, dash 5/6) dari tepi visual foto ke tepi dalam pill. Alur cerita: titik biru keluar dari undangan ke Kirim via WhatsApp, lalu kembali dari RSVP, Wedding Gift, dan QR Check-in ke undangan.
- Preset ringkas <900px: kartu 350×380, foto 200×191 (`hub-phones-420.webp` 420×402), pill 168×48, label lebih pendek ("Kirim WhatsApp / 1 link semua tamu", "RSVP & Ucapan / Konfirmasi hadir", "Wedding Gift / Amplop digital", "QR Check-in / Bukutamu Digital").
- Skala: diagram digambar dalam design px lalu diskalakan ke lebar kolom — ≥900px preset desktop maksimal 560px rata kanan, <900px preset ringkas maksimal 350px terpusat. Slot diagram memesan tinggi sesuai rasio (tanpa CLS); `width`/`height` gambar ditetapkan. Detail gaya di `DESIGN.md` (HubDiagram).
- Diagram murni dekoratif: `aria-hidden="true"`, tidak dapat difokus, `pointer-events: none`; ringkasan untuk screen reader di dekatnya: "Undangan dikirim lewat WhatsApp; RSVP, hadiah, dan check-in tamu tercatat otomatis."
- Urutan fokus visual: heading → diagram → CTA → deskripsi → floating features → grid.

### 13A.5 Ambient Floating Features

- Label (fitur yang tidak tampil di diagram): Musik, Google Maps, Countdown Timer, Love Story, Photo Gallery, Dresscode.
- Gaya: ikon Lucide outline 18px `#60A5FA` + teks 13px/500 `#475569`, satu baris (`nowrap`), background putih, border `#E5E7EB`, padding 8px 12px, opacity 85%, shadow sangat halus.
- Posisi dirancang manual dengan koordinat persentase kotak hero penuh (layer `inset: 0`) per breakpoint, tersebar asimetris di seluruh hero, tidak berubah saat reload.
- Jumlah tampil: 6 (≥1280px), 4 (900–1279px: Musik, Google Maps, Countdown Timer, Photo Gallery), 0 (<900px, hero mobile minimal tanpa floating label).
- Tidak boleh menutupi heading (jarak ≥28px dari teks heading agar tidak terbaca bagian judul), deskripsi, CTA, kartu diagram beserta tanda potongnya, foto, atau pill.
- Murni dekoratif: `aria-hidden`, `pointer-events: none`.
- Animasi `translateY` ±8px, 3.4–4.7 detik (0.6× durasi per-label), ease-in-out, alternate, delay berbeda; nonaktif saat `prefers-reduced-motion`.

### 13A.5a Motion

- Hanya `transform`/`opacity` (mask/`background-position` untuk spotlight). Satu easing `--ease`, durasi konsisten. Semua nonaktif saat `prefers-reduced-motion: reduce` — konten langsung tampil pada keadaan akhir; titik diagram hub disembunyikan dan diagram statis tetap utuh.
- Entrance sekali saat load (±1.4s): baris heading reveal mask slide-up bertahap (~80ms antar baris); lalu CTA, lalu deskripsi; diagram hub naik (translateY 24px→0, scale .97→1, fade, 760ms, delay 240ms); lalu floating label pop berurutan (opacity→.85, scale kecil, 320ms, delay 840ms + 35ms/label) sebelum drift berlanjut.
- Garis aksen `#005EFF` 2px di bawah "Momen" lalu "Tak Terlupakan" menggambar kiri→kanan berurutan (scaleX 0→1) setelah reveal heading; tidak memengaruhi layout.
- Diagram hub (siklus 8 detik): 8 titik `#005EFF` 8px (halo 4px) bergerak di 4 jalur via `offset-path: path()` + `offset-anchor: 50% 50%`; satu titik mulai tiap 1 detik dan tampil 1,6 detik (offset-distance 0→100% pada 0–20% siklus). Delay: TL (keluar, undangan → Kirim via WhatsApp) 0s & 4s; TR (RSVP → undangan) 1s & 5s; BL (Gift → undangan) 2s & 6s; BR (QR Check-in → undangan) 3s & 7s.
- Pill + titik status menyala pada siklus 4 detik (delay 0/1/2/3s): Kirim via WhatsApp menyala saat titik tiba (1,6 dtk = 40% siklus), RSVP/Wedding Gift/QR Check-in menyala saat titik berangkat. Glow di sekitar foto bernapas (opacity 0→.7→0, scale ringan) pada tiap kedatangan masuk (2,6s, 3,6s, 4,6s, 6,6s, 7,6s, 8,6s).
- Foto diagram berayun halus `translateY` ≤3px, 6s ease-in-out; kartu, pill, dan ground shadow diam.
- Kursor tidak menggeser diagram maupun floating label; satu-satunya efek kursor di hero adalah grid spotlight (hanya `(hover:hover) and (pointer:fine)` ≥900px, eased via rAF, reset saat pointer keluar hero).
- Grid spotlight (desktop): lapisan grid kedua ter-mask radial mengikuti kursor.
- Scroll-out (≥900px, browser dengan dukungan scroll-driven animation): saat hero di-scroll keluar, label memudar dan diagram scale .96 + fade; posisi scroll 0 = keadaan normal. Tidak aktif di mobile agar diagram tidak memudar saat sedang dilihat.
- Micro-interaction: ikon panah CTA primary bergeser saat hover/focus; semua tombol scale .98 saat `:active`; navbar border bawah `#E5E7EB` muncul saat scroll >8px; dropdown fade + translateY.
- Border beam pada kedua CTA hero: cahaya pendek berjalan mengelilingi tepi tombol, 5 detik/putaran, tidak sinkron antar tombol; putih di dalam tepi CTA biru, biru `#005EFF` di atas border CTA outline. Nonaktif saat `prefers-reduced-motion`.

### 13A.6 Responsive

| Lebar | Layout hero |
|---|---|
| ≥1280px | Dua kolom, diagram hub 560px rata kanan, 6 floating label |
| 900–1279px | Dua kolom proporsional, diagram hub diskalakan ke kolom (maks 560px), 4 floating label (Musik, Google Maps, Countdown Timer, Photo Gallery) |
| <900px | Satu kolom: heading, CTA, deskripsi, lalu diagram hub ringkas (350×380, diskalakan, terpusat, maks 350px); 0 floating label; hero diperketat |
| <480px | CTA lebar penuh dan bertumpuk |

Tidak boleh ada horizontal overflow pada 320px ke atas. Kolom tunggal dimulai dari 900px (bukan 768px) karena heading tiga baris tidak muat dalam kolom 45% di bawah lebar itu.

### 13A.6a Strip Aktivitas Terkini

- Tepat di bawah hero; pita putih penuh lebar, border atas/bawah 1px `#E5E7EB`, tinggi ±52px.
- Kiri: label tetap "Aktivitas terkini" (12px/600, uppercase, letter-spacing .14em, `#111318`) dengan titik biru `#005EFF` berdenyut halus, dipisah garis vertikal. <480px label menjadi "Terkini" (teks lengkap tetap untuk screen reader).
- Item: garis pendek berwarna sesuai kategori tema (Aesthetic `#60A5FA`, Platinum `#005EFF`, Exclusive `#111318`, tanpa kategori abu-abu) + nama mempelai (14px/600 `#111318`) + titik pemisah + nama tema (14px `#64748B`); satu baris.
- Gerak: marquee `translateX(0 → -50%)` linear tanpa henti, ±4.5 detik per item (kecepatan konstan), berhenti saat hover/fokus; tepi memudar dengan mask. Salinan kedua `aria-hidden`.
- `prefers-reduced-motion`: tanpa animasi, salinan kedua disembunyikan, daftar dapat digeser manual.
- Tidak tampil bila entri aktif <3.

### 13A.7 Section Lain

- Bergantian background putih dan `#F8FAFC`, heading section bold 800.
- Komposisi bervariasi (split, dua kolom asimetris, blok tengah), tidak berupa deret card seragam.
- Section tetap sesuai §5.3; tidak ada section baru di luar PRD. Strip Aktivitas Terkini (§13A.6a), Bukutamu Digital (§13A.7d), dan Ulasan Google (§13A.7e) adalah tambahan yang disetujui pemilik produk.
- Urutan pita landing: katalog putih → fitur muted → Bukutamu putih → Ulasan Google muted → FAQ putih → form lead muted.

#### 13A.7a Testimoni (carousel video Instagram)

Sumber visual: `wireframes/testimoni/` (desktop/tablet/mobile) + penyesuaian modal di §6.8.

- Section `#testimoni` (anchor navbar): background `#F8FAFC`, padding vertikal `--section-y`, `overflow: clip`. Eyebrow "Testimoni", h2 "Dipercaya pasangan & artis untuk hari istimewa mereka.", lead "Tonton cerita mereka langsung dari Instagram — geser untuk melihat yang lain."
- Split layout desktop (≥1280): kolom kiri 372px + gap 32px, inset kiri mengikuti container 1440px + 64px; track carousel berhenti di tepi kanan KONTEN halaman = tepi kanan container 1440px − 64px (sama dengan tepi kanan tombol navbar "Order Sekarang" / konten hero), dicapai lewat `padding-right: calc(var(--pad-x) + max(0px, (100% − 1440px)/2))` pada `.tst-layout` — tidak memakai `100vw`, tidak pernah berada di bawah scrollbar, tanpa bleed ke gutter kanan. Tidak ada peek di desktop: setiap tampilan memuat tepat 3 kartu penuh dan 0px kartu ke-4. Gap kartu 20px, tinggi 9:16; lebar kartu `calc((100cqw − 40px)/3)` (container query di `.tst-carousel`) sehingga 3 kartu + 2 gap mengisi kolom track persis: 236×420 di 1280, 264,7px di 1366, 289,3×514 di ≥1440 (track mulai di x=468 pada 1440; di 1600/1920/2000/2560 tepi kanan track = `(viewport − 1440)/2 + 1440 − 64`); h2 44px/800/1.12/-0.035em (bukan 48px) agar heading 4 baris, bukan 5. Stride, snap, max scroll, indikator, progress, `.fits`, dan tombol nonaktif di ujung memakai lebar kartu aktual (diukur, bukan konstanta).
- Tablet (900–1279): split dipertahankan, kolom 288px, gap 24px, kartu 250×444, gap 20px, padding kanan track 32px, h2 `--text-section` (±40,8px di 1024).
- Mobile (<900): satu kolom — heading, track full-bleed, kontrol di bawah track. Padding track 20px, kartu `clamp(248px, 72vw, 280px)` × 9:16 (280px di 390, 248px di 320), gap 16px; 74px kartu kedua mengintip di 390, 36px di 320.
- Kartu facade: radius 16px; poster gradient gelap (3 tone) atau gambar `poster`; chip handle putih (tinggi 28px, ikon Instagram 14px — glyph inline karena lucide-react tidak punya ikon brand); tag "Reel" (24px, uppercase, ink 55%); scrim atas 80px dan bawah 60% (ink 0→.52→.90); nama 15px/700 putih + kutipan 13px rgba(255,255,255,.86) maks 2 baris; tombol play putih 56px (ikon `#005EFF`) hanya dirender bila URL Instagram valid. Tanpa URL valid = poster statis tanpa tombol play.
- Kontrol: tombol bulat 44px prev/next (border `#CBD5E1`, nonaktif opacity .34), indikator `01 / 06` (14px/600 tabular, angka aktif `#111318`), progress 64×3px (`#E5E7EB` track, isi `#005EFF`, `scaleX`), tautan "Lihat di Instagram →" 15px/600 `#005EFF` (tinggi 44px). Mobile: progress mengisi sisa baris (maks 96px).
- Carousel: scroll horizontal native + `scroll-snap-type: x mandatory`, `scroll-snap-align: start`, `scroll-padding` kiri/kanan = padding track sehingga snap terakhir = max scroll; scrollbar disembunyikan; prev/next menggeser tepat 1 kartu (stride = lebar kartu + gap), target dihitung dari indeks dan di-clamp ke ujung; indikator = kartu paling kiri terlihat (`round(scrollLeft / stride) + 1`); progress = porsi konten terlihat; panah ←/→ pada track; tanpa autoplay. `.fits` (semua kartu muat saat padding kanan dipadatkan, mis. 3 kartu di desktop ≥1280): kontrol, indikator, dan progress disembunyikan (`display:none`), `overflow-x: hidden`, padding kanan dipadatkan ke padding kiri di tablet/mobile dan ke 0 di desktop (desktop memang tanpa padding kanan). Di desktop dengan 6 kartu: 4 posisi snap (3 stride), snap terakhir = max scroll, indikator `01 / 06` … `04 / 06`, tidak ada kartu parsial di tepi kiri maupun kanan.
- Modal video: `<dialog>` native `showModal()`, lebar `min(420px, 100vw − 24px)`, radius 20px, header (handle + judul + tombol tutup X 44px), body `#F8FAFC` radius 12px. Saat memuat: skeleton statis (avatar, baris, blok media). Fallback: ikon alert 52px, "Video tidak dapat dimuat.", penjelasan singkat, tombol "Buka di Instagram ↗" (outline `#111318`, tinggi 44px).
- A11y: wrapper track `role="region"` + `aria-roledescription="carousel"` + `aria-label="Testimoni video Instagram"`; track `tabindex="0"` + `aria-label`; kartu `role="group"` + `aria-roledescription="slide"` + `aria-label="x dari n: nama"` dan dapat difokus; prev/next ber-`aria-controls` ke track; focus ring 2px `#005EFF` (offset 3px kartu, 2px tombol/link).
- Reduced motion: `scroll-behavior: auto`, transisi progress mati, perilaku `.fits` tetap; tidak ada gerak otomatis.

#### 13A.7b Katalog Tema Undangan Digital

Sumber visual: `wireframes/katalog/` (disetujui). Implementasi: `components/ThemeCatalog.tsx`, `ThemeCard.tsx`, `ThemeCover.tsx`, `ThemeModal.tsx`, `CheckoutOverlay.tsx`, data `data/themes.ts`, `lib/url.ts`.

- Penempatan: landing — section `#katalog` pita putih tepat setelah `#testimoni` dan sebelum FAQ; `/tema` — header halaman (h1 "Undangan Digital", lead jujur bahwa daftar masih contoh, tautan "Kembali ke beranda") lalu varian `page` katalog tanpa tautan "Lihat semua tema".
- Header: eyebrow "Katalog Tema" `#005EFF` 14px/600; h2 "Pilih tema undanganmu." 48px (40,8px tablet, 32px mobile) 800/-0.035em; lead 18/17,6/16px maks 48ch; tautan "Lihat semua tema →" `#005EFF` 15px/600 di kanan bawah header (landing saja).
- Tabs kategori: 430px, 3 kolom sama, pill aktif putih dengan indikator geser `translateX` 280ms; tinggi tab 44px (40px mobile, 13px/600, chip 18px/10.5px, tabs lebar penuh); chip jumlah `#64748B` (aktif biru di `#E8F0FF`); urutan Aesthetic, Platinum, Exclusive; roving tabindex + ArrowLeft/Right/Home/End, `role="tablist"`/`tab`/`tabpanel` (`aria-controls`, `aria-labelledby`).
- Grid: 4 kolom ≥1280px, 3 kolom 768–1279px, 2 kolom <768px; gap 24/20/12px, row-gap 32/28/24px. Batch awal 8/6/6, tambah 4/3/4. Ganti breakpoint mereset ke batch awal.
- Kartu: tanpa kotak luar; cover 10:13 radius 14px (12px mobile) berisi gambar CMS (`<img loading="lazy">` 10:13; cover pemilik 1000 × 1300 px, dikonfirmasi 23 Desember 2026) atau cover placeholder CSS (palet + motif arch/frame/band/plain, teks "The Wedding of", nama mempelai dengan `&` italic aksen, tanggal, pill "Buka Undangan"; satuan `cqw` dengan `container-type: inline-size`); badge "Best Seller" pill gelap `#111318` 24px uppercase; nama 17px/700 (15px mobile); harga utama 16px/800 + chip diskon `#E8F0FF`/`#004DD6` + harga coret 13,5px `#64748B`. Aturan harga diskon mengikuti §6.5 (tanpa diskon valid = hanya harga normal). Mobile: harga tersusun vertikal.
- "Muat lebih banyak": tombol outline `#111318` tinggi 52px (44px mobile) di tengah; saat diklik disabled + `aria-busy` + spinner 18px + label "Memuat…" selama 450ms, lalu batch baru masuk; status 14px "Menampilkan X dari Y tema". Fokus pindah ke kartu baru pertama saat tombol menghilang, atau tetap di tombol bila masih ada sisa.
- Empty state `.kempty` (ikon Inbox, judul "Belum ada tema di kategori ini.", sub, tombol "Lihat kategori Aesthetic") dan skeleton 10:13 dengan shimmer 1.4s (`aria-busy`, sr-only "Memuat tema…").
- Modal detail: `<dialog>` native, desktop dua kolom 400px + sisa (lebar min(980px, 100vw − 48px), radius 20px): kolom cover `#F8FAFC` dengan art 344px 10:13, kolom info (eyebrow "Kategori · {kategori}" + badge Best Seller, nama 34px/800, deskripsi, "Fitur yang didapat" checklist 2 kolom ikon centang biru, kotak harga `#F8FAFC` dengan harga utama + chip + coret + "Hemat Rp …", tombol "Lihat Demo" outline dan "Checkout Sekarang" biru, catatan "Checkout terbuka di tab yang sama setelah animasi ±2,7 dtk; demo di tab baru." / tanpa klausa demo bila demo tidak ada); tombol tutup X 44px bulat. Mobile (<768px): bottom sheet lebar min(430px, 100vw), radius 20/20/0/0, grabber, head thumbnail 104px + teks, fitur 1 kolom, footer `.km-buy` sticky berisi harga + tombol (Demo 37% / Checkout sisa) tinggi 48px; ≤339px tombol bertumpuk penuh (Checkout di atas). `showModal()`, fokus awal ke tombol tutup, Esc (`cancel` dicegah) / X / klik backdrop menutup dengan animasi (240ms masuk, 190ms keluar; sheet 320/200ms), fokus kembali ke kartu pemicu, scroll terkunci tanpa lompatan (`padding-right` = lebar scrollbar).
- Overlay checkout (`.km-play`, menutup isi dialog): gradient biru pucat `linear-gradient(160deg, #fff 0%, #eef5ff 48%, #d9e8ff 100%)` — **satu-satunya pengecualian gradient dekoratif yang disetujui**, hanya untuk overlay ini; grid 44px biru 7%, glow putih radial 260px di tengah; garis jalan putus-putus biru di bawah roda; garis kecepatan di belakang keranjang. Timeline: keranjang masuk 380ms → tas masuk melengkung 360ms (delay 420ms; ikon `#005EFF` isi putih) → keranjang memantul 260ms (720ms) → tas menyatu 220ms (900ms) → keranjang keluar 520ms (1160ms, garis kecepatan memudar) → "Thank You" 40px/800 (32px sheet) + "Mengarahkan ke halaman checkout…" 14px masuk 380ms (1680ms). Navigasi tab yang sama pada ±2,6–2,7 dtk dihitung dari `finished` animasi "Thank You" (resolve-only), dengan timer batas aman 3,2 dtk. Tidak ada tautan/klik "Lanjut ke checkout". Klik ganda selama animasi diabaikan. Reduced motion: tanpa keranjang/tas/jalan/animasi, "Thank You" statis langsung tampil, navigasi 600ms.
- Motion katalog: tab switch fade-out 120ms lalu kartu masuk fade-up 10px 300ms stagger 32ms (maks 8 langkah); muat lebih banyak kartu baru fade-up (450ms desktop/tablet, 250ms reduced motion); indikator tab `translateX` 280ms; hover cover naik 4px + zoom cover 1.03; kartu `:active` scale .995. Easing `--ease`.
- A11y: kartu `<button aria-haspopup="dialog">`, dialog `aria-labelledby`, tabpanel `tabindex="-1"`, status perubahan diumumkan via `role="status"`, focus ring 2px `#005EFF`. URL checkout/demo dari CMS hanya dirender bila `http`/`https`.

#### 13A.7c Fitur Undangan Website

Sumber visual: `wireframes/fitur/` (Varian A disetujui). Implementasi: `components/Features.tsx`, planner murni `components/features-bento.ts`, mini-UI `RsvpMini.tsx`, `CountdownMini.tsx`, `QrMini.tsx`, whitelist ikon `components/feature-icons.ts`, data `data/features.ts`, target countdown `lib/countdown.ts`.

- Penempatan: landing `#fitur`, pita `#F8FAFC` (`band band-muted`) tepat setelah katalog `#katalog`; setelahnya Bukutamu (`#bukutamu`, putih) → Ulasan Google (`#ulasan`, muted) → FAQ (`#faq`, putih) → form lead muted. Header statis: eyebrow "Fitur", h2 "Semua yang tamu butuhkan, dalam satu tautan.", lead "Kirim undangan lewat WhatsApp, terima RSVP dan ucapan, tampilkan lokasi, countdown, hingga QR check-in. Fitur tiap tema tercantum di detail tema."
- Daftar fitur (10 placeholder, urutan CMS): RSVP & Ucapan, Countdown Timer, QR Check-in, Google Maps, Musik, Photo Gallery, Love Story, Wedding Gift, Dresscode, Kirim via WhatsApp. `fitur_key` `rsvp`/`countdown`/`qr` memilih maksimal 3 tile besar dengan mini-UI; fitur lain atau `fitur_key` tak dikenal menjadi tile ikon kecil (nama ikon dipetakan lewat whitelist Lucide, fallback `CircleDot`).
- Batas galeri: **25 foto termasuk foto profil mempelai, hanya untuk kategori Platinum dan Exclusive** (konfirmasi pemilik produk; Aesthetic tanpa foto — lihat §6.5). Copy Photo Gallery di section Fitur: "Galeri hingga 25 foto untuk menampilkan momen berdua."; item daftar fitur tema Platinum/Exclusive (`data/themes.ts`): "Galeri hingga 25 foto". Tema Aesthetic tidak memuat fitur `galeri`/`love` dan deskripsinya tidak menyebut foto. Jangan memakai klaim "tanpa batas" untuk galeri.
- Bento: 12 kolom ≥768px, gap 20px desktop / 16px tablet, baris desktop 164px (tablet `minmax(164px, auto)` agar deskripsi 4 baris tidak terpotong). Planner memastikan tiap baris berjumlah 12 kolom tanpa lubang untuk jumlah fitur berapa pun ≥1: 3 besar = 7×2 + 5×2 + 6×2 dengan 4 kecil 3×1 di samping QR dan sisanya 3×4/2×6/1×12; 2 besar = 7×2 + 5×2 + sisa; 1 besar = 8×2 + 4×1 + 4×1 + sisa; 0 besar = paket kecil 3×4/2×6/1×12. Section tidak dirender bila daftar kosong.
- Tile: putih, border 1px `#E5E7EB`, radius 16px, ikon 38px dalam kotak `#E8F0FF`; h3 16px/700, deskripsi 13,5px `#64748B`. Tile besar padding 22px 24px 24px, h3 19px, deskripsi 14,5px/1.55 `#475569`, gap 14px; RSVP desktop ≥1280 memakai baris (copy 232px + mini-UI). Tile `is-strip`/`is-wide`/`is-tall`/`is-horiz` mengikuti lebar.
- Mobile (<768px): 2 kolom, gap 12px; tile besar penuh (`1 / -1`), ikon+kopi grid `34px 1fr` dengan judul di samping ikon dan deskripsi penuh di bawah; tile kecil berpasangan, tile kecil terakhir yang ganjil (`.is-last-odd`) menjadi strip penuh seperti `is-strip` (di ≤359px deskripsi turun ke baris bawah agar tidak terjepit); header h2 32px, lead 16px. Tablet 768–1279: h2 40,8px, lead 17,6px, padding tile 16px, tile besar 20px, QR `--qs: 136px`.
- Mini-UI (dekoratif, `aria-hidden`, tanpa kontrol fokus): **RSVP & Ucapan** — 5 ucapan contoh, 3 baris terlihat (tinggi baris 38px, viewport 114px; desktop ≥1280 baris 68px, viewport 204px), bergeser tiap 3400ms; chip Hadir/Berhalangan (disembunyikan <768px); angka hadir mulai 128 dan hanya naik saat tamu baru berstatus Hadir (tamu Berhalangan tidak menambah; state akhir 129). **Countdown Timer** — 4 sel Hari/Jam/Menit/Detik dengan angka tabular, berdetak per detik (isolasi komponen), label tanggal dari target turunan: Sabtu berikutnya 09.00 WIB sekitar 4 bulan dari hari ini (tidak pernah kedaluwarsa). **QR Check-in** — seni QR dekoratif 21×21 (bukan QR yang bisa dipindai), 3 tamu contoh bergiliran tiap 4,4 dtk (Rani Wijaya 09.12, Bagas Pratama 09.14, Sinta Dewi 09.17); state statis/reduced motion = tamu tercatat pertama (Rani Wijaya, check-in 09.12).
- Motion: tile fade-up 14px 560ms `--ease` sekali saat section masuk (stagger 55ms, maks 8 langkah). Loop hanya berjalan saat section terlihat dan tab tidak tersembunyi (`.is-live`); keluar viewport/tab tersembunyi menghentikan timer dan menjeda animasi QR; masuk lagi melanjutkan. Tanpa IntersectionObserver konten langsung terlihat dan loop berjalan. Reduced motion: tanpa animasi/timer, state statis final (RSVP 3 baris terakhir + angka 129, QR tamu tercatat, countdown diam > 0).
- A11y: `<section aria-labelledby>` dengan h2 + `<ul role="list">` berisi `<li>` dan h3 per fitur; mini-UI `aria-hidden`; tidak ada elemen fokus; kontras teks memenuhi AA. `verify.mjs` memeriksa urutan section, 10 fitur, overflow/clipping/spill, lubang grid, loop QR/RSVP/countdown, pause off-screen/tab tersembunyi, reduced motion, fallback tanpa IO, dan planner 1–12 fitur.

#### 13A.7d Bukutamu Digital

Sumber visual: `wireframes/bukutamu/` (disetujui; varian C1 untuk mobile). Implementasi: `components/GuestbookShowcase.tsx`, `components/guestbook/` (`GuestbookDemo.tsx` + frame perangkat, `GuestbookAppDemos.tsx` demo aplikasi laptop 01/05/06/07/09, `GuestbookPhoneDemos.tsx` demo ponsel/TV 02/03/04/08/10, `guestbook-ui.tsx` ikon/QR/avatar/counter), data `data/guestbook-features.ts`, pelacakan `trackLeadClick('bukutamu')`.

- Penempatan: landing `#bukutamu`, pita putih (`band bt-section`) tepat setelah Fitur (`#fitur`, `#F8FAFC`) dan sebelum Ulasan Google (`#ulasan`, `band band-muted` `#F8FAFC`), lalu FAQ (`#faq`, putih) dan form lead muted. Selang-seling: katalog putih → fitur muted → Bukutamu putih → Ulasan Google muted → FAQ putih → form lead muted → footer putih (border atas 1px `#E5E7EB`). Header statis: eyebrow "Bukutamu Digital", h2 "Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.", lead "Sepuluh fitur untuk menyambut tamu, mencatat kehadiran, dan membagikan souvenir — lalu merangkumnya menjadi laporan." CTA: "Lihat paket Bukutamu" → `/bukutamu`, "Konsultasi" → `/#form-lead` + `trackLeadClick('bukutamu')`.
- Daftar fitur (10 placeholder, kode-managed sampai modul CMS "Bukutamu" ada): 01 Dashboard (laptop), 02 QR Code Check-in (ponsel), 03 Selfie Check-in (ponsel), 04 Layar Sapa (TV), 05 Souvenir Management (laptop), 06 Laporan Export (laptop), 07 Doorprize (laptop), 08 WhatsApp Official (ponsel tamu), 09 Table Management (laptop), 10 Portal Usher (ponsel). `GuestbookFeature.image` opsional (`src`, `width`, `height`, `alt`) mengganti mock dengan slot tangkapan layar aspek tetap + `loading="lazy"` tanpa mengubah layout.
- Layout: desktop ≥1280 rail tab kiri 400px (nomor, ikon, judul, progress) + panel kanan (kartu putih: panggung `#F8FAFC` + caption: eyebrow "01 · Operasional", judul, deskripsi, chip "Tersedia", langkah "01 / 10"); tablet 768–1279 rail 336px, gap 28px, h2 40,8px, lead 17,6px; mobile <768 (C1) chip tab horizontal scroll-snap + satu demo di bawahnya, h2 32px, lead 16px. Bingkai perangkat: laptop 16:10 maks 640px, TV 16:9 (semua ukuran `cqw`), ponsel 208×388. Demo aplikasi memakai container query pada `.bt-viewport` (≤620px: sidebar disembunyikan, kartu tabel 1 kolom; 420–620px: 2 kartu meja; ≤280px kolom Souvenir ke-3 disembunyikan; ≤250px kolom Laporan ke-3 & font tombol mengecil; ≤420px kartu statistik Dashboard tanpa ikon; ≤360px jarak & angka statistik mengecil) sehingga tidak ada konten keluar bingkai di lebar mana pun.
- Tabs & autoplay: `role="tablist"` (label "Fitur Bukutamu Digital", orientasi mengikuti breakpoint), 10 `role="tab"` dengan roving tabindex + `aria-controls`, panel `role="tabpanel"` `aria-labelledby` tab aktif; Arrow Up/Down/Left/Right (berputar), Home, End memilih dan memindahkan fokus; klik memilih langsung dan mereset progress. Autoplay tiap 6000ms (`GUESTBOOK_TURN_MS`) dengan progress bar `scaleX(var(--p))` di tab aktif; berhenti saat hover (pointer halus), fokus di dalam section, section keluar viewport (IntersectionObserver 0,12), atau tab browser tersembunyi; lanjut dari sisa waktu (bukan dari nol). Satu clock rAF untuk section (tanpa state React per frame); hanya satu demo ter-mount; counter angka, undian doorprize, dan rotasi tamu WhatsApp mengikuti clock yang sama sehingga ikut membeku saat pause. Saat autoplay maju di mobile, chip aktif digulir ke tengah daftar. Tanpa IntersectionObserver: konten tampil dan autoplay tetap berjalan.
- Demo (semua dekoratif `aria-hidden`, tanpa kontrol fokus; caption adalah deskripsi aksesibel): 01 Dashboard (3 statistik 96/32/84, grafik batang per jam, aktivitas terkini), 02 QR Code Check-in (pindai QR dekoratif, Rani Wijaya tercatat 09.12 · Meja 7), 03 Selfie Check-in (flash, foto baru di galeri), 04 Layar Sapa (nama tamu bergiliran di TV: Rani Wijaya/Meja 7, Bagas Pratama/Meja 3, Sinta Dewi/Meja 12), 05 Souvenir Management (souvenir diambil 84→85, sisa 44→43, baris Rani Wijaya berubah "Belum diambil" → "Souvenir diambil"), 06 Laporan Export (unduh PDF lalu Excel, dua file terunduh), 07 Doorprize (nama diundi lalu pemenang Rani Wijaya + hadiah), 08 WhatsApp Official (chat generik tanpa merek, header "Diamengundang Official", nama tamu + tautan pribadi bergiliran Rani Wijaya/Bagas Pratama/Sinta Dewi), 09 Table Management (kartu meja horizontal; Meja 1 target 6→7, 60%→70%, 5→6 check-in, Sinta Dewi check-in), 10 Portal Usher (ketik "Rani Wijaya", check-in manual, Meja 7, daftar check-in terbaru Bagas/Sinta/Fajar).
- Motion: ganti demo = `.demo-wrap` `bt-panel-in` 280ms + caption `bt-cap-in` 240ms (delay 60ms) hanya di bawah `[data-autoplay='1']`; animasi demo sekali jalan 0–6 dtk (counter/baris/pop/swap/sweep/flash/ketik/sentuh TV/undian) digate `.is-running`; pause = `animation-play-state: paused` pada `.demo, .demo *` saat section tidak `.is-running`; dasar CSS = frame final. Reduced motion: tanpa autoplay, progress disembunyikan, tanpa animasi/transisi, tiap demo menampilkan state final statis (Dashboard 96/32/84, QR Rani Wijaya tercatat, Layar Sapa Rani Wijaya, Souvenir 85/43, Doorprize Rani Wijaya, WhatsApp Rani Wijaya + tautan, Meja 1 7/10 70% 6 check-in, Usher check-in selesai + daftar terbaru).
- A11y: section `aria-labelledby` ke h2; viewport demo `aria-hidden="true"` tanpa elemen fokusable; focus ring 2px `#005EFF` pada tab, panel, tombol; kontras AA. `verify.mjs` memeriksa struktur & semantik tab, keyboard, klik, autoplay ±6 dtk + progress, pause hover/fokus/off-screen/tab tersembunyi dan lanjut dari sisa waktu, C1 mobile (chip aktif terlihat), urutan & pita, 9 lebar tanpa overflow/teks terpotong (10 demo di siklus), reduced motion tanpa animasi + state final, fallback tanpa IO, serta href CTA.

#### 13A.7e Ulasan Google

Sumber visual: `wireframes/ulasan/` (Varian A disetujui). Implementasi: `components/GoogleReviews.tsx`, adapter `data/google-reviews.ts`, avatar `assets/review-avatar-{1,2,3}.svg`.

- Penempatan: landing `#ulasan`, pita muted (`band band-muted`) tepat setelah `#bukutamu` (putih) dan sebelum `#faq` (putih). Header: eyebrow "Ulasan Google", h2 "Cerita dari pasangan yang sudah memakai **Diamengundang.**" (kata terakhir `#005EFF`), lead "Baca pengalaman pasangan yang mengirim undangan lewat Diamengundang dan memakai Bukutamu Digital di hari-H — ditulis langsung di Google Maps."
- Sumber data: Google Places API Place Details via Laravel (bukan CMS). Adapter `getGoogleReviews()` memakai kontrak `GoogleReviewsData { placeName, rating, totalRatings, mapsUrl, writeReviewUrl?, reviews[], isPlaceholder?, totalLabel? }`; browser tidak pernah memanggil Google (tanpa API key, tanpa `fetch` ke Google). `mapsUrl` = `https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8`; `writeReviewUrl` fallback ke `mapsUrl` sampai `place_id` diketahui. Toleran 1–10 ulasan (Places mengembalikan maks. 5).
- Grid desktop ≥1280: ringkasan sticky 360px + dinding ulasan 2 kolom (gap 28px); tablet 900–1279: ringkasan sticky 300px + gap 20px; 768–899: ringkasan penuh di atas dinding 2 kolom (area `top top` / `score ctas` / `foot foot`); <768: satu kolom. Ringkasan sticky hanya ≥900px dengan `top: calc(var(--nav-h) + 24px)` di dalam kolomnya; tanpa `overflow` pada section/leluhur.
- Ringkasan: kartu putih radius 24px; monogram netral "G" (bukan logo resmi Google), label "Google Maps / Ringkasan rating"; angka rating 64px (56px tablet/mobile); 5 bintang SVG; "dari N ulasan"; CTA "Lihat di Google Maps ↗" + "Tulis ulasan"; catatan sumber. **Tanpa bar distribusi bintang** karena Places API tidak menyediakan histogram. Selama data placeholder: chip "Contoh" di samping jumlah ulasan, catatan "Contoh ulasan — nama, teks, dan angka adalah placeholder.", dan footnote bahwa angka/ulasan adalah contoh.
- Dinding: kartu ulasan pertama = kartu unggulan (pull-quote, avatar 52px, teks 21px/600); kartu lain 2 kolom, nama h3 15px/700, meta waktu relatif, bintang 15px, teks 14,5px/1.65, atribusi "Dari Google Maps" + tautan "Baca di Google Maps ↗" di footer kartu. Foto profil `loading="lazy"`, `referrerpolicy="no-referrer"`, `width`/`height` 42/52; foto hilang/gagal → avatar inisial. Nama penulis menjadi tautan hanya bila `authorUrl` ada. Tidak ada tag layanan/kota (tidak tersedia di Places API).
- Bintang: 5 SVG inline per grup (isi penuh/kosong; parsial memakai `clipPath` per bintang), ukuran tetap; satu wrapper `role="img"` dengan `aria-label` seperti "Rating 4 dari 5" (ringkasan: "Rating contoh 4,9 dari 5"); tiap SVG `aria-hidden`.
- Teks panjang: clamp 5 baris (`.is-clamped`) setelah mount; tautan "Baca selengkapnya ↗" hanya tampil bila terpotong, menuju `originalUrl` atau `mapsUrl`; tanpa JS teks penuh tampil dan tautan disembunyikan. Deteksi ulang saat resize/font selesai via ResizeObserver.
- Mobile <768: ringkasan → review unggulan → 2 ulasan berikutnya (total tepat 3 kartu terlihat); kartu ke-4+ disembunyikan `display:none` (hilang dari layout sekaligus accessibility tree) dan diganti tombol "Lihat semua ulasan di Google Maps ↗" (dirender hanya bila ulasan >3, tampil hanya <768).
- Fallback data null/gagal: section tetap tampil dengan heading + tombol "Lihat ulasan kami di Google Maps ↗" (tanpa kartu, ringkasan, atau chip). Hook dev-only `/?ulasanFallback=1` dipakai `verify.mjs` untuk menguji fallback.
- Tautan eksternal: `target="_blank" rel="noopener noreferrer"`; setiap tautan ikon/tombol punya `aria-label` yang menyebut "(tab baru)". Motion: hover kartu naik 2px, panah bergeser 2px (200ms); tanpa autoplay/loop; reduced motion mematikan transisi dan transform hover.
- A11y & verifikasi: `<section aria-labelledby>`; daftar `ul[role="list"]` berisi `li`; `verify.mjs` memeriksa urutan & pita, pengaman placeholder (catatan + chip), 5 bintang SVG + aria 5/4, tautan eksternal, clamp 5 baris + tautan, 9 lebar tanpa overflow/teks terpotong/klip, tepat 3 kartu + tombol di mobile, sticky desktop tetap di kolom & di bawah navbar, reduced motion tanpa animasi berjalan, fallback data null, dan nol request ke Google saat load.

#### 13A.7f FAQ

Implementasi: `components/Faq.tsx`, data seed `data/faqs.ts` (`Faq { id, question, answer, order, context: 'landing' | 'tema' | 'bukutamu' }`, `getFaqs(context)` async). Sumber produksi: modul CMS FAQ (PRD §5.4/§9.4) per konteks halaman; belum ada endpoint, jangan mengarang URL. Copy 9 pertanyaan seed landing disetujui pemilik produk dan dipakai persis (termasuk "tanpa batas waktu" pada jawaban masa aktif).

- Penempatan: landing `#faq`, pita putih (`band band-white`) setelah `#ulasan` (muted) dan sebelum `#form-lead` (muted). Eyebrow "FAQ"; h2 "Pertanyaan yang sering diajukan."; lead "Belum menemukan jawabannya? Tim kami siap membantu."; tombol "Konsultasi ↗" → `/#form-lead` + `trackLeadClick('faq')`.
- Layout desktop ≥900px: dua kolom `minmax(0,5fr) minmax(0,7fr)` (rasio 5/12–7/12), gap 64px (48px tablet), kolom kiri sticky di bawah navbar (`top: calc(var(--nav-h) + 24px)`). <900px: satu kolom bertumpuk, sticky mati. Mobile <768: h2 tanpa batas lebar, trigger 17px, jawaban padding bawah 20px.
- Accordion kanan: daftar tanpa bullet, garis pemisah tipis `#E5E7EB` di atas setiap item dan bawah item terakhir. Tiap pertanyaan = `<h3><button type="button" aria-expanded aria-controls>` selebar penuh (tinggi ≥44px, padding 24px 0; tablet/mobile 20px 0), teks 18px/600 `#111318` (17px tablet/mobile), ikon plus Lucide 18px dalam lingkaran 32px (border `#E5E7EB`; saat terbuka lingkaran `#005EFF`, ikon putih berotasi 45°, seperti silang). Jawaban = `<div role="region" aria-labelledby>` berisi teks 16px `#475569`/1.65, lebar maks 62ch, padding kanan 52px (44px tablet) dan bawah 24px. Beberapa item boleh terbuka; item pertama terbuka secara default.
- Interaksi & aksesibilitas: klik dan tombol Enter/Space (native `<button>`) mengubah `aria-expanded`; panel tertutup `grid-template-rows: 0fr`, `opacity: 0`, `visibility: hidden` (ditunda sampai animasi tutup selesai), `aria-hidden="true"`, dan `inert`; panel terbuka `1fr`/opacity 1/visible tanpa `aria-hidden`/`inert`. Fokus terlihat: outline 2px `#005EFF` offset 3px. Animasi tinggi memakai `grid-template-rows` 220ms + opacity 180ms (tutup 140ms) — ≤250ms, tanpa animasi tinggi piksel; ikon berotasi 220ms; reduced motion mematikan seluruh transisi.
- Tanpa JS/enhancement: HTML dasar merender semua jawaban terbuka; kelas `.is-enhanced` ditambahkan lewat ref daftar saat mount, dan hanya dengan kelas itu item tertutup dikompresi. Bila enhancement tidak berjalan, semua jawaban tetap terbaca (diverifikasi dengan melepas kelas di reduced motion).
- SEO: komponen hanya ada di landing; saat data tersedia, `<script type="application/ld+json">` `FAQPage` (9 `Question` + `acceptedAnswer` `Answer`) dibuat dari record yang sama di `<head>` dan dibersihkan saat unmount; `/tema` tidak memuat JSON-LD ini (PRD §11).
- Data kosong/gagal: status "Memuat pertanyaan…" lalu pesan "Pertanyaan yang sering diajukan sedang disiapkan."; section tetap ada (anchor navbar).
- Pertanyaan seed (urutan CMS 1–9): (1) Berapa lama undangan selesai dibuat? (2) Apa perbedaan kategori Aesthetic, Platinum, dan Exclusive? (3) Apakah undangan bisa direvisi? (4) Apakah warna dan ornamen tema bisa diubah? (5) Apakah tema bisa diganti setelah membeli? (6) Berapa lama undangan bisa diakses? (7) Metode pembayaran apa saja yang tersedia? (8) Apakah ada batasan jumlah tamu dan foto? — jawaban menyebut batas hingga 25 foto (termasuk foto profil mempelai) hanya untuk kategori Platinum dan Exclusive; (9) Apa yang dibutuhkan untuk memakai Bukutamu Digital?
- Verifikasi `verify.mjs`: 9 item, item pertama terbuka, toggle klik + Enter/Space memperbarui `aria-expanded`/visibilitas/`inert`, multi-open, focus ring, CTA `/#form-lead` + event `lead_cta_click` source `faq`, JSON-LD valid 9 `Question` di `/` dan absen di `/tema`, 9 lebar tanpa overflow/teks terpotong, sticky desktop, reduced motion tanpa transisi + fallback tanpa enhancement, pita putih & form lead muted, serta tidak ada klaim galeri "tanpa batas".

#### 13A.7g Form Lead (CTA & Form Lead)

Implementasi: `components/LeadForm.tsx`, logika `lib/lead.ts`, event `lib/analytics.ts`; sumber visual `wireframes/form-lead/` Varian A.

- Penempatan: `#form-lead` pita muted (`band band-muted`) setelah `#faq` (putih); `tabIndex={-1}`, `aria-labelledby="lead-title"`; semua CTA `/#form-lead` (hero "Konsultasi Sekarang", navbar "Order Sekarang", FAQ "Konsultasi") menggulir ke section dan memfokuskan section di bawah navbar sticky.
- Grid desktop ≥1280: `minmax(0,1fr) 560px`, gap 64px; tablet 900–1279: kolom kanan `46%`, gap 32px; <900px satu kolom (flex) urutan head → kartu form → poin & langkah. Kolom kiri `align-self: start` (tidak melebar mengikuti kartu saat error). h2 48/40,8/32px, lead 18/17,6/16px.
- Kiri: eyebrow "Konsultasi"; h2 "Siap menyiapkan undangan dan bukutamu digitalmu?" (aksen biru "digitalmu?"); lead; 3 poin (Undangan siap dalam 5–10 menit; Revisi sepuasnya sampai hari acara; Dihubungi admin lewat WhatsApp); garis pemisah; "Apa yang terjadi setelah kamu kirim?" + 3 langkah (Isi data; Dihubungi via WhatsApp; Pilih tema atau paket) — 3 kolom ≥1280, vertikal di bawahnya.
- Kartu putih radius 20px, maks 560px: judul "Isi data singkat", sub "Semua kolom wajib diisi. Perkiraan waktu: ± 1 menit."; field Nama, Nomor WhatsApp, Tanggal acara, Kota asal (pasangan 2 kolom bila lebar dalam kartu ≥480px, selain itu 1 kolom), dropdown "Tahu Diamengundang dari mana?" (placeholder "Pilih salah satu"; opsi Lainnya memunculkan field "Sumber lainnya"); info admin; tombol primer 52px "Kirim data" (saat kirim: disabled, "Mengirim…", spinner, `aria-busy`).
- Validasi & error: `<form noValidate>`; ringkasan error `role="alert"` "Periksa kembali data berikut:" berisi tautan pesan saja (tanpa prefix label) ke field; tiap field `aria-invalid` + `aria-describedby` ke pesan `.lf-err`; submit kosong memfokuskan Nama; validasi ulang saat isian berubah selama ringkasan tampil; pesan mengikuti `LEAD_MESSAGES` di `lib/lead.ts`.
- Sukses (dev/simulasi atau endpoint 2xx): panel `.lf-done` `role="status"` `tabIndex={-1}` difokuskan, ikon centang, teks persis PRD, ringkasan data (`<dl>`), tombol "Kirim data lain" (reset + fokus Nama) dan tautan "Sambil menunggu, lihat koleksi tema →" ke `/tema`.
- Gagal: banner `role="alert"` difokuskan, "Data belum terkirim. Coba lagi sebentar lagi." + "Isianmu masih tersimpan di form ini." + tombol "Coba lagi" yang mengirim ulang; isian tidak dihapus.
- Reduced motion: tanpa transisi/animasi (spinner dan ikon sukses statis).
- Verifikasi `verify.mjs`: unit normalisasi/validasi, struktur & copy, CTA hero/navbar mendarat di bawah navbar, submit kosong (5 error + ringkasan tanpa label + fokus Nama + kolom kiri tetap atas), kasus nomor (`0812 3456 7890`, `81234567890`, `+62 812-3456-7890` + catatan, `0812`), tanggal lampau/hari ini, "Lainnya" muncul/wajib/hilang, honeypot tanpa request/analytics, sukses dev (teks PRD, ringkasan, reset, tautan `/tema`, event tanpa PII), gagal `/?leadFail=1` (data tetap, `Coba lagi`), 9 lebar tanpa overflow/klip, reduced motion.

#### 13A.7h Footer

Implementasi: `components/Footer.tsx`, data `data/footer.ts` (seed CMS sampai modul Footer ada), CSS `.site-footer`/`.ft-*` di akhir `index.css`.

- Penempatan: dirender sekali di app shell setelah `<main>` pada semua route (`/`, `/tema`, `/bukutamu`, `/privacy-policy`, `/terms-and-conditions`, 404); pita putih dengan border atas 1px `#E5E7EB` (melanjutkan irama "form lead muted → footer putih"). `<footer aria-labelledby="footer-title">` dengan `<h2 class="sr-only">Footer</h2>`.
- Desktop ≥1280: dua kolom (`minmax(0,1fr) minmax(0,1.1fr)`, gap 64px, padding 64/44px). Kiri: wordmark `diamengundang.` 24px/800 (tautan ke `/`, `aria-label="Diamengundang, beranda"`), tagline "Undangan website dan bukutamu digital untuk hari istimewamu.", `<address>` berisi 3 kontak dengan ikon (WhatsApp `0859-2454-0663` → `https://wa.me/6285924540663`; email `diamengundang@gmail.com` → `mailto:`; alamat `Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia` → Google Maps `https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8`), lalu 2 tombol sosial 44px bulat-radius 12px (Instagram `https://www.instagram.com/diamengundang/`, TikTok `https://www.tiktok.com/@diamengundang`, glyph SVG inline, `aria-label`, tab baru). Kanan: 3 kolom nav (`<nav aria-label="Tautan footer">`; judul `<h3>` 12,5px uppercase + `<ul role="list" aria-labelledby>`): **Produk** (Undangan Digital `/tema`, Bukutamu Digital `/bukutamu`), **Jelajahi** (Testimoni `/#testimoni`, Katalog `/#katalog`, FAQ `/#faq`, Konsultasi `/#form-lead` + `trackLeadClick('footer')`), **Legal** (Kebijakan Privasi `/privacy-policy`, Syarat & Ketentuan `/terms-and-conditions`). Judul kolom setinggi baris wordmark (44px) agar kedua kolom mulai sejajar. Bar bawah: garis atas 1px, copyright `Copyright ©{year} All rights reserved | Diamengundang` (tahun runtime lewat `formatCopyright`, template tetap menyimpan `{year}`) di kiri, "Ke atas ↑" di kanan.
- Tablet 768–1279: dua baris (brand/kontak/sosial di atas, nav 3 kolom di bawah, gap 36px). Mobile <768: bertumpuk, nav grid 2 kolom (gap 24/20px); tautan dan ikon sosial tinggi ≥44px; ≤359px tautan 14,5px. Tanpa overflow 320px.
- Tautan internal memakai react-router `<Link>`; anchor `/#...` dari route lain mendarat di section landing yang benar (lihat `RouteFocus` di `App.tsx`: setelah navigasi hash, posisi target dipertahankan saat tinggi dokumen berubah karena konten async, berhenti bila pengguna menggulir atau ±3,2 dtk). Tautan `http(s)` eksternal memakai `target="_blank" rel="noopener noreferrer"` + keterangan sr-only "(tab baru)"; `mailto:` tanpa tab baru. "Ke atas ↑" menggulir ke atas (smooth; `auto` saat reduced motion) dan memfokuskan `#utama` tanpa mengubah hash.
- Kontak: ikon WhatsApp SVG brand inline (lucide tak punya ikon brand), `Mail` dan `MapPin` dari lucide-react; glyph Instagram/TikTok SVG inline.
- Verifikasi `verify.mjs`: footer tepat satu di 6 route (setelah `<main>`), semua href/label/grup, atribut tab baru, `<address>`, ikon sosial, copyright dengan tahun berjalan (dihitung di tes), fokus `#005EFF`, 4 anchor diklik dari `/tema` mendarat di bawah navbar + fokus pindah, "Ke atas" kembali ke scroll 0 tanpa hash, 9 lebar tanpa overflow/klip/tautan <44px, desktop sejajar, tablet 3 kolom, mobile grid 2 kolom, pita putih + border atas.

#### 13A.7j Popup Booking Slot + Halaman `/booking`

Implementasi: `components/booking/` (`BookingPopup.tsx`, `BookingPage.tsx`, `BookingForm.tsx`, `BookingQuota.tsx`, `BookingCountdown.tsx`, `BookingFeed.tsx`), logika `lib/booking.ts` (bulan/jadwal WIB, status kuota, URL wa.me), seed `data/booking.ts`, CSS `.bk-*` di akhir `index.css`. Sumber visual `wireframes/booking-slot/`.

- Popup: `<dialog>` modal 480px (lebar penuh minus 24px di mobile), radius 20px, backdrop `rgba(17,19,24,.55)`. Badge kalender 64px biru muda di tengah; judul 28px/800 rata tengah; label pill; poin centang dalam kotak `#F8FAFC` dengan ikon bulat biru; kartu kuota ringkas (angka sisa, meter 10 segmen, chip kuning "Sisa n slot" saat sisa ≤15%/min. 3); catatan kuning; CTA biru 52px; "Nanti saja"; X 44px bulat. Fokus ke kontainer dialog saat buka (tanpa ring), trap Tab, fokus kembali ke elemen sebelumnya, scroll lock dengan kompensasi scrollbar (`html.bk-pop-open`).
- Motion (≤ ±1,2 dtk, sekali per buka): kartu fade+scale .96→1 260ms, badge pop, centang kalender tergambar, poin muncul bertahap, meter terisi lalu kilau sekali, angka sisa menghitung naik 500ms. Reduced motion: semua statis, angka final langsung.
- Viewport pendek: ≤860px tinggi memadatkan jarak; ≤720px menyembunyikan lead, label pill, dan poin ke-3; ≤359px lebar + ≤720px tinggi menyembunyikan poin centang. CTA dan "Nanti saja" selalu terlihat tanpa scroll di dalam dialog.
- `/booking`: grid ≥900 `minmax(0,1fr) | 520px` (440px di 900–1279), area `head/info/feed` kiri dan form kanan sticky (`top: nav + 24px`); <900 satu kolom urutan hero → kuota/hitung mundur → form → booking terbaru. Hitung mundur: kartu gelap `#111318`, 4 kotak putih hari/jam/menit/detik, "Berakhir {tanggal}, {jam} WIB". Booking terbaru: kartu per entri (avatar inisial berwarna, nama + chip "Baru", tanggal acara, waktu booking); ≥4 entri bergulir pelan ke atas (track ganda, loop -50%), jeda saat hover/fokus/di luar layar/tab tersembunyi/tombol "Jeda"; reduced motion daftar statis bisa di-scroll. Form memakai gaya form lead (`.lf-*`).
- Data placeholder: seed relatif terhadap waktu sekarang (jadwal = bulan berjalan WIB, kuota 40/28, 5 nama karangan), chip "Contoh". **Build produksi tidak merender popup, kartu kuota, hitung mundur, dan booking terbaru selama data masih seed**; form tetap berfungsi.
- Hook dev (diabaikan di build produksi): `?bookingPopup=off|before|after|full|low|unset`, `?bookingEnd=none`, `?leadFail=1`; `window.__DM_BOOKING_POPUP__ = 'off'` dipakai `verify.mjs` agar popup tidak mengganggu tes landing lain.
- Verifikasi `scripts/verify-booking.mjs` (dipanggil dari `verify.mjs`): ambang 30%, sekali per load, fokus/trap/Esc/X/"Nanti saja"/backdrop + fokus kembali, status off/before/after/unset/full/low, penundaan (mengetik, dialog lain, `#form-lead` terlihat), CTA → `/booking` + fokus h1 + event, reduced motion, popup muat di 6 ukuran × normal/penuh tanpa scroll, `/booking` di 9 lebar (2 kolom + sticky / urutan mobile, tanpa overflow/klip, satu footer), format hitung mundur + tanpa tanggal akhir, gerak feed + jeda + RM, validasi form & kasus nomor, redirect wa.me otomatis dengan URL persis (≥1,2 dtk), jalur gagal, honeypot, analytics tanpa PII.

#### 13A.7k CTA Desain Custom (`/tema`)

Implementasi: `components/CustomDesignCta.tsx`, CSS `.cd-*` di akhir `index.css`. Dirender di `/tema` setelah katalog (`TemaPage.tsx`), sebelum footer.

- Kartu `#F8FAFC` border 1px radius 20px di halaman putih; desktop ≥1024 dua kolom (teks kiri, tombol kanan rata tengah vertikal), <1024 bertumpuk, <768 tombol lebar penuh.
- Copy: eyebrow "Desain custom", h2 "Punya konsep sendiri untuk hari pernikahanmu?", lead menjelaskan warna/ornamen tema katalog sudah tetap dan admin membantu mengecek apa yang bisa disesuaikan (tanpa janji harga/cakupan, karena belum ditentukan), 3 pill: Ornamen adat, Palet warna khusus, Susunan acara unik.
- Tombol pill biru "Konsultasi Desain Custom" + glyph WhatsApp → `https://wa.me/6285924540663?text=Halo Diamengundang, saya punya konsep sendiri dan ingin konsultasi desain undangan custom.` (tab baru, `rel="noopener noreferrer"`), catatan "Diskusi langsung lewat WhatsApp admin". Event `custom_design_click` (`page: tema`).
- Verifikasi `verify.mjs`: 8 lebar tanpa overflow/klip, href/target/rel persis, posisi setelah katalog dan elemen terakhir `<main>`, tidak ada FAQ di `/tema`, tombol ≥44px, event terkirim.

#### 13A.7l Hero Bukutamu (`/bukutamu`)

Implementasi: `components/bukutamu/` (`BukutamuPage.tsx` → `BukutamuHero.tsx`, mock `PaperGuestbookMock.tsx` + `DigitalGuestbookMock.tsx`, label `bukutamu-hero-features.ts`, CSS `bukutamu-hero.css`), data gambar `data/bukutamu-hero.ts`, slider `components/ui/beui-before-after-slider.tsx`. Tanpa wireframe; susunan mengikuti contoh referensi pemilik (judul terpusat di atas, slider jendela browser lebar di bawah). Halaman baru berisi hero; section lain menyusul.

- **Layout:** satu kolom terpusat (memakai ulang `.hero*`; latar putih → `#F8FAFC` di bawah). Urutan: eyebrow "Bukutamu Digital", h1 dua baris "Bukutamu digital," / "tamu datang **tanpa antre**" (aksen biru `.hero-mark`), lead "Catat kehadiran lewat QR atau selfie, pantau tamu yang hadir, dan atur meja dalam satu tempat.", CTA "Konsultasi Sekarang" → `/#form-lead` + `trackLeadClick('bukutamu')` dan "Lihat Fitur" → `/#bukutamu`. h1 `clamp(2.25rem, 1.2rem + 3vw, 4rem)` (maks 64px); baris `nowrap` kecuali <640px (baris 2 boleh patah, "tanpa antre" tetap utuh).
- **Slider:** `BeforeAfterSlider` (komponen pihak ketiga yang diadaptasi: impor `cn` relatif, `bg-slate-100`, ring `#005EFF`, teks default Indonesia) di dalam bingkai jendela `.bkh-window` (bilah 36px: tiga titik + judul), lebar maks 1040px, rasio 16:10 (4:3 <640px), fokus = outline `#005EFF` pada frame. Geser handle/klik/Arrow/Shift+Arrow/Home/End/PageUp/PageDown; sapuan petunjuk sekali saat terlihat (hanya gambar, nilai `aria-valuenow` tidak berubah).
- **Isi perbandingan:** gambar pemilik belum siap. Selama `before`/`after` di `data/bukutamu-hero.ts` = `null`, dipakai mock CSS dekoratif (`aria-hidden`): kiri halaman buku tamu kertas (bergaris, tulisan tangan, satu baris dicoret), kanan tampilan Bukutamu Digital (daftar hadir, chip status, meja, centang, QR hiasan yang tidak bisa dipindai, counter "Hadir"). Nama contoh, tanpa klaim angka/statistik; keterangan "Ilustrasi tampilan, bukan data tamu sungguhan." tampil hanya selama mock dipakai. Gambar asli: dua file sama ukuran (ideal 16:10, lebar ≥2080px), `alt` + `width`/`height`; label chip, nama aksesibel, dan judul jendela ikut diatur di file data yang sama.
- **Label melayang:** sistem hero landing (`FloatingFeature`, `.float-layer-hero`), tetapi lapisannya hanya menutupi blok teks (`.bkh-head`). Enam label (QR Code Check-in, Layar Sapa, Dashboard, WhatsApp Official, Selfie Check-in, Souvenir Management) di samping baris sempit (eyebrow, baris 1 judul, baris CTA); desktop ≥1280 6, tablet 900–1279 4, <900 tidak ada; satu baris, `pointer-events: none`, ≥28px dari teks/CTA.
- **Motion:** entrance hero landing (baris judul, lead 400ms, CTA 520ms, visual `hero-visual-in` 360ms); efek pudar-saat-scroll hero landing dimatikan untuk slider. Reduced motion: tanpa entrance, drift, dan sapuan petunjuk.
- **Verifikasi** `scripts/verify-bukutamu.mjs` (dipanggil dari `verify.mjs`): satu h1 teks persis, hero section pertama, href CTA + event `lead_cta_click` `source: bukutamu`, semantik slider (nilai awal 50, keyboard 51/61/0/100, outline fokus), drag mengubah nilai dan `clip-path`, sapuan petunjuk tidak mengubah nilai, lapisan mock `aria-hidden` + keterangan, satu footer, RM tanpa animasi berjalan dan clip diam; 9 lebar: tanpa overflow, baris judul tidak terpotong, jumlah label 6/4/0, label satu baris/≥28px/tidak menutup handle/di dalam viewport, frame ≤1040px dan terpusat.

#### 13A.7m Section Fitur Bukutamu: QR Check-in (`/bukutamu`)

Implementasi: `components/bukutamu/FeatureShowcase.tsx` (section), `QrScanScene.tsx` (ilustrasi animasi), `PhotoCarousel.tsx`, `QrArt.tsx` (pola QR dekoratif bersama), CSS `bukutamu-showcase.css` (prefiks `.bks-`, `.qsc-`, `.pc-`; `.qs-` sudah dipakai mini-UI Fitur), data `data/bukutamu-showcase.ts`. Tanpa wireframe; susunan mengikuti contoh referensi pemilik. Berbasis data: satu entri = satu section; sekarang hanya QR Check-in (`#qr-checkin`), fitur lain menyusul dengan entri + scene baru.

- **Susunan** (terpusat, konten maks 1040px, latar `#F8FAFC` → putih): pill "QR Check-in" (ikon QR) → h2 "Penerimaan tamu lebih rapi dengan **QR Check-in**" (aksen biru) → ilustrasi meja check-in (maks 760px) → lead "Dari meja penerima tamu sampai laporan setelah acara, setiap kehadiran tercatat di satu tempat." → 4 kartu manfaat 2×2 (1 kolom <768) → carousel foto lapangan.
- **Copy manfaat** (disetujui pemilik; hanya fitur yang sudah tercantum, tanpa angka/klaim): Sekali pindai, langsung tercatat · Pantau kehadiran real-time · Nomor meja langsung ketemu (Portal Usher) · Laporan siap diunduh.
- **Ilustrasi** (`aria-hidden`, nama contoh): ponsel tamu berisi QR undangan masuk ke scanner, garis pindai + sinar biru, jendela scanner biru → hijau, pulsa berjalan di garis sinyal ke tablet, kartu "Selamat datang" (avatar, nama, meja, centang + cincin), counter "Hadir" naik satu, toast "Kehadiran tercatat". Satu jam CSS 5,2 dtk; JS hanya mengganti tamu/angka di tiap iterasi saat kartu tersembunyi. Berjalan hanya saat section terlihat dan tab aktif.
- **Carousel foto:** scroll-snap native, 4 kartu 4:3 (≥1024) / 3 (768–1023) / 74% + intip (<768), tombol prev/next 44px (disembunyikan <768), titik per posisi dengan progres. Autoplay 4,5 dtk satu kartu (kembali ke awal), jeda saat hover/fokus/off-screen, berhenti permanen setelah interaksi pengunjung, mati saat reduced motion. Foto asli belum ada: `photos: []` → dev menampilkan 6 slot "Foto acara menyusul" + chip "Contoh"; build produksi menyembunyikan carousel sampai foto diisi. Foto tamu butuh persetujuan (§16).
- **Motion lain:** kartu manfaat fade-up 14px 560ms stagger 80ms sekali saat masuk (hanya bila section awalnya di bawah lipatan) + centang pop; hover kartu naik 2px. Reduced motion: frame final statis (Rani Wijaya, Hadir 129), tanpa autoplay/entrance.
- **Verifikasi** (`scripts/verify-bukutamu.mjs`): urutan setelah hero, h2/pill/4 manfaat/scene `aria-hidden`/6 placeholder, loop jalan saat terlihat (tamu berganti, angka +1) dan jeda saat off-screen, carousel autoplay satu stride + tombol next + titik + 44px + berhenti setelah interaksi, RM statis, 9 lebar (tanpa overflow, kolom manfaat, bagian scene di dalam stage, jumlah slide penuh 4/3/1, h2 tidak terpotong).

#### 13A.7n Kirim Undangan (`/bukutamu`)

Fakta dikonfirmasi pemilik pada 22 Desember 2026. Section Kirim Undangan berada tepat setelah showcase QR Check-in, dalam pita muted `#F8FAFC`; prefiks CSS `bkw-`. Perbandingan menjelaskan WhatsApp Official yang sudah termasuk paket dan WhatsApp Manual, tanpa menambah janji harga, kuota, kecepatan, atau jaminan bebas blokir.

- Official mengirim otomatis secara massal dari dashboard memakai nomor resmi Diamengundang. Manual memakai nomor pribadi dan mengirim satu per satu.
- Enam fitur perbandingan berikut tersedia pada Official dan tidak tersedia pada Manual: kirim massal; nomor resmi Diamengundang; lebih aman dari pemblokiran; pesan tidak bisa diteruskan; tombol RSVP di pesan; QR Card personal. Pernyataan ini adalah fakta produk yang dikonfirmasi pemilik, bukan klaim untuk semua layanan WhatsApp.
- Dua kartu dalam kontainer maks 1040px, dua kolom pada ≥900px dan bertumpuk di bawahnya. Header bergelombang biru untuk Official dan gelap untuk Manual membedakan metode; daftar fitur memakai status teks yang tetap terbaca tanpa warna atau ikon. Gunakan hierarki heading, token tipografi, fokus terlihat, dan target kontrol ≥44px yang sudah ada.
- Scene dekoratif menunjukkan pengiriman serentak versus berurutan dalam 4,8 detik; jeda saat off-screen atau tab tersembunyi. Reduced motion menampilkan frame final statis. Animasi menjelaskan cara kirim, bukan pengukuran kecepatan layanan.
- Tombol `Lihat Contoh` pada tiap kartu membuka native `<dialog>` dengan nama aksesibel sesuai jenis. Gunakan scroll lock yang sudah ada, fokus masuk dialog dan kembali ke pemicu saat tutup; dukung Escape, tombol tutup, dan klik backdrop tanpa menutup saat isi diklik.
- Contoh pesan berlabel ilustrasi, memakai Sari & Bima dan Rani Wijaya, bukan data pelanggan. Official menampilkan QR Card personal serta simulasi tombol RSVP `Hadir` dan balasan otomatis; Manual menampilkan pesan teks biasa dari nomor pribadi (header "Bima · Nomor pribadi"), dilihat dari sisi tamu seperti versi Official, dengan catatan "Pesan teks biasa, tanpa QR dan tombol konfirmasi." Simulasi tidak mengirim pesan atau menyimpan RSVP nyata. Urutan contoh selesai dalam ≤5 detik, reduced motion langsung menampilkan hasil akhir.
- Event `wa_example_view` dengan payload `{kind: 'official' | 'manual'}` terpicu tepat sekali per pembukaan dialog, bukan pada render ulang atau langkah simulasi; tanpa nama/nomor tamu dalam analytics.
- Verifikasi yang diperlukan di `scripts/verify-bukutamu.mjs`: sembilan lebar dari 1920 sampai 320px, urutan section/pita muted, lebar kartu dan breakpoint, tanpa overflow/teks terpotong, semantik heading/daftar/status, motion serentak versus berurutan, jeda off-screen/tab tersembunyi, reduced motion final, kedua dialog dan simulasi, fokus/Escape/backdrop/scroll lock, serta event sekali per buka dengan jenis yang benar. Daftar ini adalah acceptance criteria, bukan laporan pengujian lulus.

#### 13A.7i Halaman Legal (Kebijakan Privasi & Syarat dan Ketentuan)

Implementasi: `components/LegalPage.tsx`, data `data/legal.ts`, CSS `.legal-*` di akhir `index.css`; route `/privacy-policy` dan `/terms-and-conditions` (judul dokumen `Kebijakan Privasi | Diamengundang` / `Syarat & Ketentuan | Diamengundang`).

- **Status draf:** kedua dokumen belum final. Pita peringatan `.legal-draft` (`role="note"`) berisi persis "Draf — teks ini perlu ditinjau dan disetujui Diamengundang sebelum situs dirilis." Hanya memakai fakta proyek yang diketahui (form lead: nama, nomor WhatsApp, tanggal acara, kota asal, sumber informasi; StarSender dari akun resmi; GA4 + Meta Pixel; ulasan Google via Place Details server; embed Instagram baru dimuat saat tombol putar diklik; checkout via payment gateway termasuk QRIS; ketentuan undangan/bukutamu dari PRD §6.5–§6.6). Hal yang belum diputuskan ditulis sebagai penanda `[Perlu diisi: …]` (disorot `<mark class="legal-tbd">` biru muda) — tanpa mengarang klaim pengembalian dana, batas tanggung jawab, atau hukum yang berlaku.
- Layout: `<article class="legal-page" aria-labelledby="legal-title">`, satu kolom maks 70ch, padding 40/88px (28/64px mobile); tautan kembali ke beranda (`.tema-back`), eyebrow "Legal", satu `<h1>` `--text-section`, baris "Terakhir diperbarui: <time>", pita draf, paragraf pembuka, `<section>` dengan `<h2>` 21px/800 (19px mobile), paragraf 16px/1.75, daftar bullet, penutup tautan ke dokumen legal lain. Footer tetap dirender di bawahnya.
- Verifikasi `verify.mjs`: di kedua route (1440/390/320): tepat satu `<h1>` + judul dokumen, teks pita draf persis, ≥1 penanda `[Perlu diisi:`, section `h2`, tautan kembali `/`, lebar kolom desktop ≤70ch (±820px), tanpa overflow, footer setelah `<main>`.

### 13A.8 Acceptance Criteria Visual

- Semua floating label satu baris, opacity 85%, berjarak ≥28px dari teks heading, tidak overlap konten utama, kartu/pill/foto diagram, maupun sesama label.
- Diagram hub: 8 titik berada di jalurnya, minimal satu titik terlihat setiap saat, kartu dan pill tidak menutupi konten; slot memesan tinggi sesuai skala (tanpa CLS); dekoratif (`aria-hidden` + ringkasan sr-only).
- Tidak ada horizontal overflow pada 1440, 1280, 1024, 768, 390, dan 320px.
- Elemen dekoratif tidak dapat difokus keyboard dan diabaikan screen reader.
- Kontras teks utama memenuhi WCAG AA.

---

## 14. Content Migration

### Migrasi Awal

Tim pengembang memigrasi konten dari website lama, lalu admin melanjutkan pengelolaan melalui CMS.

Konten migrasi:

- tema Undangan Digital;
- 5 paket Bukutamu Digital;
- fitur;
- FAQ;
- testimoni Instagram;
- footer;
- kontak;
- sosial media;
- promo aktif bila tersedia.

### Sumber Referensi

- Website sekarang: `https://diamengundang.id/`
- Referensi kompetitor:
  - `https://web.browedding.id/`
  - `https://our-wedding.link/`
  - `https://zeinvitation.com/`
  - `https://foreverr.id/`

---

## 15. Testing & Definition of Done

### Functional Testing

- Form menolak nomor tidak diawali `08`.
- Form menolak tanggal lampau.
- Form menampilkan field `Lainnya` sesuai pilihan.
- Lead tersimpan ketika StarSender sukses maupun gagal.
- WhatsApp pelanggan dan admin memakai pesan berbeda.
- Gagal kirim menghasilkan status `gagal kirim`.
- Tombol kirim ulang dapat memperbarui status menjadi `baru` saat berhasil.
- Semua CRUD CMS berfungsi.
- Harga normal, diskon, badge, fitur, dan checkout tampil benar pada modal.
- Announcement bar dan popup mengikuti jadwal dan status aktif.
- Popup muncul saat scroll 30%.
- Event GA4 dan Meta Pixel terpanggil sesuai daftar.
- Reset password terkirim melalui Mailketing.

### Responsive Testing

- Landing, katalog, modal, form, navbar, dan CMS diuji pada mobile, tablet, serta desktop.
- Grid katalog memenuhi 4/3/2 kolom.

### Browser Testing

- Chrome terbaru.
- Safari iPhone terbaru.
- Firefox terbaru.
- Edge terbaru.

### Done Criteria

MVP selesai bila:

1. Semua halaman publik tersedia pada domain yang ditentukan.
2. CMS tersedia pada `admin.diamengundang.id`.
3. Admin dapat mengelola seluruh konten dalam scope CMS.
4. Form lead, StarSender, Mailketing, GA4, dan Meta Pixel terintegrasi.
5. Konten awal website lama selesai dimigrasi.
6. Semua skenario testing kritis lulus.
7. Sistem siap digunakan untuk mulai mengukur target 50–100 lead/bulan.

---

## 16. Risks & Dependencies

| Risiko / Dependensi | Dampak | Mitigasi |
|---|---|---|
| StarSender API gagal atau lambat | Lead tidak segera menerima pesan | Simpan lead dahulu, status gagal kirim, riwayat error, tombol kirim ulang |
| Instagram mengubah embed | Testimoni tidak muncul | Simpan URL sumber, tampilkan fallback link bila embed gagal |
| Konten migrasi belum lengkap | Rilis tertunda atau halaman kosong | Audit konten lama sebelum migrasi |
| Media upload besar | Performa halaman turun | Optimasi ukuran gambar dan gunakan format web modern bila didukung |
| Promo salah jadwal | Promo tampil tidak tepat | Preview CMS dan validasi tanggal mulai/akhir |
| Banyak spam form | Data lead tidak relevan | Honeypot, rate limit, validasi server |
| Nama pelanggan tampil publik di strip Aktivitas Terkini | Risiko privasi bila tanpa izin | **Terbuka:** tentukan mekanisme persetujuan (mis. saat checkout atau konfirmasi admin) sebelum memakai nama asli; admin hanya memasukkan pasangan yang setuju |
| Layar mockup di diagram hub menampilkan nama "Yanti & Fauzi" dan tanggal "Sabtu, 28 Desember 2024" (tampak seperti nama asli, tanggal sudah lampau) | Risiko privasi/izin dan informasi menyesatkan | **Terbuka:** konfirmasi izin pemakaian nama dan boleh-tidaknya tanggal lampau tampil sebelum rilis, atau ganti foto `hub-phones-640.webp`/`hub-phones-420.webp` dengan versi nama dummy dan tanggal netral |
| Nama, handle, dan kutipan asli tampil di kartu testimoni | Risiko privasi/izin bila tanpa persetujuan | **Terbuka:** minta izin pemilik konten sebelum memakai nama/handle/kutipan asli; entri placeholder saat ini memakai nama karangan, handle generik `@namaartis`, dan tanpa `instagramUrl` sehingga tidak ada tombol play yang bisa diklik |
| Kebijakan Privasi dan Syarat & Ketentuan masih berstatus draf (`web/src/data/legal.ts`) dengan penanda `[Perlu diisi: ...]` dan pita draf | Teks belum ditinjau/disetujui; ketentuan pembayaran, pembatalan/pengembalian dana, konten pengguna, batas tanggung jawab, hukum yang berlaku, dan masa simpan data belum final | **Terbuka:** pemilik Diamengundang meninjau dan menyetujui kedua dokumen, mengisi semua penanda, lalu menghapus pita draf sebelum situs rilis; status draf terlihat di UI (bukan konten final) |
| Katalog tema memakai 26 tema placeholder di `web/src/data/themes.ts` (nama, mempelai, harga, diskon, deskripsi, fitur, cover CSS) dengan URL contoh `https://app.diamengundang.id/checkout/<slug>/?coupon=DISKON50` dan `https://diamengundang.id/demo/<slug>` | Checkout/demo mengarah ke URL yang belum tentu ada; nama & harga bisa menyesatkan | **Terbuka:** ganti seluruh tema, cover, URL checkout, dan URL demo dengan data CMS resmi sebelum launch; jangan pakai data placeholder sebagai konten final. `/tema` sudah menyatakan daftar masih contoh |
| Section Fitur memakai 10 fitur placeholder dan mini-UI dengan nama/tanggal karangan: tamu RSVP Sinta Dewi, Bagas Pratama, Rani Wijaya, Dewi Lestari, Fajar Nugroho; tamu QR Rani Wijaya, Bagas Pratama, Sinta Dewi; target countdown dihitung otomatis (Sabtu ~4 bulan ke depan, 09.00 WIB); QR hanya seni dekoratif | Nama tampak seperti data asli dan tanggal bukan tanggal acara nyata; QR tidak dapat dipindai | **Terbuka:** ganti daftar fitur dengan data CMS "Fitur" resmi sebelum launch; mini-UI adalah demo dekoratif, bukan data pelanggan; ganti nama contoh bila perlu dan jangan tampilkan QR sebagai QR check-in fungsional |
| Section Bukutamu Digital menampilkan nama akun "Diamengundang Official" dan format tautan undangan pribadi `diamengundang.id/sekar-bima/<slug>` di demo WhatsApp Official | Nama tampilan resmi dan format tautan belum dikonfirmasi; bisa menyesatkan bila berbeda dengan akun produksi | **Terbuka:** konfirmasi nama tampilan WhatsApp resmi dan format tautan undangan pribadi sebelum launch, lalu ganti di `web/src/data/guestbook-features.ts` (`WA_GUESTS` dan header demo `GuestbookPhoneDemos.tsx`) |
| Demo Bukutamu Digital memakai nama tamu, meja, waktu, dan pesan karangan (Rani Wijaya, Bagas Pratama, Sinta Dewi, Fajar Nugroho, Dewi Lestari, Yusuf Hidayat, Maya Kartika, Dimas Prakoso, Nadia Putri, Rizky Ramadhan, Andi Saputra, Putri Ayu, Bayu Setiawan) serta QR dekoratif | Nama tampak seperti data asli; QR tidak dapat dipindai | **Terbuka:** ganti daftar fitur dengan data CMS "Bukutamu" resmi sebelum launch; mini-demo tetap dekoratif dan bukan data pelanggan; QR hanya seni |
| Demo Bukutamu Digital masih berupa mock UI, belum tangkapan layar produk asli | Tampilan bisa berbeda dari produk setelah UI guestbook didesain ulang | **Terbuka:** setelah redesain UI guestbook selesai, ambil tangkapan layar asli dan isi `GuestbookFeature.image` (`src`, `width`, `height`, `alt`) per fitur; slot gambar sudah aspek tetap + lazy |
| Detail endpoint StarSender berubah | Otomasi WhatsApp terganggu | Gunakan service layer khusus integrasi dan logging respons |
| Section Ulasan Google memakai data placeholder di `web/src/data/google-reviews.ts` (5 ulasan karangan Rani & Dimas, Sinta Maharani, Fajar & Alya, Bayu Laksmana, Nadia & Reza; angka 4,9 · "120+"; avatar netral `review-avatar-{1,2,3}.svg`) | Nama, teks, dan angka contoh tampak seperti ulasan asli sehingga menyesatkan | **Terbuka:** jangan rilis selama masih placeholder. Selama `isPlaceholder` aktif, UI wajib menampilkan catatan "Contoh ulasan — nama, teks, dan angka adalah placeholder." dan chip "Contoh"; ganti dengan respons Laravel (Places API) sebelum launch dan hapus data contoh |
| `place_id` Google Bisnis "Diamengundang - Undangan Website Instan" belum diketahui; short link `https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8` (koordinat -6.2058985, 106.598668, CID `13513465469110609952`) | Tombol "Tulis ulasan" belum bisa membuka formulir ulasan langsung; `writereview?placeid=…` belum dapat dibentuk | **Terbuka:** resolve `place_id` sekali via Places API (Text Search/Place Details dari CID/koordinat) atau Google Business Profile, simpan di env `GOOGLE_PLACE_ID`; sampai itu "Tulis ulasan" memakai short link Maps |
| Google Places API butuh API key + billing aktif; `GOOGLE_PLACES_API_KEY` belum tersedia | Section Ulasan tidak bisa memuat data asli; tagihan tak terkendali bila bocor | **Terbuka:** siapkan API key server-only (env Laravel, bukan frontend/CMS), aktifkan billing + pembatasan API, panggil Place Details hanya dari backend, dan cache respons di server |
| Kepatuhan Google Maps Platform: atribusi/branding (monogram "G" saat ini bukan logo resmi Google), batas caching konten Places, dan penanganan review yang tidak sesuai | Risiko pelanggaran terms/legal atau tampilan yang tidak sesuai pedoman Google | **Terbuka:** tinjau ulang atribusi, tautan "Dari Google Maps"/aturan branding, dan kebijakan caching (mis. batas retensi konten Places) saat backend Laravel dibuat; Place ID boleh disimpan, konten ulasan mengikuti terms yang berlaku |
| FAQ landing masih memakai 9 pertanyaan seed di `web/src/data/faqs.ts` (hard-coded) | Perubahan konten harus lewat deploy; belum bisa diatur admin | **Terbuka:** pindahkan ke modul CMS FAQ (`faqs`: pertanyaan, jawaban, urutan, konteks halaman) dan sambungkan `getFaqs(context)` ke endpoint CMS; FAQPage JSON-LD otomatis mengikuti data yang sama |
| Popup booking slot dan `/booking` memakai seed `web/src/data/booking.ts` (jadwal bulan berjalan, kuota 40/28, nama karangan Raka & Nisa, Dimas & Laras, Fajar & Intan, Bima & Sekar, Yoga & Putri) | Angka kuota dan nama booking tampak asli | **Terbuka:** buat modul CMS booking (aktif, jadwal WIB, kuota & terisi per bulan, daftar booking terbaru) + endpoint; sampai itu build produksi menyembunyikan popup, kuota, hitung mundur, dan booking terbaru |
| "Booking terbaru" menampilkan nama pasangan, tanggal acara, dan waktu booking; admin juga bisa menambah entri manual | Privasi bila tanpa izin; entri manual yang bukan booking sungguhan berisiko menyesatkan konsumen (informasi tidak benar dalam promosi) | **Terbuka:** tetapkan mekanisme persetujuan sebelum nama tampil; batasi entri manual pada booking nyata (mis. booking via WhatsApp) — keputusan pemilik |
| Form lead `#form-lead` sudah berfungsi di frontend, tetapi endpoint Laravel + integrasi StarSender belum ada; `VITE_LEAD_ENDPOINT` belum diisi | Build produksi menampilkan "Data belum terkirim. Coba lagi sebentar lagi." untuk setiap submit (tidak pernah sukses palsu); lead tidak tersimpan | **Terbuka:** buat endpoint lead Laravel (validasi server-side, rate limit, simpan lead sebelum memanggil StarSender per §6.2), set `VITE_LEAD_ENDPOINT` saat build. Dev server menyimulasikan sukses ±900 ms; hook dev `/?leadFail=1` memaksa jalur gagal untuk pengujian |

---

## 17. Phased Rollout

### MVP

- Landing page.
- Halaman Undangan Digital.
- Halaman Bukutamu Digital.
- Katalog tema dan paket.
- Modal detail.
- Form lead.
- StarSender.
- CMS satu admin.
- Lead management.
- Promo announcement bar dan popup.
- Testimoni, fitur, FAQ, footer.
- GA4 dan Meta Pixel.
- SEO dasar.
- Migrasi konten awal.

### v1.1

Belum ditentukan. Tidak masuk scope sampai kebutuhan baru disetujui.

### v2.0

Belum ditentukan. Tidak masuk scope sampai kebutuhan baru disetujui.
