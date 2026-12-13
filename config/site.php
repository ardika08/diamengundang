<?php

/**
 * Diamengundang — Site configuration (links, contact, settings).
 *
 * Central homepage of static content that will later be replaced by
 * database/CMS values (see PRD settings table, FR-24).
 *
 * NOTE: values marked TODO are placeholders pending owner input (PRD 5.4).
 */

return [

    'brand' => [
        'name' => 'Diamengundang',
        'tagline' => 'Undangan Website & Buku Tamu Digital',
        'founded_year' => 2019,
        'badge' => '20k+ Mempelai',
    ],

    'contact' => [
        // Displayed as plain text in footer — must NEVER become tel:/mailto: links
        // (PRD FR-09). TODO: confirm with owner.
        'phone' => '+62 85924540663',
        'email' => 'diamengundang@gmail.com',
        'address' => 'Jl. Kediri No.2, RT.005/RW.016, Uwung Jaya, Kec. Cibodas, Kota Tangerang, Banten 15138, Indonesia',
    ],

    'links' => [
        // Self-service links (FR-05, FR-24). Values come from PRD Lampiran A.5.
        // Some are still TODO pending owner confirmation.
        'login_dashboard' => 'https://app.diamengundang.id/auth/login/',
        'login_buku_tamu' => 'https://bukutamuku.id',
        'trial' => null, // TODO (PRD 5.4 #5) — Coba Gratis URL
        'affiliate' => null, // TODO (PRD 5.4 #5)
        'tutorial' => null, // TODO (PRD 5.4 #5)
        'instagram' => 'https://www.instagram.com/diamengundang/',
        'tiktok' => 'https://www.tiktok.com/@diamengundang',
    ],

    'services' => [
        'jadwal' => [
            'Web Design & Development',
            'Undangan Wedding',
            'Undangan Engagement',
            'Undangan Event',
            'Undangan Birthday',
            'Undangan Khitan',
            'Undangan Aqiqah',
        ],
    ],

    // Lead form source options (FR-10). TODO: moved to CMS later.
    'lead_sources' => [
        'Instagram',
        'TikTok',
        'Google',
        'YouTube',
        'Rekomendasi teman atau keluarga',
        'Iklan',
        'Lainnya',
    ],

];
