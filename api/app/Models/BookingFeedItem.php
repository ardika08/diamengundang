<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BookingFeedItem extends Model
{
    protected $fillable = ['name', 'event_date', 'booked_at', 'source', 'consent', 'lead_id'];

    protected function casts(): array
    {
        return ['event_date' => 'date:Y-m-d', 'booked_at' => 'datetime', 'consent' => 'boolean'];
    }

    /** `BookingFeedItem` (admin/src/lib/api/types.ts). */
    public function toAdmin(): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'eventDate' => $this->event_date?->toDateString(),
            'bookedAt' => $this->booked_at->toJSON(),
            'source' => $this->source,
            'consent' => $this->consent,
        ];
    }

    /** web/src/data/booking.ts `BookingFeedItem` (consented entries only). */
    public function toPublic(): array
    {
        return array_filter([
            'id' => (string) $this->id,
            'name' => $this->name,
            'eventDate' => $this->event_date?->toDateString(),
            'bookedAt' => $this->booked_at->toJSON(),
            'source' => $this->source,
        ], fn ($v) => $v !== null);
    }
}
