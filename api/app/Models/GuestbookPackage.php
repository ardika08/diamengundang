<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** PRD §6.6 + owner decision 22 Dec 2026: each usher mode has its own packages; no checkout URL (CTA = WhatsApp). */
class GuestbookPackage extends Model
{
    public const MODES = ['tanpa', 'pakai'];

    protected $fillable = ['name', 'usher_mode', 'description', 'normal_price', 'discount_price', 'popular', 'features', 'sort_order'];

    protected function casts(): array
    {
        return ['features' => 'array', 'popular' => 'boolean', 'normal_price' => 'integer', 'discount_price' => 'integer', 'sort_order' => 'integer'];
    }

    public function toAdmin(): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'usherMode' => $this->usher_mode,
            'description' => $this->description,
            'normalPrice' => $this->normal_price,
            'discountPrice' => $this->discount_price,
            'popular' => $this->popular,
            'features' => $this->features ?? [],
            'order' => $this->sort_order,
            'updatedAt' => $this->updated_at->toJSON(),
        ];
    }

    /** web/src/data/bukutamu-pricing.ts `GuestbookPackage`. */
    public function toPublic(): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'features' => $this->features ?? [],
            'isPopular' => $this->popular,
            'price' => ['normal' => $this->normal_price, 'discount' => $this->discount_price],
        ];
    }
}
