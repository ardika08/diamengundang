<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A JSON document edited as a whole (footer; later announcement and booking popup). */
class SiteDocument extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'data'];

    protected function casts(): array
    {
        return ['data' => 'array'];
    }

    /** The stored document, created from `$default` on first use. */
    public static function fetch(string $key, array $default): self
    {
        return static::query()->find($key) ?? static::query()->create(['key' => $key, 'data' => $default]);
    }
}
