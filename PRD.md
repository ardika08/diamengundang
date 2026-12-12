# PRD: Redesign Situs Diamengundang

**Halaman Utama, Halaman Buku Tamu Digital, dan CMS Admin**

| | |
|---|---|
| Produk | `diamengundang.id` |
| Layanan | Jasa Undangan Website & Buku Tamu Digital |
| Versi dokumen | 1.0 (draf) |
| Tanggal | 12 Desember 2026 |
| Status | Menunggu review Pemilik |
| Dasar penyusunan | Discovery Interview 27 pertanyaan (11–12 Desember 2026) dan pembacaan situs yang berjalan saat ini |

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 12 Desember 2026 | Draf awal |

## Cara Membaca Dokumen Ini

Setiap isi dokumen memakai salah satu dari tiga label berikut.

| Label | Arti |
|---|---|
| **[Keputusan]** | Ditetapkan Pemilik saat Discovery Interview. Seluruh keputusan terkumpul di bagian 2.1. |
| **[Usulan]** | Rekomendasi penyusun PRD. Belum dikonfirmasi Pemilik dan wajib dikonfirmasi sebelum dikembangkan. |
| **[TBD]** | Belum tersedia. Butuh input dari Pemilik atau pengecekan teknis. Daftar lengkap ada di bagian 5.4. |

Aturan penulisannya: isi yang diturunkan langsung dari **[Keputusan]** tidak diberi label berulang. Isi yang tidak berasal dari keputusan Pemilik selalu diberi label **[Usulan]** atau **[TBD]**.

"Pemilik" di dokumen ini berarti pemilik Diamengundang.

### Istilah

| Istilah | Arti |
|---|---|
| Lead | Calon pelanggan yang telah mengirim form |
| Jalur lead | Pengunjung mengisi form, lalu lanjut ke WhatsApp admin |
| Jalur self-service | Pengunjung membeli tema undangan sendiri lewat katalog dan checkout di `app.diamengundang.id` |
| Inbox | Daftar lead di CMS admin |
| App lama | `app.diamengundang.id` (checkout, dashboard pelanggan, free trial) dan `bukutamuku.id` |
| Embed | Postingan atau video Instagram yang ditampilkan di dalam halaman situs |

---

## 1. Executive Summary

### 1.1 Problem Statement

Situs `diamengundang.id` yang berjalan sekarang belum memiliki form isian. Pengunjung yang ingin menghubungi admin hanya bisa lewat tombol WhatsApp langsung, sehingga data calon pelanggan tidak tercatat. Pemilik juga menilai tampilannya belum modern.

Layanan Buku Tamu Digital ingin ditonjolkan sebagai layanan utama. Namun halaman `/bukutamu/` saat ini memakai header, footer, dan ejaan brand yang berbeda dari halaman utama, dan seluruh tombol "Pilih Paket"-nya langsung membuka WhatsApp.

### 1.2 Proposed Solution

Membangun ulang situs dengan Laravel dalam satu aplikasi yang terdiri dari tiga bagian.

1. **Halaman utama** bergaya minimal putih dengan form 5 field wajib. Setiap pengunjung yang mengirim form tersimpan sebagai lead dan diarahkan ke WhatsApp admin.
2. **Halaman Buku Tamu Digital** di `/bukutamu` dengan paket dan harga lengkap, ditambah section unggulan di halaman utama.
3. **CMS admin** untuk satu admin: inbox lead, katalog tema, paket buku tamu, testimoni, konten halaman, dan pengaturan.

Alur self-service yang sudah berjalan di `app.diamengundang.id` tidak diubah dan tetap ditautkan dari halaman baru.

### 1.3 Success Criteria

| # | KPI | Target | Sumber |
|---|---|---|---|
| 1 | Lead baru per bulan (form berhasil dikirim) | 50–200 | Keputusan |
| 2 | Submit yang lolos validasi dan tersimpan di inbox | 100%, termasuk saat notifikasi WhatsApp gagal terkirim | Usulan |
| 3 | Skor Lighthouse mobile untuk Performance, Accessibility, Best Practices, dan SEO | Minimal 90 pada masing-masing, di kedua halaman | Usulan |
| 4 | Largest Contentful Paint pada koneksi 4G | Maksimal 2,5 detik | Usulan |
| 5 | Konten yang tercantum di bagian CMS dapat diubah Pemilik sendiri | 100%, tanpa bantuan developer | Usulan |

Tingkat penyelesaian form (form berhasil dikirim dibagi form mulai diisi) belum punya target. Angkanya diukur sebagai pembanding pada 3 bulan pertama lewat Google Analytics **[Usulan]**.

---

## 2. User Experience & Functionality

### 2.1 Keputusan Discovery

| # | Topik | Keputusan |
|---|---|---|
| 1 | Model bisnis | Alur self-service tetap ada (katalog tema, Add to Cart, Coba Gratis, Login Dashboard). Form ke WhatsApp menjadi jalur tambahan. |
| 2 | Ruang lingkup | Hanya landing page baru dan CMS admin. `app.diamengundang.id` dan `bukutamuku.id` tidak diubah, hanya ditautkan. |
| 3 | Posisi form | Form adalah satu-satunya cara menghubungi admin. Tidak ada tombol WhatsApp langsung. Self-service tetap bisa diakses tanpa mengisi form. |
| 4 | Data lead | Tersimpan di database dan tampil sebagai inbox di CMS admin dengan status tindak lanjut. |
| 5 | Isi CMS | Inbox lead, katalog tema dan harga, konten halaman, testimoni video artis, serta pengaturan: nomor WhatsApp tujuan form, template pesan WhatsApp, dan manajemen akun admin. |
| 6 | Testimoni artis | Ditampilkan sebagai embed Instagram. Pemilik cukup menempelkan link di CMS. |
| 7 | Tech stack | Laravel. Opsi yang dipilih menjelaskan Filament untuk admin dan Blade/Livewire untuk landing page. |
| 8 | Brand | Logo, nama, tagline, dan warna brand tetap. Hanya tampilan situs yang dibuat lebih clean dan modern. |
| 9 | Audiens | Mempelai tetap fokus utama. Acara lain (lamaran, ulang tahun, khitanan, aqiqah) tetap ditampilkan. |
| 10 | Form | Tetap 5 field, semuanya wajib. Tanpa field atau checkbox tambahan. |
| 11 | Sumber info | Dropdown dengan pilihan tetap. Jika memilih "Lainnya", muncul kolom teks. Daftar pilihan bisa diubah di CMS. |
| 12 | Bagian lama | Semua bagian situs lama dibawa. Testimoni teks pasangan berdampingan dengan video artis. Menu Affiliate dan Tutorial tetap ada. |
| 13 | Add to Cart | Setiap tema di CMS punya kolom URL checkout lengkap yang diisi Pemilik. |
| 14 | Notifikasi lead | WhatsApp otomatis ke admin setiap ada lead baru. |
| 15 | Penyedia API WhatsApp | Starsender. |
| 16 | Akun admin | Satu admin. Halaman manajemen akun tidak diperlukan. Keputusan ini membatalkan bagian manajemen akun pada keputusan 5. |
| 17 | Fitur inbox | Status tindak lanjut, filter dan pencarian, tombol chat WA dari inbox. Export tidak diperlukan. |
| 18 | Hosting | VPS atau cloud server. |
| 19 | Arah desain | Minimal putih. |
| 20 | Target | 50–200 lead baru per bulan. |
| 21 | Timeline | Rilis dalam 3 bulan atau lebih. |
| 22 | Tracking | Google Tag Manager, Meta Pixel, dan Google Analytics 4. |
| 23 | Kontak footer | Semua tautan dan tombol WhatsApp diarahkan ke form. Nomor telepon dan email tampil sebagai teks biasa di footer. |
| 24 | CTA utama | Form menjadi tombol utama di hero. Tombol sekunder mengarah ke "Coba Gratis" atau "Lihat Tema". |
| 25 | Halaman Buku Tamu Digital | Halaman terpisah `/bukutamu` dengan konten lengkap, ditambah section unggulan dan menu di halaman utama. |
| 26 | Tombol "Pilih Paket" | Membuka form yang sama. Paket yang dipilih tersimpan otomatis tanpa field tambahan dan ikut tercatat di inbox serta pesan WhatsApp. |
| 27 | CMS Buku Tamu | Paket dan harga, teks halaman, testimoni buku tamu, dan section unggulan di halaman utama dikelola dari CMS. |

### 2.2 User Personas

| Pengguna | Tujuan | Kebutuhan utama | Jalur |
|---|---|---|---|
| Calon mempelai | Mencari undangan website dan/atau buku tamu digital untuk pernikahannya | Cepat memahami layanan dan harga, melihat bukti kualitas, lalu memilih order sendiri atau konsultasi dulu | A, B, atau C |
| Pengunjung acara lain | Mencari undangan untuk lamaran, ulang tahun, khitanan, atau aqiqah | Melihat katalog tema yang cocok dan cara ordernya | B, atau A lewat form |
| Admin (Pemilik) | Menerima dan menindaklanjuti lead, serta mengelola konten situs sendiri | Tahu ada lead baru, melihat data lead, mengubah konten tanpa developer | D |

Profil pengunjung (usia, perangkat, sumber trafik) belum tersedia. Data itu diisi ulang setelah Google Analytics berjalan. Karena belum ada data, kedua halaman dibuat nyaman dipakai di ponsel maupun desktop **[Usulan]**.

### 2.3 Analisis Kebutuhan

#### 2.3.1 Kondisi Saat Ini

Hal-hal berikut adalah hasil pembacaan situs yang berjalan pada 11–12 Desember 2026.

- Halaman utama memiliki 8 bagian isi ditambah header dan footer, dan belum memiliki form isian.
- Kontak ke admin dilayani oleh tombol WhatsApp langsung, termasuk tombol "Hubungi Kami", badge "20k+ Mempelai", dan kartu "Exclusive".
- Checkout, dashboard pelanggan, dan free trial berjalan di `app.diamengundang.id`. Buku tamu pelanggan berjalan di `bukutamuku.id`.
- Pada HTML statis halaman utama, tautan pada kartu tema masih berupa `#`, sehingga pola URL checkout-nya tidak terbaca. Karena itu tombol Add to Cart pada situs baru memakai URL checkout per tema.
- Halaman `/bukutamu/` sudah berupa landing page lengkap dengan 5 paket. Seluruh tombol paketnya menuju satu tautan WhatsApp yang sama. Teks pesan yang terisi tidak terbaca pada tautan tersebut.
- Testimoni di halaman utama berupa teks dan berulang di dalam carousel.

