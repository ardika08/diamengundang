<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageSetting;
use App\Support\Defaults;
use App\Support\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/** Halaman Produk (/tema, /bukutamu): hero copy + SEO + share image 1200 × 630 ≤ 1 MB. */
class PageController extends Controller
{
    public static function page(string $key): PageSetting
    {
        $defaults = Defaults::pages();
        if (! isset($defaults[$key])) {
            abort(response()->json(['message' => 'Halaman tidak ditemukan.'], 404));
        }

        return PageSetting::query()->find($key) ?? PageSetting::query()->create(['key' => $key] + $defaults[$key]);
    }

    public static function all(): array
    {
        return array_map(fn (string $key) => self::page($key), array_keys(Defaults::pages()));
    }

    public function index(): JsonResponse
    {
        return response()->json(array_map(fn (PageSetting $p) => $p->toAdmin(), self::all()));
    }

    public function show(string $key): JsonResponse
    {
        return response()->json(self::page($key)->toAdmin());
    }

    public function update(Request $request, string $key): JsonResponse
    {
        $page = self::page($key);
        $d = $request->validate([
            'hero_title' => ['required', 'string', 'max:24'],
            'hero_title_line2' => ['nullable', 'string', 'max:24'],
            'hero_highlight' => ['nullable', 'string', 'max:24'],
            'hero_subtitle' => ['required', 'string', 'max:200'],
            'seo_title' => ['required', 'string', 'max:60'],
            'seo_description' => ['nullable', 'string', 'max:160'],
            'og_image' => ['nullable', 'file', 'max:1024'],
            'remove_og_image' => ['nullable', 'boolean'],
        ], [
            'hero_title.required' => 'Judul wajib diisi.',
            'hero_title.max' => 'Maksimal 24 karakter per baris.',
            'hero_title_line2.max' => 'Maksimal 24 karakter per baris.',
            'hero_subtitle.required' => 'Subjudul wajib diisi.',
            'seo_title.required' => 'Judul SEO wajib diisi.',
            'og_image.max' => 'Ukuran gambar maksimal 1 MB.',
        ]);
        $fields = [
            'hero_title' => trim($d['hero_title']),
            'hero_title_line2' => trim($d['hero_title_line2'] ?? ''),
            'hero_highlight' => trim($d['hero_highlight'] ?? ''),
            'hero_subtitle' => trim($d['hero_subtitle']),
            'seo_title' => trim($d['seo_title']),
            'seo_description' => trim($d['seo_description'] ?? ''),
        ];
        if ($fields['hero_highlight'] !== '' && ! str_contains($fields['hero_title'].' '.$fields['hero_title_line2'], $fields['hero_highlight'])) {
            throw ValidationException::withMessages(['hero_highlight' => 'Harus sama persis dengan kata di judul.']);
        }
        $page->fill($fields);
        if ($request->hasFile('og_image')) {
            $old = $page->og_image_path;
            $page->og_image_path = Media::storeImage($request->file('og_image'), 'og_image', 'share', [1200, 630], 'Ukuran gambar share harus 1200 × 630 px (rasio 1,91:1).');
            Media::delete($old);
        } elseif ($request->boolean('remove_og_image')) {
            Media::delete($page->og_image_path);
            $page->og_image_path = null;
        }
        $page->touch();
        $page->save();

        return response()->json($page->toAdmin());
    }
}
