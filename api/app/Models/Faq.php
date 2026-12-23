<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** FAQ per page context; `sort_order` is per context. */
class Faq extends Model
{
    public const CONTEXTS = ['landing', 'tema', 'bukutamu'];

    protected $fillable = ['question', 'answer', 'context', 'sort_order'];

    protected function casts(): array
    {
        return ['sort_order' => 'integer'];
    }

    public function toAdmin(): array
    {
        return ['id' => (string) $this->id, 'question' => $this->question, 'answer' => $this->answer, 'context' => $this->context, 'order' => $this->sort_order, 'updatedAt' => $this->updated_at->toJSON()];
    }

    public function toPublic(): array
    {
        return ['id' => (string) $this->id, 'question' => $this->question, 'answer' => $this->answer, 'order' => $this->sort_order, 'context' => $this->context];
    }
}
