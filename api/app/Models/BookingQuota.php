<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Manual monthly booking quota (WIB month `YYYY-MM`). */
class BookingQuota extends Model
{
    protected $primaryKey = 'month';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['month', 'quota', 'filled'];

    protected function casts(): array
    {
        return ['quota' => 'integer', 'filled' => 'integer'];
    }

    public function toArrayPublic(): array
    {
        return ['month' => $this->month, 'quota' => $this->quota, 'filled' => $this->filled];
    }
}
