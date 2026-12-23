<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/** 1-based `sort_order` inside one scope (a whole table, one usher mode, or one FAQ context). */
class Ordering
{
    public static function next(Builder $scope): int
    {
        return (int) (clone $scope)->max('sort_order') + 1;
    }

    /** Rewrites 1..n keeping the current relative order. */
    public static function renumber(Builder $scope): void
    {
        $i = 0;
        foreach ((clone $scope)->orderBy('sort_order')->orderBy('id')->get(['id', 'sort_order']) as $row) {
            $i++;
            if ($row->sort_order !== $i) {
                $row->newQuery()->whereKey($row->id)->update(['sort_order' => $i]);
            }
        }
    }

    /**
     * Applies a full ordered id list of the scope. Rejects a stale list (ids added/removed meanwhile).
     *
     * @param  list<string|int>  $ids
     */
    public static function apply(Builder $scope, array $ids, string $staleMessage): void
    {
        $ids = array_map('intval', $ids);
        $current = (clone $scope)->pluck('id')->map(fn ($id) => (int) $id)->sort()->values()->all();
        $given = $ids;
        sort($given);
        if ($given !== $current || count(array_unique($ids)) !== count($ids)) {
            // No field errors: the admin shows the message itself ("… berubah. Muat ulang halaman.").
            abort(response()->json(['message' => $staleMessage, 'errors' => (object) []], 422));
        }
        DB::transaction(function () use ($scope, $ids) {
            foreach ($ids as $i => $id) {
                (clone $scope)->whereKey($id)->update(['sort_order' => $i + 1]);
            }
        });
    }
}
