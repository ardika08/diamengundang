<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One StarSender attempt (PRD §6.2). attempt 1 = sent on submit, 2+ = "Kirim ulang". */
class LeadMessageLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['lead_id', 'channel', 'status', 'detail', 'attempt'];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
