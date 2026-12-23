<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteDocument;
use App\Support\Defaults;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

/** Footer (single document). Logo lives in Pengaturan. */
class FooterController extends Controller
{
    public static function document(): SiteDocument
    {
        return SiteDocument::fetch('footer', Defaults::footer());
    }

    public static function present(SiteDocument $doc): array
    {
        return $doc->data + ['updatedAt' => $doc->updated_at->toJSON()];
    }

    public function show(): JsonResponse
    {
        return response()->json(self::present(self::document()));
    }

    public function update(Request $request): JsonResponse
    {
        $http = 'url:http,https';
        $link = 'regex:~^(/(?!/)\S*|https?://\S+|mailto:\S+@\S+)$~';
        $v = Validator::make($request->all(), [
            'tagline' => ['required', 'string', 'max:120'],
            'whatsapp' => ['required', 'string', 'regex:/^08\d{8,12}$/'],
            'email' => ['required', 'email'],
            'address' => ['required', 'string', 'max:200'],
            'maps_url' => ['nullable', 'string', 'max:300', $http],
            'instagram_url' => ['nullable', 'string', 'max:300', $http],
            'tiktok_url' => ['nullable', 'string', 'max:300', $http],
            'groups' => ['present', 'array', 'max:4'],
            'groups.*.id' => ['nullable', 'string', 'max:40'],
            'groups.*.title' => ['required', 'string', 'max:30'],
            'groups.*.links' => ['present', 'array', 'max:8'],
            'groups.*.links.*.label' => ['required', 'string', 'max:40'],
            'groups.*.links.*.url' => ['required', 'string', 'max:300', $link],
            'copyright' => ['required', 'string', 'max:120', 'regex:/\{year\}/'],
        ], [
            'tagline.required' => 'Tagline wajib diisi.',
            'whatsapp.regex' => 'Nomor diawali 08, 10–14 digit.',
            'email.email' => 'Format email tidak valid.',
            'address.required' => 'Alamat wajib diisi.',
            '*.url' => 'Harus diawali http:// atau https://.',
            'groups.*.title.required' => 'Judul grup wajib diisi.',
            'groups.*.links.*.label.required' => 'Teks wajib diisi.',
            'groups.*.links.*.url.regex' => 'Pakai /halaman, /#bagian, atau https://…',
            'groups.*.links.*.url.required' => 'Pakai /halaman, /#bagian, atau https://…',
            'copyright.regex' => 'Harus memuat {year} agar tahun terisi otomatis.',
        ]);
        if ($v->fails()) {
            // Same keys as the admin form: g0 (group title), g0l1label / g0l1url (links), camelCase otherwise.
            $errors = [];
            foreach ($v->errors()->messages() as $key => $msgs) {
                $k = preg_replace_callback('/^groups\.(\d+)\.(?:title|links\.(\d+)\.(label|url))$/', fn ($m) => 'g'.$m[1].(isset($m[2]) ? 'l'.$m[2].$m[3] : ''), $key);
                $errors[Str::camel($k)] = $msgs;
            }

            return response()->json(['message' => 'Periksa isian yang ditandai.', 'errors' => $errors], 422);
        }
        $d = $v->validated();

        $doc = self::document();
        $doc->data = [
            'tagline' => trim($d['tagline']),
            'whatsapp' => $d['whatsapp'],
            'email' => trim($d['email']),
            'address' => trim($d['address']),
            'mapsUrl' => trim($d['maps_url'] ?? ''),
            'instagramUrl' => trim($d['instagram_url'] ?? ''),
            'tiktokUrl' => trim($d['tiktok_url'] ?? ''),
            'groups' => array_values(array_map(fn (array $g, int $i) => [
                'id' => ($g['id'] ?? '') !== '' ? $g['id'] : 'grup-'.($i + 1),
                'title' => trim($g['title']),
                'links' => array_values(array_map(fn (array $l) => ['label' => trim($l['label']), 'url' => trim($l['url'])], $g['links'] ?? [])),
            ], $d['groups'], array_keys($d['groups']))),
            'copyright' => trim($d['copyright']),
        ];
        $doc->touch();
        $doc->save();

        return response()->json(self::present($doc));
    }
}