#### 2.3.2 Dua Penawaran dan Tiga Jalur Konversi

| Penawaran | Yang dijual | Harga pada situs lama | Cara membeli |
|---|---|---|---|
| Tema undangan website | Tema siap pakai yang diisi sendiri oleh pelanggan | Rp 99.000 sampai Rp 249.000 | Self-service: Add to Cart, lalu checkout di app lama |
| Buku Tamu Digital | Paket lengkap dengan dashboard, perangkat scanner, crew, dan opsional usher | Rp 799.000 sampai Rp 4.590.000 | Isi form, lalu WhatsApp admin |
| Kartu "Exclusive" | Permintaan demo lewat admin | Belum tercantum | Isi form, lalu WhatsApp admin |

Harga pada tabel di atas perlu dikonfirmasi Pemilik sebelum dimigrasikan.

| Jalur | Untuk pengunjung yang | Titik masuk | Titik keluar |
|---|---|---|---|
| A. Lead dari halaman utama | Ingin konsultasi, permintaan demo, atau penawaran Exclusive | Tombol utama ke form | WhatsApp admin dan inbox CMS |
| B. Self-service | Ingin memilih dan membeli tema sendiri | Katalog tema, Coba Gratis, Login Dashboard | App lama dan `bukutamuku.id` |
| C. Lead paket buku tamu | Tertarik pada salah satu paket Buku Tamu Digital | Tombol "Pilih Paket" di `/bukutamu` | WhatsApp admin dan inbox CMS |

#### 2.3.3 Kebutuhan Fungsional

| Kategori | Nomor | Ringkasan | Rincian |
|---|---|---|---|
| Halaman publik | A1 | Desain baru minimal putih untuk kedua halaman | FR-01 |
| | A2 | Semua bagian lama tetap ada | FR-03 sampai FR-09 |
| | A3 | Testimoni video artis lewat embed Instagram | FR-02 |
| | A4 | Katalog tema dengan Add to Cart memakai URL per tema | FR-04 |
| | A5 | Tautan self-service ke app lama | FR-05 |
| | A6 | Halaman Buku Tamu Digital dan section unggulannya | FR-06, FR-07 |
| Lead | B1 | Form 5 field wajib | FR-10 |
| | B2 | Pengalihan ke WhatsApp admin dengan pesan terisi | FR-10, 4.7 |
| | B3 | Perekaman paket terpilih dan halaman asal | FR-11 |
| | B4 | Notifikasi WhatsApp ke admin lewat Starsender | FR-12 |
| | B5 | Perlindungan spam | FR-13 |
| CMS admin | C1 | Inbox lead: status, filter dan pencarian, chat WA | FR-15 sampai FR-18 |
| | C2 | Katalog tema dan kategori | FR-19 |
| | C3 | Paket buku tamu | FR-20 |
| | C4 | Testimoni video artis dan testimoni teks | FR-21, FR-22 |
| | C5 | Konten halaman | FR-23 |
| | C6 | Pengaturan | FR-24 |
| Platform | D1 | Tracking lewat GTM, GA4, dan Meta Pixel | FR-25 |
| | D2 | Laravel di VPS, SEO teknis, dan backup | Bagian 4 |

#### 2.3.4 Kebutuhan Non-Fungsional

| Aspek | Kebutuhan | Sumber |
|---|---|---|
| Performa | Lighthouse mobile minimal 90 dan LCP maksimal 2,5 detik | Usulan |
| Aksesibilitas | Mengikuti WCAG 2.1 tingkat AA | Usulan |
| Bahasa | Seluruh teks publik berbahasa Indonesia, mengikuti situs lama | Turunan keputusan 12 |
| Perangkat | Mobile-first. Nyaman pada ponsel dan desktop | Usulan |
| Peramban | Dua versi terakhir Chrome, Edge, Safari, dan Firefox, serta peramban dalam aplikasi Instagram dan TikTok | Usulan |
| Keandalan | Lead tidak hilang walaupun layanan pihak ketiga gagal | Turunan keputusan 4 |
| Keamanan | Validasi server, CSRF, pembatasan jumlah submit, dan perlindungan panel admin | Usulan |
| Privasi | Data lead hanya dapat diakses admin | Turunan keputusan 16 |
| Kemudahan kelola | Pemilik mengubah seluruh konten tanpa developer | Keputusan 5 |

#### 2.3.5 Ketergantungan dan Kompleksitas Tersembunyi

| Ketergantungan | Dampak pada proyek | Sumber |
|---|---|---|
| `app.diamengundang.id` tidak ikut dibangun ulang | URL checkout harus dikumpulkan satu per satu untuk setiap tema | Keputusan 2 dan 13 |
| Starsender membutuhkan akun dan perangkat WhatsApp yang tetap terhubung | Notifikasi bisa gagal kapan saja, sehingga lead wajib disimpan lebih dulu | Keputusan 14 dan 15 |
| Embed Instagram hanya berlaku untuk akun publik dengan embed aktif | Postingan yang dihapus atau akun private membuat testimoni hilang dari halaman | Keputusan 6 |
| Tautan WhatsApp tidak mengirim pesan secara otomatis | Pengunjung tetap harus menekan tombol kirim di WhatsApp | Sifat teknis tautan WhatsApp |
| Situs baru menggantikan situs lama pada domain yang sama | Perlu migrasi konten dan SEO | Asumsi, lihat 5.4 |

### 2.4 User Flow

Alur berikut menggambarkan perilaku yang dirinci pada bagian 2.7. Langkah berlabel **[Usulan]** belum dikonfirmasi Pemilik.

```mermaid
flowchart TD
    A["Pengunjung membuka halaman"] --> B{"Jalur yang dipilih"}
    B -->|"Klik CTA form atau Pilih Paket"| C["Mengisi 5 field wajib"]
    C --> D{"Validasi server"}
    D -->|"Gagal"| E["Pesan error per field, isian tetap ada"]
    E --> C
    D -->|"Lolos"| F["Lead tersimpan dengan status Baru"]
    F --> G["Antrean: notifikasi WhatsApp ke admin lewat Starsender"]
    F --> H["Diarahkan ke WhatsApp admin dengan pesan terisi"]
    G -->|"Gagal"| I["Coba ulang otomatis, lalu tandai Notifikasi gagal"]
    B -->|"Add to Cart, Coba Gratis, atau Login"| J["app.diamengundang.id atau bukutamuku.id"]
```

#### Flow A: Pengunjung Menjadi Lead dari Halaman Utama

| # | Aktor | Aksi | Sistem merespons |
|---|---|---|---|
| 1 | Pengunjung | Membuka `diamengundang.id` | Menampilkan halaman utama. Tombol paling menonjol mengarah ke form. |
| 2 | Pengunjung | Menekan CTA form: tombol utama di hero, tombol "Request Demo", kartu "Exclusive", atau tautan "Contact" di footer | Menggulir ke kartu form dan memindahkan fokus ke field pertama **[Usulan]** |
| 3 | Pengunjung | Mengisi 5 field | Menampilkan pilihan "Tahu info dari mana" dari CMS. Saat "Lainnya" dipilih, kolom teks muncul. |
| 4 | Pengunjung | Menekan tombol kirim | Memeriksa honeypot dan batas jumlah submit **[Usulan]**, lalu memvalidasi isian di server. |
| 5 | Sistem | Validasi gagal | Menampilkan pesan error per field dalam Bahasa Indonesia. Isian tidak hilang. |
| 6 | Sistem | Validasi lolos | Menyimpan lead dengan status awal "Baru" **[Usulan]**, halaman asal "Halaman utama" **[Usulan]**, dan tanpa paket. Notifikasi dimasukkan ke antrean. |
| 7 | Sistem | Antrean berjalan | Mengirim pesan WhatsApp ke admin lewat Starsender. |
| 8 | Sistem | Pengalihan | Membuka WhatsApp admin dengan pesan yang sudah terisi. Halaman tetap menampilkan tombol "Buka WhatsApp" **[Usulan]** |
| 9 | Pengunjung | Menekan tombol kirim di WhatsApp | Di luar kendali sistem. |
| 10 | Admin | Menerima pesan dari pengunjung dan notifikasi otomatis | Melihat lead di inbox, menghubungi pengunjung, dan memperbarui status. |

#### Flow B: Pengunjung Memakai Self-Service

| # | Aktor | Aksi | Sistem merespons |
|---|---|---|---|
| 1 | Pengunjung | Membuka menu "Tema" atau menggulir ke katalog | Menampilkan kartu tema per kategori. |
| 2 | Pengunjung | Menekan "Lihat Demo" | Membuka URL demo tema dari CMS. |
| 3 | Pengunjung | Menekan "Add to Cart" | Membuka URL checkout tema dari CMS di `app.diamengundang.id`. |
| 4 | Pengunjung | Menekan "Coba Gratis", "Login Dashboard", atau "Login Buku Tamu Digital" | Membuka tautan dari CMS ke app lama atau `bukutamuku.id`. |
| 5 | App lama | Pembayaran, pembuatan undangan, revisi, dan berbagi | Dikelola app lama. Di luar ruang lingkup PRD ini. |

Flow B tidak memerlukan pengisian form.

#### Flow C: Pengunjung Menjadi Lead Paket Buku Tamu

| # | Aktor | Aksi | Sistem merespons |
|---|---|---|---|
| 1 | Pengunjung | Menekan "Lihat Paket" di section unggulan, atau menu "Buku Tamu Digital" | Membuka `/bukutamu`. |
| 2 | Pengunjung | Membaca masalah versus solusi, manfaat, testimoni, dan daftar paket | Menampilkan konten dari CMS. |
| 3 | Pengunjung | Menekan "Pilih Paket" pada salah satu paket | Menggulir ke kartu form. Paket tersimpan otomatis tanpa field tambahan. Kartu form menampilkan "Paket terpilih" **[Usulan]** |
| 4 | Pengunjung | Mengisi 5 field dan menekan kirim | Sama dengan Flow A langkah 4 dan 5. |
| 5 | Sistem | Validasi lolos | Menyimpan lead beserta paket terpilih, status awal "Baru" **[Usulan]**, dan halaman asal "Buku Tamu Digital" **[Usulan]**. Notifikasi dimasukkan ke antrean. |
| 6 | Sistem | Antrean dan pengalihan | Mengirim notifikasi ke admin dan membuka WhatsApp admin. Keduanya memuat nama paket. |

Jalur lain: pengunjung mengisi form di `/bukutamu` tanpa memilih paket. Lead tersimpan dengan paket kosong.

#### Flow D: Admin

