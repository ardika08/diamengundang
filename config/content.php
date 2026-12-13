<?php

/**
 * Diamengundang — Static content data.
 *
 * Source: PRD Lampiran A (data awal dari situs yang berjalan).
 * This is temporary data mirroring the DB tables in PRD 4.4. It will be
 * replaced by database/CMS content later. Keep the array shape close to the
 * proposed table columns.
 *
 * TODO items (PRD 5.4) are marked explicitly.
 */

return [

    /*
    |--------------------------------------------------------------------------
    | Homepage hero (PRD 2.6.2 #2)
    |--------------------------------------------------------------------------
    */
    'hero' => [
        'eyebrow' => 'Hai, Calon Manten!',
        'title' => 'Buat Undanganmu Sendiri',
        'tagline' => '#Saatnya Teknologi Mempermudah Pernikahanmu',
        'subtitle' => 'Undangan Website & Buku Tamu Digital',
        'badge' => '20k+ Mempelai',
    ],

    /*
    |--------------------------------------------------------------------------
    | Artist video testimonials (PRD table `artist_testimonials`)
    |--------------------------------------------------------------------------
    | url_instagram not available yet (PRD 5.4 #2). While empty, placeholder
    | cards are shown and the Instagram embed lazy-loader stays dormant.
    */
    'artist_testimonials' => [
        ['nama_artis' => 'Artis 01', 'url_instagram' => null, 'keterangan' => 'TODO: URL Instagram artis (PRD 5.4 #2)'],
        ['nama_artis' => 'Artis 02', 'url_instagram' => null, 'keterangan' => 'TODO: URL Instagram artis (PRD 5.4 #2)'],
        ['nama_artis' => 'Artis 03', 'url_instagram' => null, 'keterangan' => 'TODO: URL Instagram artis (PRD 5.4 #2)'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Featured Digital Guest Book (PRD 2.6.2 #4)
    |--------------------------------------------------------------------------
    */
    'guestbook_feature' => [
        'title' => 'Buku Tamu Digital',
        'subtitle' => 'Layanan utama Diamengundang untuk tamu undangan.',
        'summary' => 'Check-in tamu dengan QR Code dan dashboard data tamu secara real-time. Praktis, rapi, dan berkesan untuk acara Anda.',
        'highlights' => [
            'Check-in tamu lewat QR Code tanpa antre panjang',
            'Dashboard real-time: siapa hadir, siapa sudah check-in',
            'Eksklusif dan classy, cocok untuk undangan premium',
        ],
        // TODO (PRD 5.4 #3): screenshot produk belum tersedia.
        'image_note' => 'Screenshot produk — menunggu aset',
    ],

    /*
    |--------------------------------------------------------------------------
    | Couple testimonials — homepage (PRD table `text_testimonials`, jenis=pasangan)
    |--------------------------------------------------------------------------
    | Names from PRD A.3. Quotes NOT present in PRD — do NOT invent them.
    */
    'couple_testimonials' => [
        ['nama' => 'Mega Diana', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Elis tia', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Budi Santoso', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Tiara Mokodompit', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Dian Pertiwi', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Fajar Ramadhan', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Theme catalog (PRD A.1, table `themes` + `theme_categories`)
    |--------------------------------------------------------------------------
    | Category → number of themes, price shown, price struck.
    | Theme names not present in PRD; generic names are used.
    | TODO (PRD 5.4 #4): preview URL, URL demo, URL checkout per theme.
    */
    'theme_categories' => [
        [
            'nama' => 'Aesthetic',
            'slug' => 'aesthetic',
            'jumlah' => 6,
            'harga' => 99000,
            'harga_normal' => 198000,
        ],
        [
            'nama' => 'Art',
            'slug' => 'art',
            'jumlah' => 5,
            'harga' => 149000,
            'harga_normal' => 298000,
        ],
        [
            'nama' => 'Luxury Art',
            'slug' => 'luxury-art',
            'jumlah' => 1,
            'harga' => 149000,
            'harga_normal' => 298000,
        ],
        [
            'nama' => 'Vintage 01 - 04',
            'slug' => 'vintage',
            'jumlah' => 4,
            'harga' => 125000,
            'harga_normal' => 250000,
        ],
        [
            'nama' => 'Vintage 05',
            'slug' => 'vintage-05',
            'jumlah' => 1,
            'harga' => 149000,
            'harga_normal' => 298000,
        ],
        [
            'nama' => 'Premium',
            'slug' => 'premium',
            'jumlah' => 7,
            'harga' => 125000,
            'harga_normal' => 250000,
        ],
        [
            'nama' => 'Motion Art',
            'slug' => 'motion-art',
            'jumlah' => 8,
            'harga' => 249000,
            'harga_normal' => 498000,
        ],
    ],

    /* URL bases for demo/checkout — TODO (PRD 5.4 #4) */
    'theme_todo' => [
        'url_demo' => null, // TODO: URL demo per tema
        'url_checkout' => null, // TODO: URL checkout per tema (app.diamengundang.id/...)
    ],

    /*
    |--------------------------------------------------------------------------
    | Guest Book packages (PRD A.2, table `packages`)
    |--------------------------------------------------------------------------
    */
    'packages' => [
        [
            'kelompok' => 'Paket Sistem & Support',
            'nama' => 'Basic',
            'slug' => 'basic',
            'harga_normal' => 1598000,
            'harga' => 799000,
            'badge' => null,
            'fitur_draft' => true,
            'fitur' => [
                'Dashboard Buku Tamu',
                'QR Code Check-in',
                'Kuota WA Blast',
                'Device Scanner',
            ],
        ],
        [
            'kelompok' => 'Paket Sistem & Support',
            'nama' => 'Standard',
            'slug' => 'standard',
            'harga_normal' => 3598000,
            'harga' => 1799000,
            'badge' => 'POPULAR',
            'fitur_draft' => true,
            'fitur' => [
                'Dashboard Buku Tamu',
                'QR Code Check-in',
                'Kuota WA Blast',
                'Device Scanner',
                'Laptop',
                'Man Support',
            ],
        ],
        [
            'kelompok' => 'Paket Sistem & Support',
            'nama' => 'Premium',
            'slug' => 'premium',
            'harga_normal' => 4998000,
            'harga' => 2499000,
            'badge' => null,
            'fitur_draft' => true,
            'fitur' => [
                'Dashboard Buku Tamu',
                'QR Code Check-in',
                'Kuota WA Blast',
                'Device Scanner',
                'Laptop',
                'Monitor Layar Sapa',
                'Man Support',
                'Transport Jabodetabek',
            ],
        ],
        [
            'kelompok' => 'Paket Lengkap + Usher',
            'nama' => 'Standard + Usher',
            'slug' => 'standard-usher',
            'harga_normal' => 6598000,
            'harga' => 3299000,
            'badge' => null,
            'fitur_draft' => true,
            'fitur' => [
                'Semua isi paket Standard',
                'Usher dengan wardrobe dan makeup',
            ],
        ],
        [
            'kelompok' => 'Paket Lengkap + Usher',
            'nama' => 'Premium + Usher',
            'slug' => 'premium-usher',
            'harga_normal' => 9180000,
            'harga' => 4590000,
            'badge' => null,
            'fitur_draft' => true,
            'fitur' => [
                'Semua isi paket Premium',
                'Usher dengan wardrobe dan makeup',
            ],
        ],
    ],
    // Feature lists per package are copied from the old page during content
    // migration. Each package has 'fitur_draft' => true and the UI renders a
    // clear badge until the owner confirms the real feature list.
    'packages_todo_note' => 'Daftar fitur paket menunggu konfirmasi dari Pemilik (PRD 5.4 #6)',
    'packages_groups' => ['Paket Sistem & Support', 'Paket Lengkap + Usher'],

    /*
    |--------------------------------------------------------------------------
    | Guest Book page content (PRD 2.6.3)
    |--------------------------------------------------------------------------
    */
    'bukutamu' => [
        'hero' => [
            'badge' => 'Solusi Pernikahan Modern',
            'title' => 'Buku Tamu Digital, Bebas Drama.',
            'paragraph' => 'Tinggalkan buku tamu kertas yang mudah hilang dan merepotkan. Buku Tamu Digital Diamengundang menghadirkan check-in QR Code cepat, dashboard real-time, dan kesan eksklusif untuk acara Anda.',
        ],
        'problems' => [
            'Buku tamu kertas mudah terlewat atau rusak',
            'Antre panjang di pintu masuk saat tamu berdatangan',
            'Sulit mereka ulang daftar hadir setelah acara',
            'Data tamu tidak terpusat dan rawan hilang',
        ],
        'solutions' => [
            'Check-in QR Code: tamu cukup pindai sekali',
            'Dashboard real-time memantau kehadiran secara langsung',
            'Rekap data tamu otomatis dan rapi setelah acara',
            'Semua data terpusat dalam satu sistem eksklusif',
        ],
        'benefits' => [
            [
                'judul' => 'Check-in QR Code',
                'deskripsi' => 'Tamu melakukan check-in cepat dengan memindai QR Code. Tidak ada lagi antre panjang dan pendataan manual.',
            ],
            [
                'judul' => 'Dashboard Real-time',
                'deskripsi' => 'Pantau kehadiran tamu secara langsung dari dashboard — siapa hadir dan siapa sudah check-in tampak dalam hitungan detik.',
            ],
            [
                'judul' => 'Eksklusif & Classy',
                'deskripsi' => 'Memberikan pengalaman premium yang berkesan bagi tamu dan memperkuat kesan elegan acara Anda.',
            ],
        ],
        'closing' => [
            'title' => 'Siap Wujudkan Buku Tamu Digital untuk Acara Anda?',
            'paragraph' => 'Konsultasikan kebutuhan acara Anda bersama tim Diamengundang melalui form di bawah.',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Guest Book testimonials (jenis=bukutamu)
    |--------------------------------------------------------------------------
    | Names/dates from PRD A.4. Quotes NOT present in PRD — do NOT invent.
    */
    'guestbook_testimonials' => [
        ['nama' => 'Rani', 'tanggal' => '20 November 2025', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Dimas', 'tanggal' => '29 Juni 2025', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
        ['nama' => 'Nadya', 'tanggal' => '11 November 2025', 'kutipan' => '[Kutipan testimoni dari situs lama — akan dimigrasikan]'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Homepage features (PRD A.3, table `features`)
    |--------------------------------------------------------------------------
    */
    'features' => [
        ['judul' => 'Unlimited Nama Tamu', 'deskripsi' => 'Tampung nama tamu tanpa batas pada undangan website Anda.'],
        ['judul' => 'Countdown Timer', 'deskripsi' => 'Hitung mundur menuju hari H yang tampil langsung di undangan.'],
        ['judul' => 'QR Check-In', 'deskripsi' => 'Tamu check-in cepat dengan memindai QR Code saat acara.'],
        ['judul' => 'RSVP dengan notifikasi WhatsApp', 'deskripsi' => 'Konfirmasi kehadiran tamu langsung sampai ke nomor Anda.'],
        ['judul' => 'Fitur Ucapan', 'deskripsi' => 'Tamu bisa mengirim ucapan dan doa lewat halaman undangan.'],
        ['judul' => 'Smart Sender', 'deskripsi' => 'Bantu kirimkan undangan kepada daftar tamu secara praktis.'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Order steps (PRD A.3, table `order_steps`)
    |--------------------------------------------------------------------------
    */
    'order_steps' => [
        ['judul' => 'Pilih Paket Tema', 'deskripsi' => 'Pilih tema undangan yang paling cocok dari katalog.'],
        ['judul' => 'Klik "Add to Cart"', 'deskripsi' => 'Tambahkan tema pilihan ke keranjang dan lanjut ke pembayaran.'],
        ['judul' => 'Pembayaran & Isi Data', 'deskripsi' => 'Selesaikan pembayaran, lalu login dan isi data undangan Anda.'],
    ],

    /*
    |--------------------------------------------------------------------------
    | FAQ (PRD A.3, table `faqs`)
    |--------------------------------------------------------------------------
    */
    'faqs' => [
        ['pertanyaan' => 'Berapa lama masa aktif undangan website?', 'jawaban' => 'Masa aktif undangan 1 tahun dan dapat diperpanjang lewat add-on.'],
        ['pertanyaan' => 'Apakah setup undangan sulit?', 'jawaban' => 'Setup mandiri hanya sekitar 5 menit.'],
        ['pertanyaan' => 'Apakah tema di katalog bisa dikustomisasi?', 'jawaban' => 'Tema katalog tidak dapat dikustomisasi.'],
        ['pertanyaan' => 'Bagaimana cara revisi undangan?', 'jawaban' => 'Revisi tanpa batas dilakukan lewat dashboard.'],
        ['pertanyaan' => 'Apakah jumlah tamu dibatasi?', 'jawaban' => 'Jumlah tamu tanpa batas.'],
        ['pertanyaan' => 'Bagaimana cara membagikan undangan ke tamu?', 'jawaban' => 'Undangan dibagikan lewat tombol Share di dashboard.'],
    ],

];
