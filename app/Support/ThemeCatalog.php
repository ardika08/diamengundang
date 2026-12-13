<?php

namespace App\Support;

/**
 * Theme catalog data builder.
 *
 * Builds the category → themes array for the homepage catalog (PRD A.1).
 * Theme preview/demo/checkout URLs are not available yet (TODO, PRD 5.4 #4)
 * so each generated theme carries null URLs and a "Nama sementara" placeholder
 * badge. This runs server-side: the catalog renders via Blade (SSR), and
 * Alpine only toggles the active tab.
 */
class ThemeCatalog
{
    /**
     * Build the catalog from config('content.theme_categories').
     *
     * @return array<int, array{
     *     id: string,
     *     label: string,
     *     count: int,
     *     themes: array<int, array{
     *         nama: string,
     *         harga: int,
     *         harga_normal: int,
     *         has_discount: bool,
     *         harga_display: string,
     *         harga_normal_display: string,
     *         slug: string,
     *         kategori: string,
     *         gambar_preview: string|null,
     *         url_demo: string|null,
     *         url_checkout: string|null,
     *         label: string|null,
     *     }>,
     * }>
     */
    public static function build(array $categories): array
    {
        $tabs = [];

        foreach ($categories as $i => $cat) {
            $slug = $cat['slug'] ?? 'cat'.($i + 1);
            $jumlah = (int) ($cat['jumlah'] ?? 0);
            $items = [];

            for ($n = 1; $n <= $jumlah; $n++) {
                // Generic theme names (PRD A.1 — real names migrate later).
                $name = ($slug === 'vintage')
                    ? 'Vintage '.sprintf('0%d', $n)
                    : $cat['nama'].' '.sprintf('%02d', $n);

                $harga = (int) $cat['harga'];
                $hargaNormal = (int) $cat['harga_normal'];

                $items[] = [
                    'nama' => $name,
                    'harga' => $harga,
                    'harga_normal' => $hargaNormal,
                    'has_discount' => $hargaNormal > $harga,
                    'harga_display' => 'Rp '.number_format($harga, 0, ',', '.'),
                    'harga_normal_display' => 'Rp '.number_format($hargaNormal, 0, ',', '.'),
                    'slug' => $slug,
                    'kategori' => $cat['nama'],
                    // TODO (PRD 5.4 #4): preview/demo/checkout per theme.
                    'gambar_preview' => null,
                    'url_demo' => null,
                    'url_checkout' => null,
                    // Clear marker so visitors know names are provisional.
                    'label' => 'Nama sementara',
                ];
            }

            $tabs[] = [
                'id' => 'tab-'.$slug,
                'label' => $cat['nama'],
                'count' => $jumlah,
                'themes' => $items,
            ];
        }

        return $tabs;
    }
}
