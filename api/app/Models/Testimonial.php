<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    protected $fillable = ['instagram_url', 'handle', 'name', 'quote', 'poster_path', 'active', 'sort_order'];

    protected function casts(): array
    {
        return ['active' => 'boolean', 'sort_order' => 'integer'];
    }

    /** Same rule as web/src/lib/instagram.ts: post / reel / reels / tv permalink → canonical URL, else null. */
    public static function normalizeInstagramUrl(?string $raw): ?string
    {
        if (! preg_match('~^(?:https?://)?(?:www\.)?instagram\.com/(p|reels?|tv)/([A-Za-z0-9_-]+)/?(?:[?#].*)?$~i', trim((string) $raw), $m)) {
            return null;
        }
        $kind = strtolower($m[1]) === 'reels' ? 'reel' : strtolower($m[1]);

        return "https://www.instagram.com/{$kind}/{$m[2]}/";
    }

    public function toAdmin(): array
    {
        return [
            'id' => (string) $this->id, 'instagramUrl' => $this->instagram_url, 'handle' => $this->handle, 'name' => $this->name,
            'quote' => $this->quote, 'posterUrl' => Media::url($this->poster_path), 'active' => $this->active, 'order' => $this->sort_order,
            'updatedAt' => $this->updated_at->toJSON(),
        ];
    }

    /** web/src/data/testimonials.ts `Testimonial` (empty strings omitted). */
    public function toPublic(): array
    {
        return array_filter([
            'id' => (string) $this->id, 'instagramUrl' => $this->instagram_url, 'handle' => $this->handle, 'name' => $this->name,
            'quote' => $this->quote, 'poster' => Media::url($this->poster_path),
        ], fn ($v) => $v !== null && $v !== '');
    }
}
