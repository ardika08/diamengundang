<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $whatsapp
 * @property Carbon|null $event_date
 * @property string|null $city
 * @property string|null $source
 * @property string|null $source_other
 * @property string $origin landing|booking
 * @property string|null $theme
 * @property string $status baru|dihubungi|selesai|gagal_kirim
 * @property Carbon $created_at
 */
class Lead extends Model
{
    public const STATUSES = ['baru', 'dihubungi', 'selesai', 'gagal_kirim'];

    /** Statuses the admin may set by hand; `gagal_kirim` is set by the system only (PRD §6.3). */
    public const MANUAL_STATUSES = ['baru', 'dihubungi', 'selesai'];

    public const SOURCES = [
        'teman' => 'Rekomendasi teman',
        'instagram' => 'Instagram',
        'tiktok' => 'TikTok',
        'undangan_teman' => 'Undangan teman',
        'vendor' => 'Vendor partner',
        'lainnya' => 'Lainnya',
    ];

    public const STATUS_LABELS = ['baru' => 'Baru', 'dihubungi' => 'Dihubungi', 'selesai' => 'Selesai', 'gagal_kirim' => 'Gagal kirim'];

    protected $fillable = ['name', 'whatsapp', 'event_date', 'city', 'source', 'source_other', 'origin', 'theme', 'status'];

    protected function casts(): array
    {
        return ['event_date' => 'date:Y-m-d'];
    }

    public function messages(): HasMany
    {
        return $this->hasMany(LeadMessageLog::class);
    }

    /** Latest attempt per channel whose status is `gagal`. */
    public function failedChannels(): array
    {
        $logs = $this->relationLoaded('messages') ? $this->messages : $this->messages()->get();

        return collect(['pelanggan', 'admin'])
            ->map(fn (string $ch) => $logs->where('channel', $ch)->sortByDesc('attempt')->first())
            ->filter(fn (?LeadMessageLog $m) => $m?->status === 'gagal')
            ->values()
            ->all();
    }
}
