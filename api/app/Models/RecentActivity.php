<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** "Aktivitas terkini" strip. Names are public: the admin confirms consent before adding (PRD §16). */
class RecentActivity extends Model
{
    protected $fillable = ['couple', 'theme', 'category', 'active', 'sort_order'];

    protected function casts(): array
    {
        return ['active' => 'boolean', 'sort_order' => 'integer'];
    }

    public function toAdmin(): array
    {
        return ['id' => (string) $this->id, 'couple' => $this->couple, 'theme' => $this->theme, 'category' => $this->category, 'active' => $this->active, 'order' => $this->sort_order, 'updatedAt' => $this->updated_at->toJSON()];
    }

    public function toPublic(): array
    {
        return array_filter(['id' => (string) $this->id, 'couple' => $this->couple, 'theme' => $this->theme, 'category' => $this->category], fn ($v) => $v !== null);
    }
}
