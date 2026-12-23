<?php

namespace App\Http\Resources;

use App\Models\Lead;
use App\Models\LeadMessageLog;

/** camelCase JSON matching admin/src/lib/api/types.ts (`LeadSummary`, `LeadDetail`, `MessageLog`). */
class LeadPresenter
{
    public static function summary(Lead $l): array
    {
        return [
            'id' => (string) $l->id,
            'name' => $l->name,
            'whatsapp' => $l->whatsapp,
            'eventDate' => $l->event_date?->toDateString(),
            'city' => $l->city,
            'source' => $l->source,
            'sourceOther' => $l->source_other,
            'origin' => $l->origin,
            'theme' => $l->theme,
            'status' => $l->status,
            'createdAt' => $l->created_at->toJSON(),
        ];
    }

    public static function detail(Lead $l): array
    {
        $messages = $l->messages()->orderByDesc('created_at')->orderByDesc('attempt')->orderBy('channel')->get();

        return self::summary($l) + ['messages' => $messages->map(fn (LeadMessageLog $m) => [
            'id' => (string) $m->id,
            'channel' => $m->channel,
            'status' => $m->status,
            'detail' => $m->detail,
            'attempt' => $m->attempt,
            'at' => $m->created_at->toJSON(),
        ])->all()];
    }
}