| # | Aktor | Aksi | Sistem merespons |
|---|---|---|---|
| 1 | Admin | Membuka `/admin`, lalu memasukkan email dan kata sandi | Menampilkan panel admin. |
| 2 | Sistem | Ada lead baru | Mengirim notifikasi WhatsApp ke admin. |
| 3 | Admin | Membuka menu Leads | Menampilkan daftar lead terbaru. |
| 4 | Admin | Memfilter atau mencari | Menampilkan lead yang cocok. |
| 5 | Admin | Menekan "Chat WA" pada baris lead | Membuka WhatsApp ke nomor lead dengan template tindak lanjut yang sudah terisi. |
| 6 | Admin | Mengubah status lead | Menyimpan status. |
| 7 | Admin | Menekan "Kirim ulang" pada lead bertanda "Notifikasi gagal" **[Usulan]** | Memasukkan notifikasi kembali ke antrean. |
| 8 | Admin | Mengelola tema, paket, testimoni, konten halaman, dan pengaturan | Menyimpan perubahan dan menampilkannya di halaman publik. |

### 2.5 Core Features

| Kode | Fitur | Ringkasan | Rilis |
|---|---|---|---|
| A1 | Halaman utama | Semua bagian situs lama, desain minimal putih, form di hero | MVP |
| A2 | Halaman Buku Tamu Digital | Halaman `/bukutamu` lengkap dengan paket dan harga | MVP |
| A3 | Section unggulan Buku Tamu Digital | Ringkasan layanan di halaman utama yang mengarah ke `/bukutamu` | MVP |
| A4 | Testimoni video artis | Embed Instagram yang dikelola dari CMS | MVP |
| A5 | Katalog tema dan tautan self-service | Add to Cart per tema, Lihat Demo, Coba Gratis, Login | MVP |
| B1 | Form lead | 5 field wajib, validasi server, lalu diarahkan ke WhatsApp admin | MVP |
| B2 | Perekaman paket dan halaman asal | Paket terpilih tersimpan otomatis. Halaman asal juga direkam **[Usulan]** | MVP |
| B3 | Notifikasi admin | WhatsApp otomatis lewat Starsender | MVP |
| B4 | Perlindungan spam | Honeypot dan batas jumlah submit | MVP **[Usulan]** |
| C1 | Inbox lead | Daftar, status tindak lanjut, filter dan pencarian, chat WA | MVP |
| C2 | Katalog tema dan kategori | Kelola tema, harga, URL demo, dan URL checkout | MVP |
| C3 | Paket buku tamu | Kelola paket dan harga | MVP |
| C4 | Testimoni | Video artis dan testimoni teks | MVP |
| C5 | Konten halaman | Hero, fitur, langkah order, FAQ, footer, dan meta | MVP |
| C6 | Pengaturan | Nomor WhatsApp, template pesan, sumber info, tautan, dan ID GTM | MVP |
| D1 | Tracking | GTM, GA4, Meta Pixel, dan event konversi | MVP |
| D2 | Platform | Laravel di VPS, SEO teknis, dan backup | MVP |

### 2.6 Desain dan Frontend

#### 2.6.1 Arah Visual

Arah visual mengikuti keputusan "minimal putih".

1. Latar dominan putih dan off-white dengan ruang kosong yang lega.
2. Warna brand hanya dipakai sebagai aksen: tombol utama, status aktif, dan sedikit highlight. Logo, nama, dan tagline tetap seperti sekarang.
3. Judul sans-serif besar dan teks abu gelap yang mudah dibaca.
4. Kartu datar dengan garis tipis, tanpa bayangan berat.
5. Foto dan preview tema menjadi titik fokus, bukan dekorasi.
6. Animasi ringan saat menggulir dan tidak mengganggu.

Token desain berikut adalah **[Usulan]**. Nilai warna brand adalah **[TBD]**.

| Token | Kegunaan | Nilai |
|---|---|---|
| `color-bg` | Latar halaman | Putih atau off-white |
| `color-surface` | Latar kartu | Putih |
| `color-text` | Teks utama | Abu sangat gelap |
| `color-text-muted` | Teks sekunder | Abu sedang, kontras minimal 4,5:1 terhadap latar |
| `color-brand` | Tombol utama dan aksen | Warna brand yang berlaku **[TBD]** |
| `color-brand-hover` | Kondisi tombol utama saat disentuh | Turunan warna brand yang lebih gelap |
| `color-brand-soft` | Latar aksen tipis | Warna brand dengan opasitas rendah |
| `color-success` | Status berhasil | Hijau |
| `color-danger` | Pesan error | Merah |
| `color-border` | Garis kartu dan pemisah | Abu muda |

Skala tipografi **[Usulan]**. Satu keluarga font sans-serif modern dengan lisensi terbuka. Font final ditentukan saat desain.

| Elemen | Ponsel | Desktop |
|---|---|---|
| H1 | 32 px, tinggi baris 40 px | 56 px, tinggi baris 64 px |
| H2 | 24 px, tinggi baris 32 px | 40 px, tinggi baris 48 px |
| H3 | 20 px, tinggi baris 28 px | 24 px, tinggi baris 32 px |
| Teks isi | 16 px, tinggi baris 24 px | 18 px, tinggi baris 28 px |
| Teks kecil | 14 px, tinggi baris 20 px | 14 px, tinggi baris 20 px |

Tata letak **[Usulan]**: skala spasi 4, 8, 12, 16, 24, 32, 48, 64, dan 96 px; lebar konten maksimal 1200 px; margin samping 20 px di ponsel dan 32 px di desktop; sudut kartu 16 px; sudut tombol dan input 10 px.

#### 2.6.2 Halaman Utama: Struktur Section

Urutan section, susunan menu header, dan label tombol berikut adalah **[Usulan]**. Isi setiap section mengikuti keputusan "semua bagian lama dibawa".

| # | Section | Isi | CTA dan tujuan | Dikelola di |
|---|---|---|---|---|
| 1 | Header menempel di atas | Logo; menu Home, Buku Tamu Digital, Tema, FAQ, Affiliate, Tutorial; tombol "Login Dashboard" | Tombol utama "Hubungi Kami" ke form | FR-24 |
| 2 | Hero dan kartu form | "Hai, Calon Manten!"; H1 "Buat Undanganmu Sendiri,"; tagline "#Saatnya Teknologi Mempermudah Pernikahanmu"; subjudul "Undangan Website & Buku Tamu Digital"; badge "20k+ Mempelai"; ikon Instagram dan TikTok; kartu form di sisi kanan | Utama: "Hubungi Kami". Sekunder: "Lihat Tema" ke katalog **[Usulan]** | FR-23 |
| 3 | Testimoni video artis | Embed Instagram dari para artis | Tidak ada | FR-21 |
| 4 | Section unggulan Buku Tamu Digital | Judul, ringkasan manfaat, dan gambar **[TBD aset]** | "Lihat Paket" ke `/bukutamu`; tombol ke form | FR-23 |
| 5 | Testimoni teks pasangan | "Ini Kata Mereka" | Tidak ada | FR-22 |
| 6 | Katalog tema | "Pilih Tema Undangan"; tab kategori; kartu tema | "Lihat Demo" dan "Add to Cart"; kartu "Exclusive" ke form | FR-19 |
| 7 | Coba Gratis | Ajakan mencoba gratis | "Coba Gratis" ke app lama | FR-23, FR-24 |
| 8 | Fitur | "Kenapa Harus Diamengundang?" dan 6 fitur | Tidak ada | FR-23 |
| 9 | Cara order | 3 langkah order self-service | Catatan pengalihan ke form **[Usulan]** | FR-23 |
| 10 | FAQ | Daftar pertanyaan dan jawaban | Tidak ada | FR-23 |
| 11 | Footer | Tentang, alamat, tautan cepat, daftar layanan, kontak, ikon sosial, dan login pelanggan | "Contact" ke form | FR-23, FR-24 |
| 12 | CTA melayang, hanya di ponsel **[Usulan]** | Bilah tetap di bawah layar | "Hubungi Kami" dan "Lihat Tema" | Tidak dikelola |

Section unggulan Buku Tamu Digital ditempatkan sebelum katalog tema supaya layanan utama terlihat lebih dulu. Section ini menggantikan section "Buku Tamu Digital" yang lama.

Wireframe hero **[Usulan]**. Kartu form berada di dalam hero, bukan di dalam modal. Semua CTA ke form menggulir ke kartu ini.

```
┌────────────────────────────────────────────────────────────┐
│ HEADER  Logo · Menu · [Login Dashboard] · [Hubungi Kami]   │
├────────────────────────────────────────────────────────────┤
│ HERO                                        ┌─────────────┐│
│ H1 + tagline                                │ FORM        ││
│ [Hubungi Kami] [Lihat Tema]                 │ 5 field     ││
│ 20k+ Mempelai · ikon sosial                 └─────────────┘│
├────────────────────────────────────────────────────────────┤
│ TESTIMONI VIDEO ARTIS                                      │
├────────────────────────────────────────────────────────────┤
│ SECTION UNGGULAN BUKU TAMU DIGITAL                         │
├────────────────────────────────────────────────────────────┤
│ (section berikutnya mengikuti urutan pada tabel)           │
└────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────┐
│ Logo · [Menu] · [Hubungi]       │
├─────────────────────────────────┤
│ HERO                            │
│  Hai, Calon Manten!             │
│  H1 + tagline                   │
│  [Hubungi Kami]                 │
│  [Lihat Tema]                   │
│  20k+ Mempelai · ikon sosial    │
├─────────────────────────────────┤
│ KARTU FORM (5 field)            │
├─────────────────────────────────┤
│ (section berikutnya)            │
└─────────────────────────────────┘
  CTA melayang: [Hubungi Kami] [Lihat Tema]
```

#### 2.6.3 Halaman Buku Tamu Digital: Struktur Section

Urutan section mengikuti halaman `/bukutamu/` yang lama. Seluruh teksnya dikelola dari CMS.

| # | Section | Isi | CTA dan tujuan | Dikelola di |
|---|---|---|---|---|
| 1 | Header menempel di atas | Sama dengan halaman utama. Tombol sekundernya "Login Buku Tamu Digital" **[Usulan]** | Tombol utama "Hubungi Kami" ke form | FR-24 |
| 2 | Hero dan kartu form | Badge "Solusi Pernikahan Modern"; H1 "Buku Tamu Digital, Bebas Drama."; satu paragraf penjelasan | "Lihat Paket" ke daftar paket | FR-23 |
| 3 | Masalah lama versus solusi | Dua kolom: "Masalah Lama" dan "Solusi Kami" | Tidak ada | FR-23 |
| 4 | Manfaat utama | 3 kartu: Check-in QR Code, Dashboard Real-time, Eksklusif & Classy | Tidak ada | FR-23 |
| 5 | Testimoni | Testimoni teks buku tamu. Video artis bila diatur tampil **[Usulan]** | Tidak ada | FR-21, FR-22 |
| 6 | Paket dan harga | "Pilih Paket Sesuai Kebutuhan"; dua kelompok paket; badge pada paket tertentu | "Pilih Paket" ke form dengan paket tercatat | FR-20 |
| 7 | Penutup | Teks penutup | "Hubungi Kami" ke form | FR-23 |
| 8 | Footer | Sama dengan halaman utama | "Contact" ke form | FR-23, FR-24 |

