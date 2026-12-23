<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Landing "Fitur". Icons = whitelist in web/src/components/feature-icons.ts; `feature_key` picks a code mini-UI. */
class Feature extends Model
{
    public const ICONS = ['heart', 'calendar', 'qr', 'pin', 'music', 'images', 'book', 'gift', 'shirt', 'send'];

    public const KEYS = ['rsvp', 'countdown', 'qr'];

    protected $fillable = ['icon', 'title', 'description', 'feature_key', 'sort_order'];

    protected function casts(): array
    {
        return ['sort_order' => 'integer'];
    }

    public function toAdmin(): array
    {
        return ['id' => (string) $this->id, 'icon' => $this->icon, 'title' => $this->title, 'description' => $this->description, 'featureKey' => $this->feature_key, 'order' => $this->sort_order, 'updatedAt' => $this->updated_at->toJSON()];
    }

    public function toPublic(): array
    {
        return array_filter(['id' => (string) $this->id, 'featureKey' => $this->feature_key, 'icon' => $this->icon, 'title' => $this->title, 'description' => $this->description, 'order' => $this->sort_order], fn ($v) => $v !== null);
    }
}
