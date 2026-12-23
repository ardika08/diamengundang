<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Model;

/** PRD §6.5 "Data Tema". `sort_order` is global across categories. */
class InvitationTheme extends Model
{
    public const CATEGORIES = ['Aesthetic', 'Platinum', 'Exclusive'];

    protected $fillable = ['name', 'category', 'cover_path', 'normal_price', 'discount_price', 'best_seller', 'description', 'features', 'checkout_url', 'demo_url', 'sort_order'];

    protected function casts(): array
    {
        return ['features' => 'array', 'best_seller' => 'boolean', 'normal_price' => 'integer', 'discount_price' => 'integer', 'sort_order' => 'integer'];
    }

    /** `AdminTheme` (admin/src/lib/api/types.ts). */
    public function toAdmin(): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'coverUrl' => Media::url($this->cover_path),
            'normalPrice' => $this->normal_price,
            'discountPrice' => $this->discount_price,
            'bestSeller' => $this->best_seller,
            'description' => $this->description,
            'features' => $this->features ?? [],
            'checkoutUrl' => $this->checkout_url,
            'demoUrl' => $this->demo_url,
            'order' => $this->sort_order,
            'updatedAt' => $this->updated_at->toJSON(),
        ];
    }

    /** Public catalog item (web/src/data/themes.ts `Theme`). */
    public function toPublic(): array
    {
        return array_filter([
            'id' => (string) $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'cover' => Media::url($this->cover_path),
            'normalPrice' => $this->normal_price,
            'discountPrice' => $this->discount_price,
            'bestSeller' => $this->best_seller,
            'description' => $this->description,
            'features' => $this->features ?? [],
            'checkoutUrl' => $this->checkout_url,
            'demoUrl' => $this->demo_url,
            'order' => $this->sort_order,
        ], fn ($v) => $v !== null);
    }
}