Header, footer, dan ejaan brand pada halaman ini diseragamkan dengan halaman utama dan memakai nama Diamengundang **[Usulan]**. URL `/bukutamu` dipertahankan demi SEO **[Usulan]**.

#### 2.6.4 Komponen UI

Seluruh aturan komponen berikut adalah **[Usulan]**.

| Komponen | Varian dan status | Aturan |
|---|---|---|
| Tombol | Utama, sekunder, teks. Status: biasa, disentuh, fokus, ditekan, dimatikan, memuat | Label dalam title case Indonesia. Tombol utama hanya satu per section. |
| Kartu form | Biasa, sedang mengirim, berhasil, gagal | Memuat 5 field, pesan error, dan tombol kirim. Setelah berhasil berubah menjadi konfirmasi dan tombol "Buka WhatsApp". |
| Input form | Teks, tanggal, dropdown, teks kondisional | Label selalu terlihat di atas input. Pesan error muncul di bawah input. |
| Kartu tema | Biasa, disentuh, tanpa URL checkout | Gambar preview, nama, harga, dan dua tombol. |
| Tabs kategori | Aktif, tidak aktif | Dapat dikendalikan dengan panah pada keyboard. |
| Kartu paket | Biasa, berbadge | Daftar fitur, harga, dan tombol "Pilih Paket". |
| Kartu testimoni teks | Biasa | Inisial nama, nama, dan kutipan. |
| Embed video artis | Belum dimuat, dimuat, tidak valid | Rasio mengikuti embed Instagram. |
| FAQ | Terbuka, tertutup | Judul berupa tombol yang bisa dikendalikan keyboard. |
| Header | Biasa, sedang menggulir | Menempel di atas dengan latar putih pekat. |
| Menu ponsel | Terbuka, tertutup | Latar penuh, tombol tutup terlihat, mengunci pengguliran halaman. |
| CTA melayang | Hanya ponsel | Tidak menutupi tombol kirim form saat kartu form terlihat. |

#### 2.6.5 Responsive

Titik henti berikut adalah **[Usulan]**: ponsel di bawah 768 px, tablet 768 sampai 1023 px, desktop 1024 px ke atas.

| Elemen | Ponsel | Tablet | Desktop |
|---|---|---|---|
| Header | Logo, tombol menu, tombol "Hubungi" | Sama dengan ponsel | Menu lengkap dan dua tombol |
| Hero dan form | Teks, lalu kartu form di bawahnya | Teks, lalu kartu form di bawahnya | Teks di kiri, kartu form di kanan |
| Testimoni video | 1 kolom | 2 kolom | 2 sampai 3 kolom |
| Testimoni teks | 1 kartu | 2 kartu | 3 kartu |
| Katalog tema | 1 kolom | 2 kolom | 3 sampai 4 kolom |
| Kartu paket | 1 kolom | 2 kolom | 3 kolom, kelompok usher di baris berikutnya |
| Footer | Bertumpuk | Bertumpuk | 3 sampai 4 kolom |
| CTA melayang | Tampil | Disembunyikan | Disembunyikan |

#### 2.6.6 Aksesibilitas

Seluruh aturan berikut adalah **[Usulan]**.

- Kontras teks minimal 4,5:1 terhadap latar.
- Ukuran area sentuh minimal 44 x 44 px.
- Setiap field form memiliki label yang terhubung secara programatik.
- Seluruh fungsi dapat dipakai dengan keyboard, dan fokus selalu terlihat.
- Situs menghormati `prefers-reduced-motion`. Animasi dimatikan bila pengguna memintanya.
- Setiap gambar bermakna memiliki teks alternatif.
- Setiap halaman hanya memiliki satu H1 dan susunan heading berurutan.
- Pesan error dan status form diumumkan ke pembaca layar.
- Teks berbahasa Indonesia dengan `lang="id"`.

### 2.7 Requirements: User Stories dan Acceptance Criteria

Butir tanpa label diturunkan langsung dari keputusan Pemilik. Butir berlabel **[Usulan]** perlu dikonfirmasi.

#### 2.7.1 Halaman Publik

**FR-01 Tampilan responsif**

Sebagai pengunjung, saya ingin halaman tampil rapi di ponsel maupun desktop supaya saya nyaman membacanya.

- Semua section pada tabel 2.6.2 dan 2.6.3 tampil tanpa menggulir ke samping pada lebar 360 px, 768 px, 1024 px, dan 1280 px **[Usulan]**.
- Header menempel di atas saat halaman digulir **[Usulan]**.
- Di ponsel, menu dibuka lewat tombol menu dan dapat ditutup dengan tombol Esc **[Usulan]**.

**FR-02 Testimoni video artis**

Sebagai pengunjung, saya ingin menonton testimoni video dari artis yang sudah memakai layanan ini supaya saya percaya pada layanannya.

- Testimoni ditampilkan sebagai embed Instagram yang dapat diputar di dalam halaman.
- Isi dan urutan diatur dari CMS sesuai FR-21. Halaman tempat testimoni tampil juga diatur dari CMS **[Usulan]**.
- Embed dimuat saat hampir terlihat di layar, bukan saat halaman pertama dibuka **[Usulan]**.
- Bila postingan Instagram sudah tidak dapat di-embed, testimoni itu disembunyikan dari halaman publik dan ditandai tidak valid di CMS **[Usulan]**.

**FR-03 Testimoni teks pasangan**

Sebagai pengunjung, saya ingin membaca pengalaman pasangan lain supaya saya yakin memilih layanan ini.

- Testimoni teks dari situs lama tetap ditampilkan dan berdampingan dengan video artis.
- Di ponsel tampil 1 kartu dan di desktop 3 kartu. Kartu lainnya dijangkau dengan navigasi geser **[Usulan]**.
- Isi dan urutan dikelola dari CMS sesuai FR-22.

**FR-04 Katalog tema**

Sebagai pengunjung, saya ingin melihat daftar tema beserta harga supaya saya dapat memilih tema.

- Kartu tema menampilkan gambar preview, nama tema, harga, tombol "Lihat Demo", dan tombol "Add to Cart".
- Harga normal ditampilkan dicoret hanya jika harga diskon lebih kecil daripada harga normal **[Usulan]**.
- Tema dikelompokkan per kategori dalam tab.
- "Lihat Demo" membuka URL demo tema dari CMS.
- "Add to Cart" membuka URL checkout tema dari CMS di `app.diamengundang.id`.
- Tema yang tidak aktif tidak ditampilkan.
- Bila URL checkout belum diisi, tombol "Add to Cart" diganti tombol ke form **[Usulan]**.
- Kartu "Exclusive" mengarah ke form.

**FR-05 Tautan self-service**

Sebagai pengunjung, saya ingin dapat membeli tema sendiri tanpa harus mengisi form.

- "Coba Gratis", "Login Dashboard", "Login Buku Tamu Digital", "Affiliate", dan "Tutorial" membuka URL yang diatur di CMS sesuai FR-24.
- Seluruh tautan self-service dapat dipakai tanpa mengisi form.

**FR-06 Section unggulan Buku Tamu Digital**

Sebagai pengunjung, saya ingin langsung tahu bahwa Diamengundang menyediakan Buku Tamu Digital.

- Section ini tampil di halaman utama dan berisi judul, ringkasan, gambar, tombol "Lihat Paket" ke `/bukutamu`, serta tombol ke form.
- Menu "Buku Tamu Digital" di header mengarah ke `/bukutamu`.
- Isi section dikelola dari CMS.

**FR-07 Halaman Buku Tamu Digital**

Sebagai pengunjung, saya ingin memahami layanan Buku Tamu Digital dan paketnya supaya saya dapat memilih paket.

- Halaman `/bukutamu` memuat semua section pada tabel 2.6.3.
- Paket ditampilkan per kelompok. Nama kelompok mengikuti situs lama, yaitu "Paket Sistem & Support" dan "Paket Lengkap + Usher".
- Setiap kartu paket menampilkan nama, daftar fitur, harga normal, harga setelah diskon, badge jika ada, dan tombol "Pilih Paket".
- Tombol "Pilih Paket" membuka form dengan paket tersebut tercatat otomatis. Pengunjung tetap mengisi 5 field yang sama.

**FR-08 Konten pendukung**

Sebagai pengunjung, saya ingin membaca fitur, cara order, dan pertanyaan umum supaya saya tidak perlu bertanya.

- Fitur, langkah order, blok "Coba Gratis", dan FAQ tampil di halaman utama. Isinya mengikuti situs lama dan dapat diubah di CMS.
- FAQ memakai bentuk buka-tutup. Jawaban terlihat setelah pertanyaan diklik **[Usulan]**.

**FR-09 Footer dan aturan kontak**

Sebagai Pemilik, saya ingin semua pengunjung yang ingin menghubungi admin melewati form.

- Nomor telepon dan email tampil di footer sebagai teks biasa, bukan tautan.
- Tidak ada tautan di halaman publik yang menuju WhatsApp secara langsung, termasuk `wa.me`, `api.whatsapp.com`, dan `wa.link`.
- Pengecualian hanya dua: tautan WhatsApp yang muncul setelah form berhasil dikirim pada FR-10, dan tombol "Chat WA" di CMS pada FR-18.
- Tombol "Request Demo", kartu "Exclusive", dan tautan "Contact" di footer mengarah ke form.
- Ikon WhatsApp di bagian ikon sosial dihapus. Ikon sosial berisi Instagram dan TikTok **[Usulan]**.
- Footer memuat alamat, tautan cepat, daftar layanan, ikon sosial, tautan login pelanggan, dan hak cipta.

#### 2.7.2 Form Lead

**FR-10 Mengisi dan mengirim form**

Sebagai calon mempelai, saya ingin mengisi data saya supaya admin Diamengundang menghubungi saya.

