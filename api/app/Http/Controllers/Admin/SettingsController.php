<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Support\SvgSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** PRD §9.8 Pengaturan (non-secret). */
class SettingsController extends Controller
{
    public static function present(SiteSetting $s): array
    {
        return [
            'leadRecipientWhatsapp' => $s->lead_recipient_whatsapp,
            'siteWhatsapp' => $s->site_whatsapp,
            'ga4Id' => $s->ga4_id,
            'metaPixelId' => $s->meta_pixel_id,
            'logoUrl' => $s->logoUrl(),
            'updatedAt' => $s->updated_at->toJSON(),
        ];
    }

    public function show(): JsonResponse
    {
        return response()->json(self::present(SiteSetting::current()));
    }

    public function update(Request $request): JsonResponse
    {
        $phone = ['required', 'string', 'regex:/^08\d{8,12}$/'];
        $data = $request->validate([
            'lead_recipient_whatsapp' => $phone,
            'site_whatsapp' => $phone,
            'ga4_id' => ['nullable', 'string', 'regex:/^G-[A-Z0-9]{6,12}$/'],
            'meta_pixel_id' => ['nullable', 'string', 'regex:/^\d{15,16}$/'],
            'logo' => ['nullable', 'file', 'max:512', 'mimetypes:image/png,image/webp,image/svg+xml,text/xml,application/xml,text/plain'],
            'remove_logo' => ['nullable', 'boolean'],
        ], [
            'lead_recipient_whatsapp.regex' => 'Nomor diawali 08, 10–14 digit.',
            'site_whatsapp.regex' => 'Nomor diawali 08, 10–14 digit.',
            'ga4_id.regex' => 'Format G-XXXXXXXXXX.',
            'meta_pixel_id.regex' => 'Berisi 15–16 angka.',
            'logo.max' => 'Ukuran maksimal 512 KB.',
            'logo.mimetypes' => 'Format harus PNG, WebP, atau SVG.',
        ]);

        $s = SiteSetting::current();
        $s->fill([
            'lead_recipient_whatsapp' => $data['lead_recipient_whatsapp'],
            'site_whatsapp' => $data['site_whatsapp'],
            'ga4_id' => (string) ($data['ga4_id'] ?? ''),
            'meta_pixel_id' => (string) ($data['meta_pixel_id'] ?? ''),
        ]);

        if ($request->hasFile('logo')) {
            $path = $this->storeLogo($request);
            $this->deleteLogo($s);
            $s->logo_path = $path;
        } elseif ($request->boolean('remove_logo')) {
            $this->deleteLogo($s);
            $s->logo_path = null;
        }
        $s->touch();
        $s->save();

        return response()->json(self::present($s));
    }

    private function storeLogo(Request $request): string
    {
        $file = $request->file('logo');
        $content = (string) file_get_contents($file->getRealPath());
        $disk = Storage::disk('public');

        if (str_starts_with($content, "\x89PNG\r\n\x1a\n")) {
            $ext = 'png';
        } elseif (substr($content, 0, 4) === 'RIFF' && substr($content, 8, 4) === 'WEBP') {
            $ext = 'webp';
        } else {
            $clean = SvgSanitizer::clean($content);
            if ($clean === null) {
                throw ValidationException::withMessages(['logo' => 'Format harus PNG, WebP, atau SVG.']);
            }
            $content = $clean;
            $ext = 'svg';
        }
        $path = 'logos/'.Str::random(24).'.'.$ext;
        $disk->put($path, $content);

        return $path;
    }

    private function deleteLogo(SiteSetting $s): void
    {
        if ($s->logo_path) {
            Storage::disk('public')->delete($s->logo_path);
        }
    }
}
