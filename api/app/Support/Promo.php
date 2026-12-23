<?php

namespace App\Support;

use App\Models\SiteDocument;
use Illuminate\Support\Carbon;

/** Announcement bar + booking popup documents and their schedule rules (PRD §6.9 / §6.10). */
class Promo
{
    /** Off by default, like the site's local config before the CMS existed. */
    public static function announcement(): SiteDocument
    {
        return SiteDocument::fetch('announcement', ['text' => '', 'url' => null, 'color' => 'dark', 'active' => false, 'startsAt' => null, 'endsAt' => null]);
    }

    public static function popup(): SiteDocument
    {
        return SiteDocument::fetch('booking_popup', ['active' => false, 'startsAt' => null, 'endsAt' => null]);
    }

    /** Active and inside the optional schedule. */
    public static function isLive(array $p, ?Carbon $now = null): bool
    {
        $now ??= Carbon::now();
        if (! ($p['active'] ?? false)) {
            return false;
        }
        if (! empty($p['startsAt']) && $now->lt(Carbon::parse($p['startsAt']))) {
            return false;
        }

        return ! (! empty($p['endsAt']) && $now->gt(Carbon::parse($p['endsAt'])));
    }

    /** WIB booking month, `YYYY-MM`, offset in months from now. */
    public static function month(int $offset = 0): string
    {
        return Carbon::now(config('diamengundang.timezone'))->startOfMonth()->addMonths($offset)->format('Y-m');
    }

    /** ISO 8601 in WIB (+07:00), the format the admin sends and the site expects. */
    public static function iso(?string $value): ?string
    {
        return $value ? Carbon::parse($value)->setTimezone(config('diamengundang.timezone'))->toIso8601String() : null;
    }
}