| Field | Jenis isian | Aturan |
|---|---|---|
| Nama | Teks | Wajib, 2 sampai 100 karakter **[Usulan]** |
| No. WhatsApp | Teks berupa angka | Wajib. Menerima penulisan 08xx, +62 8xx, atau 62 8xx dengan spasi, titik, atau tanda hubung. Disimpan dalam bentuk 62 diikuti nomor **[Usulan]** |
| Tanggal acara | Pemilih tanggal | Wajib. Hari ini atau setelahnya **[Usulan]** |
| Kota asal | Teks bebas | Wajib, 2 sampai 100 karakter **[Usulan]** |
| Tahu info Diamengundang dari mana | Dropdown | Wajib. Pilihan berasal dari CMS. "Lainnya" memunculkan kolom teks yang wajib diisi |

- Pengunjung hanya wajib mengisi 5 field tersebut. Tidak ada field lain yang terlihat, checkbox, atau CAPTCHA.
- Seluruh aturan diperiksa di server. Pesan error berbahasa Indonesia tampil di samping field, dan isian tidak hilang saat terjadi error.
- Setelah berhasil, lead tersimpan di database dan muncul di inbox dengan status "Baru".
- Setelah berhasil, pengunjung diarahkan ke WhatsApp admin dengan pesan yang sudah terisi sesuai template pada bagian 4.7.
- Bila peramban memblokir pembukaan WhatsApp, halaman tetap menampilkan tombol "Buka WhatsApp" ke tautan yang sama **[Usulan]**.
- Form tersedia di halaman utama dan di `/bukutamu` dengan isian yang sama.

**FR-11 Paket terpilih dan halaman asal**

Sebagai admin, saya ingin tahu lead tertarik pada layanan mana supaya saya dapat menawarkan paket yang tepat.

- Form yang dibuka lewat tombol "Pilih Paket" menyimpan paket tersebut pada lead, tanpa field tambahan.
- Setiap lead menyimpan halaman asal, yaitu "Halaman utama" atau "Buku Tamu Digital" **[Usulan]**.
- Nama paket ikut di pesan WhatsApp yang dikirim pengunjung.
- Paket terpilih tampil di inbox. Halaman asal juga tampil dan dapat difilter **[Usulan]**.

**FR-12 Notifikasi WhatsApp ke admin**

Sebagai admin, saya ingin menerima notifikasi WhatsApp setiap ada lead baru supaya saya dapat segera menghubunginya.

- Setelah lead tersimpan, sistem mengirim pesan teks ke nomor WhatsApp admin lewat Starsender dengan pola pada bagian 4.5.2.
- Isi pesan mengikuti template notifikasi di CMS.
- Pengiriman notifikasi tidak menunda pengalihan pengunjung ke WhatsApp karena dikirim lewat antrean **[Usulan]**.
- Bila pengiriman gagal, sistem mencoba ulang 3 kali dengan jeda 1, 5, dan 15 menit **[Usulan]**.
- Bila tetap gagal, lead ditandai "Notifikasi gagal" dan admin dapat menekan "Kirim ulang" **[Usulan]**.
- Bila API key belum diisi, lead tetap tersimpan dan kegagalan dicatat di log **[Usulan]**.

**FR-13 Perlindungan spam**

Sebagai Pemilik, saya ingin form tidak disalahgunakan supaya notifikasi dan kuota Starsender tidak terpakai sia-sia.

Seluruh butir pada FR-13 adalah **[Usulan]**.

- Kolom umpan atau honeypot tersembunyi: submit yang mengisinya ditolak tanpa menyimpan lead, tetapi tetap menerima respons berhasil.
- Batas 5 submit per alamat IP per 10 menit. Melebihi batas itu, form menampilkan pesan untuk mencoba lagi.
- Tidak ada CAPTCHA di MVP.

#### 2.7.3 CMS Admin

**FR-14 Login admin**

Sebagai admin, saya ingin halaman CMS hanya dapat dibuka oleh saya.

- CMS berada di `/admin` dan hanya dapat dibuka setelah login dengan email dan kata sandi.
- Hanya ada satu akun admin. Tidak ada halaman untuk mengelola akun.
- Pembatasan 5 percobaan login per menit per alamat IP **[Usulan]**.
- Reset kata sandi dilakukan lewat perintah di server **[Usulan]**.

**FR-15 Daftar lead**

Sebagai admin, saya ingin melihat seluruh lead dalam satu daftar.

- Kolom daftar: nama, nomor WhatsApp, tanggal acara, kota, sumber info, paket terpilih, tanggal kirim, dan status. Kolom halaman asal ditambahkan **[Usulan]**.
- Urutan daftar dari yang terbaru.
- Menu Leads menampilkan jumlah lead berstatus "Baru" **[Usulan]**.
- Tidak ada fitur export.

**FR-16 Status tindak lanjut**

Sebagai admin, saya ingin menandai lead yang sudah saya hubungi supaya tidak ada lead yang terlewat.

- Status terdiri dari Baru, Dihubungi, Deal, dan Tidak Deal. Daftar status ini adalah **[Usulan]**.
- Status dapat diubah langsung dari daftar.
- Daftar dapat disaring per status.
- Lead baru selalu berstatus "Baru".

**FR-17 Filter dan pencarian**

Sebagai admin, saya ingin mencari lead tertentu supaya saya dapat menindaklanjutinya.

- Filter tersedia untuk rentang tanggal kirim, sumber info, kota, dan status. Filter halaman asal dan paket ditambahkan **[Usulan]**.
- Pencarian berdasarkan nama atau nomor WhatsApp dengan sebagian kata sudah cukup.
- Filter dapat dikombinasikan.

**FR-18 Tombol chat WA dari inbox**

Sebagai admin, saya ingin menghubungi lead langsung dari inbox.

- Setiap baris lead memiliki tombol yang membuka WhatsApp ke nomor lead dengan pesan sesuai template tindak lanjut di CMS.
- WhatsApp dibuka di tab baru.

**FR-19 Katalog tema dan kategori**

Sebagai admin, saya ingin mengelola tema dan harga sendiri supaya katalog selalu mutakhir.

- Admin dapat menambah, mengubah, mengurutkan, dan menyembunyikan kategori.
- Admin dapat menambah, mengubah, mengurutkan, dan menyembunyikan tema. Isinya: nama, kategori, harga normal, harga diskon, gambar preview, URL demo, URL checkout, label misalnya "Exclusive", dan urutan.
- Validasi **[Usulan]**: harga diskon tidak boleh lebih besar daripada harga normal. URL demo dan URL checkout harus diawali `https://`. URL checkout harus diawali `https://app.diamengundang.id/`.
- Perubahan tampil di halaman publik setelah disimpan.

**FR-20 Paket buku tamu**

Sebagai admin, saya ingin mengelola paket dan harga Buku Tamu Digital sendiri.

- Admin dapat menambah, mengubah, mengurutkan, dan menyembunyikan paket. Isinya: nama, kelompok, daftar fitur, harga normal, harga diskon, badge, dan urutan.

**FR-21 Testimoni video artis**

Sebagai admin, saya ingin menambahkan testimoni video artis hanya dengan menempelkan link Instagram.

- Admin menambah testimoni dengan mengisi nama artis dan URL postingan Instagram.
- Saat disimpan, sistem memeriksa URL lewat Instagram oEmbed dan menampilkan hasil valid atau tidak valid.
- URL yang tidak valid tidak dapat disimpan sebagai testimoni aktif **[Usulan]**.
- Admin mengatur urutan, keterangan, serta status aktif.
- Admin memilih halaman tempat testimoni tampil: halaman utama, halaman buku tamu, atau keduanya **[Usulan]**.
- Admin dapat menyegarkan embed **[Usulan]**.

**FR-22 Testimoni teks**

Sebagai admin, saya ingin mengelola testimoni teks sendiri.

- Testimoni teks terdiri dari dua jenis: pasangan untuk halaman utama, dan buku tamu untuk `/bukutamu`.
- Admin dapat menambah, mengubah, mengurutkan, dan menyembunyikan testimoni. Isinya: nama, kutipan, tanggal, dan urutan.

**FR-23 Konten halaman**

Sebagai admin, saya ingin mengubah teks halaman sendiri supaya tidak perlu developer.

| Halaman | Yang dapat diubah |
|---|---|
| Halaman utama | Hero (sapaan, judul, tagline, subjudul, badge, gambar), section unggulan Buku Tamu Digital (judul, ringkasan, gambar), blok Coba Gratis, daftar fitur, langkah order, FAQ, dan footer |
| Halaman utama dan `/bukutamu` | Judul meta dan deskripsi meta per halaman |
| `/bukutamu` | Hero (badge, judul, paragraf), masalah lama versus solusi, 3 manfaat utama, dan teks penutup |

- Perubahan tampil di halaman publik setelah disimpan.

**FR-24 Pengaturan**

Sebagai admin, saya ingin mengubah pengaturan penting tanpa menyentuh kode.

- Nomor WhatsApp admin tujuan form.
- Template pesan WhatsApp untuk pengunjung, untuk notifikasi admin, dan untuk tindak lanjut dari inbox.
- Daftar pilihan "Tahu info Diamengundang dari mana".
- Tautan: Coba Gratis, Login Dashboard, Login Buku Tamu Digital, Affiliate, Tutorial, Instagram, dan TikTok.
- ID Google Tag Manager **[Usulan]**.

#### 2.7.4 Platform

**FR-25 Tracking**

Sebagai Pemilik, saya ingin memantau trafik dan konversi supaya saya tahu jalur mana yang berhasil.

- Google Tag Manager terpasang di kedua halaman. Google Analytics 4 dan Meta Pixel dimuat lewat GTM **[Usulan]**.
- Event berikut dikirim ke dataLayer. Nama event dan parameternya adalah **[Usulan]**.

| Event | Pemicu | Parameter |
|---|---|---|
| `generate_lead` | Form berhasil dikirim dan lead tersimpan | `page`, `package`, `source` |
| `add_to_cart` | Klik "Add to Cart" | `theme`, `category`, `price` |
| `cta_click` | Klik "Coba Gratis", "Lihat Paket", atau "Pilih Paket" | `cta`, `page`, `package` |

- Data pribadi pengunjung tidak dikirim ke GTM **[Usulan]**.

### 2.8 Non-Goals

Dokumen ini tidak mencakup hal-hal berikut.

- Membangun ulang atau mengubah `app.diamengundang.id` dan `bukutamuku.id`.
- Pembayaran online di situs baru.
- Login pelanggan di situs baru. Login tetap dilayani app lama dan `bukutamuku.id`.
- Perubahan logo, nama, tagline, atau warna brand.
- Export data lead.
- Lebih dari satu akun admin atau halaman manajemen akun.
- Field, checkbox, atau CAPTCHA tambahan pada form.
- Fitur AI **[Usulan]**.
- Halaman khusus untuk acara lain. Acara lain tetap tampil di daftar layanan di footer seperti pada situs lama.

