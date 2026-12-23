<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GuestbookPackage;
use App\Support\Ordering;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Paket Bukutamu per usher mode; order is per mode. */
class PackageController extends Controller
{
    public function index(): JsonResponse
    {
        // "tanpa" first, then "pakai" (same as the admin list and the site switch).
        $all = GuestbookPackage::query()->orderBy('sort_order')->get()->sortBy(fn (GuestbookPackage $p) => array_search($p->usher_mode, GuestbookPackage::MODES), SORT_REGULAR, false);

        return response()->json($all->map->toAdmin()->values());
    }

    public function show(GuestbookPackage $package): JsonResponse
    {
        return response()->json($package->toAdmin());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['sort_order'] = Ordering::next(self::mode($data['usher_mode']));
        $package = GuestbookPackage::query()->create($data);

        return response()->json($package->toAdmin(), 201);
    }

    /** A changed mode moves the package to the end of the other mode and renumbers both. */
    public function update(Request $request, GuestbookPackage $package): JsonResponse
    {
        $data = $this->validated($request, $package);
        DB::transaction(function () use ($package, $data) {
            $from = $package->usher_mode;
            if ($from !== $data['usher_mode']) {
                $data['sort_order'] = Ordering::next(self::mode($data['usher_mode']));
            }
            $package->fill($data);
            $package->touch();
            $package->save();
            if ($from !== $data['usher_mode']) {
                Ordering::renumber(self::mode($from));
            }
        });

        return response()->json($package->refresh()->toAdmin());
    }

    public function destroy(GuestbookPackage $package): JsonResponse
    {
        DB::transaction(function () use ($package) {
            $package->delete();
            Ordering::renumber(self::mode($package->usher_mode));
        });

        return response()->json(null, 204);
    }

    public function reorder(Request $request): JsonResponse
    {
        $data = $request->validate(['usher_mode' => ['required', Rule::in(GuestbookPackage::MODES)], 'ids' => ['required', 'array'], 'ids.*' => ['required']]);
        Ordering::apply(self::mode($data['usher_mode']), $data['ids'], 'Daftar paket berubah. Muat ulang halaman.');

        return response()->json(null, 204);
    }

    private static function mode(string $mode)
    {
        return GuestbookPackage::query()->where('usher_mode', $mode);
    }

    private function validated(Request $request, ?GuestbookPackage $current = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'usher_mode' => ['required', Rule::in(GuestbookPackage::MODES)],
            'description' => ['required', 'string', 'max:160'],
            'normal_price' => ['required', 'integer', 'min:1', 'max:100000000'],
            'discount_price' => ['nullable', 'integer', 'min:1', 'lt:normal_price'],
            'popular' => ['required', 'boolean'],
            'features' => ['nullable', 'array', 'max:20'],
            'features.*' => ['required', 'string', 'max:80', 'distinct'],
        ], [
            'name.required' => 'Nama paket wajib diisi.',
            'discount_price.lt' => 'Harga diskon harus lebih kecil dari harga normal.',
        ]);
        $name = trim($data['name']);
        $taken = self::mode($data['usher_mode'])->whereRaw('lower(name) = ?', [mb_strtolower($name)])
            ->when($current, fn ($q) => $q->whereKeyNot($current->id))->exists();
        if ($taken) {
            throw ValidationException::withMessages(['name' => 'Nama paket sudah dipakai di mode ini.']);
        }

        return [
            'name' => $name,
            'usher_mode' => $data['usher_mode'],
            'description' => trim($data['description']),
            'normal_price' => (int) $data['normal_price'],
            'discount_price' => isset($data['discount_price']) ? (int) $data['discount_price'] : null,
            'popular' => (bool) $data['popular'],
            'features' => array_values(array_map('trim', $data['features'] ?? [])),
        ];
    }
}
