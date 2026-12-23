<?php

namespace App\Support;

/**
 * First values of single documents = what the site shows today (web/src/data/footer.ts, TemaPage.tsx, BukutamuHero.tsx,
 * document titles in web/src/App.tsx). Real facts only; meta descriptions start empty (none exist yet).
 */
class Defaults
{
    public static function footer(): array
    {
        return [
            'tagline' => 'Undangan website dan bukutamu digital untuk hari istimewamu.',
            'whatsapp' => '085924540663',
            'email' => 'diamengundang@gmail.com',
            'address' => 'Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia',
            'mapsUrl' => 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8',
            'instagramUrl' => 'https://www.instagram.com/diamengundang/',
            'tiktokUrl' => 'https://www.tiktok.com/@diamengundang',
            'groups' => [
                ['id' => 'produk', 'title' => 'Produk', 'links' => [['label' => 'Undangan Digital', 'url' => '/tema'], ['label' => 'Bukutamu Digital', 'url' => '/bukutamu']]],
                ['id' => 'jelajahi', 'title' => 'Jelajahi', 'links' => [['label' => 'Testimoni', 'url' => '/#testimoni'], ['label' => 'Katalog', 'url' => '/#katalog'], ['label' => 'FAQ', 'url' => '/#faq'], ['label' => 'Konsultasi', 'url' => '/#form-lead']]],
                ['id' => 'legal', 'title' => 'Legal', 'links' => [['label' => 'Kebijakan Privasi', 'url' => '/privacy-policy'], ['label' => 'Syarat & Ketentuan', 'url' => '/terms-and-conditions']]],
            ],
            'copyright' => 'Copyright ©{year} All rights reserved | Diamengundang',
        ];
    }

    /** @return array<string, array<string, string>> */
    public static function pages(): array
    {
        return [
            'tema' => [
                'hero_title' => 'Undangan Digital', 'hero_title_line2' => '', 'hero_highlight' => '',
                // The site's local-preview line also says the catalog is still sample data; production has real data only.
                'hero_subtitle' => 'Pilih tema undangan digital yang paling cocok dengan gaya acaramu.',
                'seo_title' => 'Tema undangan | Diamengundang', 'seo_description' => '',
            ],
            'bukutamu' => [
                'hero_title' => 'Bukutamu digital,', 'hero_title_line2' => 'tamu datang tanpa antre', 'hero_highlight' => 'tanpa antre',
                'hero_subtitle' => 'Catat kehadiran lewat QR atau selfie, pantau tamu yang hadir, dan atur meja dalam satu tempat.',
                'seo_title' => 'Bukutamu digital | Diamengundang', 'seo_description' => '',
            ],
        ];
    }
}