---

## 3. AI System Requirements

Tidak berlaku. PRD ini tidak memuat fitur AI.

---

## 4. Technical Specifications

### 4.1 Arsitektur

Satu aplikasi Laravel melayani halaman publik dan panel admin pada domain yang sama. Lead selalu disimpan ke database lebih dulu. Layanan pihak ketiga dihubungi setelahnya sehingga kegagalan mereka tidak menghilangkan lead.

```mermaid
flowchart LR
    subgraph Visitor["Peramban pengunjung"]
        Home["Halaman utama"]
        Bt["Halaman /bukutamu"]
    end
    subgraph Server["VPS dengan Laravel"]
        Web["Halaman publik: Blade + Livewire"]
        Admin["Panel admin: Filament"]
        Worker["Queue worker"]
        Db[("MySQL")]
    end
    Home --> Web
    Bt --> Web
    Admin --> Db
    Web -->|"simpan lead"| Db
    Web -->|"antrekan notifikasi"| Worker
    Worker -->|"API kirim pesan"| Star["Starsender"]
    Admin -->|"validasi embed"| Oe["Instagram oEmbed"]
    Web -->|"redirect dengan pesan"| Wa["wa.me"]
    Home --> App["app.diamengundang.id"]
    Bt --> Btk["bukutamuku.id"]
    Home --> Gtm["GTM, GA4, Meta Pixel"]
    Bt --> Gtm
    Home --> Ig["Instagram embed.js"]
    Bt --> Ig
```

| Komponen | Tugas |
|---|---|
| Halaman publik | Merender kedua halaman dari konten database, memvalidasi form, menyimpan lead, dan mengantrekan notifikasi |
| Panel admin | Satu akun. Mengelola lead dan seluruh konten |
| Queue worker | Mengirim notifikasi Starsender dengan percobaan ulang |
| MySQL | Menyimpan lead, konten, dan cache |
| Starsender | Mengirim notifikasi WhatsApp ke admin |
| Instagram oEmbed | Memberikan HTML embed dari URL postingan |
| App lama | Checkout, dashboard pelanggan, dan free trial. Tidak berubah |

### 4.2 Stack

| Lapisan | Pilihan | Sumber |
|---|---|---|
| Bahasa dan framework | Laravel, versi stabil terbaru saat pengembangan dimulai | Keputusan 7 |
| Panel admin | Filament | Keputusan 7 |
| Halaman publik | Blade dan Livewire | Keputusan 7 |
| Interaksi ringan di peramban | Alpine.js | Usulan |
| CSS | Tailwind CSS | Usulan |
| Database | MySQL 8 | Usulan |
| Antrean dan cache | Redis bila tersedia di VPS. Jika tidak, memakai driver database | Usulan |
| Web server | Nginx dan PHP-FPM | Usulan |
| Media | Storage lokal pada disk publik | Usulan |
| Hosting | VPS atau cloud server | Keputusan 18 |

### 4.3 Route dan Halaman

| Metode | Path | Keterangan |
|---|---|---|
| GET | `/` | Halaman utama. Anchor `#tema` dan `#faq` dipertahankan **[Usulan]** |
| GET | `/bukutamu` | Halaman Buku Tamu Digital. Bentuk lama `/bukutamu/` melayani halaman yang sama **[Usulan]** |
| POST | `/lead` | Menerima submit form dari `/` dan dari `/bukutamu` |
| GET | `/admin` | Panel admin Filament |
| GET | `/sitemap.xml` dan `/robots.txt` | Keperluan SEO **[Usulan]** |

### 4.4 Model Data

Skema berikut adalah **[Usulan]**. Nama kolom dan tipe data final ditetapkan pengembang.

| Tabel | Kolom utama | Keterangan |
|---|---|---|
| `leads` | `nama`, `whatsapp`, `tanggal_acara`, `kota`, `lead_source_id`, `sumber_lainnya`, `package_id`, `source_page`, `status`, `notification_status`, `created_at` | `source_page` berisi `home` atau `bukutamu`. `package_id` boleh kosong. Alamat IP tidak disimpan pada lead. |
| `lead_sources` | `nama`, `urutan`, `is_active` | Pilihan "Lainnya" bersifat bawaan dan tidak dapat dihapus |
| `theme_categories` | `nama`, `urutan`, `is_active` | |
| `themes` | `theme_category_id`, `nama`, `harga_normal`, `harga_diskon`, `gambar_preview`, `url_demo`, `url_checkout`, `label`, `urutan`, `is_active` | Harga disimpan sebagai bilangan bulat rupiah |
| `packages` | `nama`, `kelompok`, `fitur`, `harga_normal`, `harga_diskon`, `badge`, `urutan`, `is_active` | `fitur` berisi daftar teks |
| `artist_testimonials` | `nama_artis`, `url_instagram`, `embed_html`, `embed_status`, `keterangan`, `tampil_di`, `urutan`, `is_active`, `embed_checked_at` | `embed_html` hanya berupa cache yang dapat dibuat ulang dari URL |
| `text_testimonials` | `jenis`, `nama`, `kutipan`, `tanggal`, `urutan`, `is_active` | `jenis` berisi `pasangan` atau `bukutamu` |
| `faqs` | `pertanyaan`, `jawaban`, `urutan`, `is_active` | |
| `features` | `judul`, `deskripsi`, `ikon`, `urutan`, `is_active` | Fitur pada halaman utama |
| `order_steps` | `judul`, `deskripsi`, `urutan` | Langkah order |
| `page_blocks` | `page`, `block`, `content` | Konten section per halaman. `content` berisi JSON |
| `settings` | `key`, `value` | Nomor WhatsApp, template pesan, tautan, dan ID GTM |
| `users` | Akun admin tunggal | |

Status pada `leads`:

- `status`: `baru`, `dihubungi`, `deal`, atau `tidak_deal` **[Usulan]**.
- `notification_status`: `pending`, `terkirim`, atau `gagal` **[Usulan]**.

### 4.5 Integrasi

#### 4.5.1 Tautan WhatsApp

Dipakai setelah form berhasil dikirim dan pada tombol "Chat WA" di inbox.

- Format: `https://wa.me/<nomor>?text=<pesan ter-URL-encode>`.
- Nomor memakai format internasional tanpa tanda plus, misalnya diawali `62`.
- Pesan berasal dari template pada bagian 4.7.

#### 4.5.2 Starsender

Fakta berikut diverifikasi dari dokumentasi resmi Starsender pada 11 Desember 2026.

| Aspek | Nilai |
|---|---|
| Endpoint | `POST https://api.starsender.online/api/send` |
| Autentikasi | Header `Authorization` berisi API key perangkat. Dokumentasi tidak menampilkan awalan "Bearer" |
| Body pesan teks | `{"messageType":"text","to":"<nomor admin>","body":"<pesan>"}` |
| Format nomor tujuan | Boleh diawali `0` atau kode negara |
| Respons berhasil | `{"success": true, "data": {}, "message": "Success sent message"}` |
| Prasyarat | Akun Starsender terdaftar dan sebuah perangkat dengan WhatsApp terhubung lewat QR. API key diambil dari menu device |

Aturan integrasi **[Usulan]**:

- API key disimpan di `.env` dengan nama `STARSENDER_API_KEY`. API key tidak disimpan di database dan tidak dikirim ke peramban.
- Nomor WhatsApp admin dibaca dari pengaturan CMS.
- Permintaan dianggap berhasil hanya jika kode status 2xx dan `success` bernilai `true`.
- Waktu habis permintaan 10 detik.
- Kegagalan dicatat di log beserta `leads.id`, tanpa mencetak isi pesan.

Dokumentasi tidak mencantumkan batas kuota atau rate limit. Hal ini perlu dicek pada akun Pemilik dan tercantum di 5.4.

#### 4.5.3 Instagram oEmbed

Fakta berikut diverifikasi dari dokumentasi Meta pada 11 Desember 2026.

| Aspek | Nilai |
|---|---|
| Endpoint | `GET https://graph.facebook.com/instagram_oembed?url=<URL postingan>` |
| Parameter opsional | `fields`, `omitscript`, `maxwidth` |
| Batas permintaan | 1.000 permintaan per jam |
| Jenis konten yang didukung | Photo, video, Reel, dan post Feed |
| Format URL yang didukung | `https://www.instagram.com/p/{shortcode}/` dan `https://www.instagram.com/reel/{shortcode}/` |
| Tidak didukung | Akun private, akun tidak aktif, akun dibatasi usia, akun dengan embed dimatikan, dan Stories |
| Respons | Memuat `html`, yaitu markup embed Instagram |
| Nomor versi | Contoh pada dokumentasi tidak mencantumkan nomor versi. Ikuti dokumentasi yang berlaku saat implementasi |

Aturan integrasi **[Usulan]**:

- oEmbed dipanggil dari server saat admin menyimpan atau menyegarkan testimoni, bukan dari peramban pengunjung.
- Validasi URL di CMS hanya menerima pola `/p/` dan `/reel/` pada domain `instagram.com`.
- Di halaman publik, `embed.js` dimuat satu kali, lalu embed diinisialisasi dengan `instgrm.Embeds.process()`.
- `embed_html` diperlakukan sebagai cache yang dapat dibuat ulang kapan saja dari URL.

Dua hal pada integrasi ini masih **[TBD]**:

- Halaman dokumentasi menampilkan contoh permintaan tanpa token, tetapi tidak menegaskan bahwa token tidak wajib. Kebutuhan token diverifikasi saat implementasi.
- Dokumentasi menyatakan kontensi oEmbed hanya boleh dipakai untuk embedding di front-end. Cara penyimpanan cache harus disesuaikan dengan ketentuan Meta.

#### 4.5.4 GTM, GA4, dan Meta Pixel

Seluruh aturan berikut adalah **[Usulan]**.

- Potongan GTM dipasang di `<head>` dan `<body>` pada kedua halaman.
- GA4 dan Meta Pixel dikonfigurasi di dalam GTM, bukan sebagai potongan kode terpisah.
- Event pada FR-25 dikirim lewat `dataLayer.push`.

### 4.6 Perilaku Submit Form

Urutan berikut adalah **[Usulan]**.

