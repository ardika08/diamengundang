<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/** Single row of non-secret settings (PRD §9.8). */
class SiteSetting extends Model
{
    protected $fillable = ['lead_recipient_whatsapp', 'site_whatsapp', 'ga4_id', 'meta_pixel_id', 'logo_path'];

    /** The settings row, created on first use with the number the site uses today. */
    public static function current(): self
    {
        $default = config('diamengundang.default_whatsapp');

        return static::query()->first() ?? static::query()->create([
            'lead_recipient_whatsapp' => $default,
            'site_whatsapp' => $default,
        ]);
    }

    public function logoUrl(): ?string
    {
        return $this->logo_path ? Storage::disk('public')->url($this->logo_path) : null;
    }
}