1. Peramban mengirim form beserta token CSRF.
2. Server memeriksa honeypot. Jika terisi, server mengembalikan respons berhasil tanpa menyimpan lead.
3. Server memeriksa batas submit per alamat IP. Jika terlampaui, server menampilkan pesan untuk mencoba lagi.
4. Server memvalidasi kelima isian.
5. Server menormalkan nomor WhatsApp: menghapus karakter selain angka, lalu mengubah awalan `0` atau `+62` menjadi `62`. Nomor dianggap sah jika sesuai pola `^628[0-9]{7,10}$`.
6. Server menyimpan lead dengan status "Baru" dan `notification_status` bernilai `pending`.
7. Server memasukkan pekerjaan notifikasi ke antrean.
8. Server mengembalikan tautan WhatsApp yang sudah berisi pesan.
9. Peramban membuka tautan tersebut di tab baru dan menampilkan tombol "Buka WhatsApp".

### 4.7 Template Pesan WhatsApp

Template disimpan di CMS dan dapat diubah Pemilik. Placeholder berikut adalah **[Usulan]**.

| Placeholder | Isi |
|---|---|
| `{nama}` | Nama pengunjung |
| `{whatsapp}` | Nomor WhatsApp pengunjung |
| `{tanggal_acara}` | Tanggal acara berformat Indonesia, misalnya 12 Desember 2027 |
| `{kota}` | Kota asal |
| `{sumber}` | Sumber info, termasuk isian "Lainnya" |
| `{paket}` | Nama paket terpilih. Kosong jika tidak memilih paket |
| `{halaman_asal}` | "Halaman utama" atau "Buku Tamu Digital" |

Contoh isi ketiga template berikut adalah **[Usulan]**. Teks final ditentukan Pemilik.

| Template | Contoh |
|---|---|
| Pesan untuk pengunjung | `Halo Admin Diamengundang, saya {nama} dari {kota}. Saya mengetahui Diamengundang dari {sumber}. Tanggal acara saya {tanggal_acara}. Saya tertarik dengan {paket}. Nomor WhatsApp saya {whatsapp}.` |
| Notifikasi ke admin | `[Diamengundang] Lead baru dari {halaman_asal}. Nama: {nama}. WA: {whatsapp}. Tanggal acara: {tanggal_acara}. Kota: {kota}. Tahu dari: {sumber}. Paket: {paket}.` |
| Tindak lanjut dari inbox | `Halo {nama}, saya dari tim Diamengundang. Terima kasih sudah menghubungi kami lewat situs. Saya ingin membantu kebutuhan acara Anda pada {tanggal_acara}.` |

Pada template pesan untuk pengunjung, kalimat yang memuat `{paket}` dihilangkan jika lead tidak memilih paket **[Usulan]**.

Pilihan awal "Tahu info Diamengundang dari mana" juga berupa **[Usulan]**: Instagram, TikTok, Google, YouTube, Rekomendasi teman atau keluarga, Iklan, dan Lainnya.

### 4.8 Keamanan dan Privasi

Seluruh aturan berikut adalah **[Usulan]**, kecuali yang disebut sebagai keputusan.

| Area | Aturan |
|---|---|
| Transport | HTTPS di seluruh halaman dengan HSTS |
| Form | Validasi di server, token CSRF, honeypot, dan pembatasan submit |
| Panel admin | Halaman `/admin` hanya untuk pengguna yang login. Pembatasan percobaan login. `APP_DEBUG` bernilai `false` di production |
| Kata sandi | Disimpan dalam bentuk hash dengan bcrypt atau argon2 |
| Rahasia | API key dan kredensial hanya ada di `.env` dan tidak masuk repositori |
| Unggahan media | Hanya gambar. Validasi tipe dan ukuran maksimal 5 MB. Nama file diacak |
| Akses data lead | Hanya akun admin. Tidak ada API publik untuk data lead |
| Berbagi data | Isi lead dikirim hanya ke WhatsApp admin dan ke Starsender sebagai penyedia pengiriman |
| Tracking | Nama dan nomor WhatsApp tidak dikirim ke GTM, GA4, atau Meta Pixel |
| Cadangan | Cadangan database dan media setiap hari, disimpan 30 hari |
| Penyimpanan alamat IP | Alamat IP tidak disimpan pada lead. Pembatasan submit memakai cache sementara |

Form tidak mempunyai checkbox persetujuan sesuai keputusan 10. Dampaknya terhadap kepatuhan dibahas pada risiko R10.

### 4.9 Performa, SEO, dan Tracking

Target mengikuti Success Criteria pada bagian 1.3. Cara mencapainya adalah **[Usulan]**.

| Area | Aturan |
|---|---|
| Gambar | Format WebP atau AVIF dengan atribut `width` dan `height`. Gambar di bawah lipatan layar dimuat malas |
| Font | Font dimuat lebih awal dengan `font-display: swap` |
| JavaScript | JavaScript kustom di luar `embed.js` maksimal 100 KB setelah gzip |
| Embed Instagram | Dimuat malas. Maksimal 6 embed per halaman |
| Cache | Halaman publik di-cache. Cache dibersihkan saat admin menyimpan perubahan |
| Struktur heading | Satu H1 per halaman dan heading berurutan |
| Meta | Judul dan deskripsi per halaman dikelola dari CMS. Terdapat canonical dan Open Graph |
| SEO teknis | `sitemap.xml`, `robots.txt`, dan `lang="id"` |
| Data terstruktur | Schema Organization dan FAQPage |
| URL lama | `/` dan `/bukutamu` dipertahankan. URL lama lain yang terindeks dialihkan dengan 301 |

### 4.10 Deployment

Seluruh aturan berikut adalah **[Usulan]**.

| Area | Aturan |
|---|---|
| Server | VPS dengan minimal 2 vCPU dan 2 GB RAM, sistem operasi Ubuntu LTS |
| Perangkat lunak | Nginx, PHP versi yang disyaratkan Laravel, MySQL 8, Composer, dan Supervisor |
| Antrean | Worker `queue:work` dijalankan oleh Supervisor |
| Scheduler | Cron menjalankan `schedule:run` setiap menit |
| SSL | Sertifikat Let's Encrypt dengan pembaruan otomatis |
| Akses | SSH memakai kunci. Firewall hanya membuka port 22, 80, dan 443 |
| Langkah rilis | Ambil kode terbaru, `composer install --no-dev`, `php artisan migrate --force`, bangun aset, bersihkan cache, lalu restart worker |
| Cadangan | Database dan media setiap hari, disimpan 30 hari |
| Penggantian situs lama | Dijadwalkan setelah seluruh butir pada 5.4 selesai |

### 4.11 Rencana Pengujian

Seluruh rencana berikut adalah **[Usulan]**. Situs dinyatakan siap rilis jika semua skenario lulus.

| ID | Skenario | Yang diperiksa |
|---|---|---|
| T1 | Flow A di ponsel dan desktop | Lead tersimpan, notifikasi terkirim, WhatsApp terbuka dengan pesan yang benar |
| T2 | Flow C untuk setiap paket | Nama paket tersimpan dan muncul di inbox serta di kedua pesan WhatsApp |
| T3 | Flow C tanpa memilih paket | Lead tersimpan dengan paket kosong dan template pesan tetap rapi |
| T4 | Flow B | Setiap URL demo, URL checkout, Coba Gratis, dan login membuka halaman yang benar |
| T5 | Validasi form | Setiap field kosong dan setiap isian salah menampilkan pesan error yang sesuai. Isian tidak hilang |
| T6 | Spam | Honeypot menolak submit tanpa menyimpan lead. Submit keenam dalam 10 menit dari satu IP ditolak |
| T7 | Kegagalan Starsender dengan API key sengaja salah | Lead tetap tersimpan, ditandai "Notifikasi gagal", dan tombol "Kirim ulang" bekerja |
| T8 | Login admin | Kata sandi salah ditolak. Percobaan keenak dalam satu menit diblokir |
| T9 | Inbox | Semua filter, kombinasi filter, pencarian nama, dan pencarian nomor |
| T10 | Katalog tema | Tema baru, harga diskon, tema nonaktif, dan URL checkout yang salah ditolak |
| T11 | Testimoni artis | URL postingan valid diterima. URL akun private atau postingan yang dihapus ditolak |
| T12 | Tautan WhatsApp langsung | HTML kedua halaman tidak memuat tautan `wa.me`, `api.whatsapp.com`, atau `wa.link` sebelum form dikirim |
| T13 | Performa | Lighthouse mobile minimal 90 pada kedua halaman |
| T14 | Peramban | Chrome, Edge, Safari, dan Firefox, termasuk peramban dalam aplikasi Instagram dan TikTok |
| T15 | Lebar layar | 360 px, 768 px, 1024 px, dan 1280 px tanpa menggulir ke samping |
| T16 | Migrasi | Semua URL lama yang terindeks membuka halaman yang benar |

Pengujian T1 sampai T16 dilakukan oleh pengembang. Setelah itu Pemilik melakukan UAT dengan memakai akun, nomor WhatsApp, dan data aslinya sendiri.

---

## 5. Risks & Roadmap

### 5.1 MVP

MVP adalah rilis pertama. Target waktunya 3 bulan atau lebih sejak pengembangan dimulai.

| Area | Termasuk di MVP |
|---|---|
| Halaman publik | Halaman utama dengan seluruh section pada tabel 2.6.2. Halaman `/bukutamu` dengan seluruh section pada tabel 2.6.3 |
| Form lead | 5 field wajib, penyimpanan lead, pengalihan ke WhatsApp admin, perekaman paket dan halaman asal, serta perlindungan spam |
| Notifikasi | WhatsApp otomatis ke admin lewat Starsender |
| CMS admin | Satu akun. Inbox lead, katalog tema dan kategori, paket buku tamu, testimoni video artis, testimoni teks, konten halaman, dan pengaturan |
| Tracking | GTM, GA4, Meta Pixel, dan event pada FR-25 |
| Platform | Laravel di VPS, SEO teknis, dan cadangan harian |

Urutan pengerjaan berikut adalah **[Usulan]**.

| Fase | Hasil | Perkiraan waktu |
|---|---|---|
| 1. Desain | Mockup kedua halaman untuk ponsel dan desktop, sudah disetujui Pemilik | 2 sampai 3 minggu |
| 2. Pengembangan | Halaman publik, form lead, dan seluruh modul CMS | 6 sampai 8 minggu |
| 3. Integrasi dan pengujian | Starsender, embed Instagram, tracking, dan pengujian T1 sampai T16 | 2 sampai 3 minggu |
| 4. Migrasi dan rilis | Pemindahan konten, UAT Pemilik, dan penggantian situs lama | 1 minggu |

### 5.2 Roadmap

Butir di luar MVP semuanya berupa **[Usulan]** dan belum diputuskan.

| Versi | Isi |
|---|---|
| v1.1 | Export lead. CAPTCHA atau Turnstile bila spam meningkat. Autentikasi dua faktor untuk admin. Notifikasi email sebagai cadangan. Halaman kebijakan privasi. Ringkasan jumlah lead per sumber dan per paket |
| v2.0 | Lebih dari satu admin dengan peran staf. Dasbor analitik lead per bulan |

### 5.3 Risiko

| ID | Risiko | Dampak | Kemungkinan | Mitigasi |
|---|---|---|---|---|
| R1 | Starsender gagal mengirim karena perangkat WhatsApp terputus atau kuota habis | Admin tidak langsung tahu ada lead baru | Sedang | Lead disimpan lebih dulu. Antrean dengan percobaan ulang. Penanda "Notifikasi gagal" dengan tombol kirim ulang |
| R2 | Pengunjung tidak menekan tombol kirim di WhatsApp | Tidak ada percakapan masuk dari pengunjung | Sedang | Lead tetap tersimpan dan admin tetap menerima notifikasi. Tombol "Buka WhatsApp" selalu tampil |
| R3 | Peramban memblokir pembukaan tab WhatsApp | Pengunjung tidak sampai ke WhatsApp | Sedang | Tombol "Buka WhatsApp" manual pada halaman konfirmasi |
| R4 | Postingan Instagram dihapus atau akun artis diubah menjadi private | Testimoni hilang dari halaman | Sedang | Validasi oEmbed saat menyimpan. Pemeriksaan berkala dan penanda tidak valid di CMS. Meminta izin artis |
| R5 | Skrip `embed.js` membebani kecepatan halaman | Skor Lighthouse dan LCP turun | Tinggi | Embed dimuat malas. Maksimal 6 embed per halaman |
| R6 | Ketentuan oEmbed berubah, misalnya token wajib atau batas permintaan | Embed gagal dimuat | Sedang | Cache embed. Verifikasi kebutuhan token sebelum pengembangan |
| R7 | Form disalahgunakan | Notifikasi palsu dan kuota Starsender terpakai | Sedang | Honeypot dan pembatasan submit. CAPTCHA pada v1.1 bila perlu |
| R8 | URL checkout per tema salah ketik atau sudah berubah | Tombol Add to Cart mati | Sedang | Validasi format URL di CMS. Pemeriksaan seluruh tautan tema sebelum rilis |
| R9 | Penggantian situs lama menurunkan peringkat pencarian | Trafik organik turun | Sedang | Mempertahankan `/` dan `/bukutamu`. Alihkan 301 untuk URL lama. Pantau Google Search Console |
| R10 | Data pribadi dikumpulkan tanpa centang persetujuan | Risiko kepatuhan terhadap UU Pelindungan Data Pribadi | Sedang | Sesuai keputusan 10 form tidak memakai checkbox. Usulan: kebijakan privasi pada v1.1 dan data pribadi tidak dikirim ke tracker |
| R11 | Konten dan aset belum siap saat rilis | Rilis tertunda | Tinggi | Daftar pada 5.4 dikerjakan sejak minggu pertama |
| R12 | Hanya ada satu admin | Tidak ada cadangan akses | Rendah | Kata sandi disimpan di pengelola kata sandi. Prosedur reset lewat server didokumentasikan |
| R13 | Dua jenis penawaran membingungkan pengunjung | Pengunjung salah memilih jalur | Sedang | Pemisahan halaman. Penjelasan perbedaan pada section unggulan. Event tracking memantau kedua jalur |
| R14 | Ruang lingkup bertambah selama pengembangan | Rilis mundur dari 3 bulan | Sedang | Ruang lingkup MVP dikunci. Fitur baru masuk v1.1 |

### 5.4 Daftar TBD dan Input dari Pemilik

| # | Yang dibutuhkan | Dipakai untuk | Dibutuhkan sebelum |
|---|---|---|---|
| 1 | Kode hex warna brand dan file logo resolusi tinggi | Desain | Fase desain dimulai |
| 2 | Daftar artis: nama, URL postingan Instagram, dan keterangan. Akun harus publik dengan embed aktif | Testimoni video artis | Pengembangan section testimoni |
| 3 | Gambar hero serta foto alat, crew, usher, dan suasana acara. Halaman lama belum memiliki gambar ini | Halaman utama dan `/bukutamu` | Desain diselesaikan |
| 4 | URL demo dan URL checkout untuk setiap tema. Situs lama terbaca memiliki sekitar 32 tema dalam 6 kategori | Katalog tema | Migrasi data |
| 5 | URL Coba Gratis, Affiliate, dan Tutorial | Pengaturan tautan | Migrasi data |
| 6 | Konfirmasi paket dan harga Buku Tamu Digital. Halaman lama terbaca memiliki 5 paket | CMS paket | Migrasi data |
| 7 | Akun Starsender: API key perangkat dan perangkat WhatsApp yang terhubung | Notifikasi admin | Integrasi |
| 8 | Nomor WhatsApp admin tujuan form | Pengaturan | Pengujian T1 |
| 9 | ID GTM container berisi GA4 dan Meta Pixel | Tracking | Rilis |
| 10 | VPS, domain, dan akses DNS | Deployment | Fase rilis |
| 11 | Email untuk akun admin | Login admin | UAT |
| 12 | Teks final ketiga template pesan WhatsApp dan daftar awal sumber info. Dapat memakai usulan pada bagian 4.7 | Pengaturan | UAT |
| 13 | Daftar URL lama yang terindeks di Google Search Console | Migrasi SEO | Penggantian situs lama |
| 14 | Kebutuhan token pada Instagram oEmbed | Embed testimoni | Integrasi |
| 15 | Batas kuota dan rate limit pada akun Starsender | Notifikasi admin | Integrasi |
| 16 | Asumsi yang perlu dikonfirmasi: domain tetap `diamengundang.id` dan situs baru menggantikan situs lama | Deployment | Fase desain dimulai |

---

## Lampiran A. Data Awal dari Situs yang Berjalan

Data berikut adalah hasil pembacaan pada 11–12 Desember 2026. Data ini dipakai sebagai isi awal CMS dan wajib dikonfirmasi Pemilik sebelum dimigrasikan.

### A.1 Katalog Tema pada Halaman Utama

| Kategori | Jumlah tema | Harga tampil | Harga dicoret |
|---|---|---|---|
| Aesthetic | 6 | Rp 99.000 | Rp 198.000 |
| Art | 5 | Rp 149.000 | Rp 298.000 |
| Luxury Art | 1 | Rp 149.000 | Rp 298.000 |
| Vintage 01 sampai 04 | 4 | Rp 125.000 | Rp 250.000 |
| Vintage 05 | 1 | Rp 149.000 | Rp 298.000 |
| Premium | 7 | Rp 125.000 | Rp 250.000 |
| Motion Art | 8 | Rp 249.000 | Rp 498.000 |

Totalnya 32 tema. Selain itu terdapat satu kartu "Exclusive" yang pada situs lama membuka WhatsApp dengan pesan permintaan demo.

### A.2 Paket Buku Tamu Digital pada Halaman `/bukutamu/`

| Kelompok | Paket | Harga dicoret | Harga tampil |
|---|---|---|---|
| Paket Sistem & Support | Basic | Rp 1.598.000 | Rp 799.000 |
| Paket Sistem & Support | Standard, berbadge POPULAR | Rp 3.598.000 | Rp 1.799.000 |
| Paket Sistem & Support | Premium | Rp 4.998.000 | Rp 2.499.000 |
| Paket Lengkap + Usher | Standard + Usher | Rp 6.598.000 | Rp 3.299.000 |
| Paket Lengkap + Usher | Premium + Usher | Rp 9.180.000 | Rp 4.590.000 |

Daftar fitur tiap paket disalin dari halaman lama saat migrasi data. Beberapa fitur yang terbaca antara lain Dashboard Buku Tamu, QR Code Check-in, kuota WA Blast, Device Scanner, Laptop, Monitor Layar Sapa, Man Support, transport Jabodetabek, serta usher dengan wardrobe dan makeup.

### A.3 Konten Halaman Utama

- **Fitur:** Unlimited Nama Tamu, Countdown Timer, QR Check-In, RSVP dengan notifikasi WhatsApp, Fitur Ucapan, dan Smart Sender.
- **Langkah order:** (1) Pilih Paket Tema, (2) klik "Add to Cart", (3) Pembayaran, lalu login dan isi data undangan.
- **FAQ:** masa aktif 1 tahun dan dapat diperpanjang lewat add-on. Setup mandiri sekitar 5 menit. Tema katalog tidak dapat dikustomisasi. Revisi tanpa batas lewat dashboard. Jumlah tamu tanpa batas. Berbagi undangan lewat tombol Share di dashboard.
- **Testimoni teks:** Mega Diana, Elis tia, Budi Santoso, Tiara Mokodompit, Dian Pertiwi, dan Fajar Ramadhan.
- **Layanan di footer:** Web Design & Development, serta undangan untuk Wedding, Engagement, Event, Birthday, Khitan, dan Aqiqah.
- **Badge:** "20k+ Mempelai". Perusahaan berdiri tahun 2019.

### A.4 Konten Halaman `/bukutamu/`

- **Testimoni teks:** Rani (20 November 2025), Dimas (29 Juni 2025), dan Nadya (11 November 2025).
- **Ejaan brand:** header menulis "BukuTamuDigital", sedangkan hak cipta menulis "BukTamDigital".

### A.5 Tautan dan Kontak

| Item | Nilai |
|---|---|
| Login Dashboard | `app.diamengundang.id/auth/login/` |
| Checkout | `app.diamengundang.id/checkout/affiliate` |
| Login Buku Tamu Digital | `bukutamuku.id` |
| Instagram | `instagram.com/diamengundang/` |
| TikTok | `tiktok.com/@diamengundang` |
| Tautan WhatsApp lama pada halaman buku tamu | `wa.link/xaar6h` |
| Telepon | +62 85924540663 |
| Email | diamengundang@gmail.com |
| Alamat | Jl. Kediri No.2, RT.005/RW.016, Uwung Jaya, Kec. Cibodas, Kota Tangerang, Banten 15138, Indonesia |

## Lampiran B. Sumber Verifikasi Teknis

| Sumber | URL | Dibaca |
|---|---|---|
| Starsender, halaman Kirim Pesan | `https://docs.starsender.online/docs/message-api/kirim-pesan` | 11 Desember 2026 |
| Starsender, halaman API Documentation | `https://docs.starsender.online/docs/home` | 11 Desember 2026 |
| Meta, Instagram oEmbed | `https://developers.facebook.com/documentation/instagram-platform/oembed` | 11 Desember 2026 |
| Halaman utama lama | `https://diamengundang.id/` | 11 Desember 2026 |
| Halaman Buku Tamu Digital lama | `https://diamengundang.id/bukutamu/` | 12 Desember 2026 |
