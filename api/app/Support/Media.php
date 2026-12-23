<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Raster uploads (theme covers, testimonial posters, share images) on the public disk. */
class Media
{
    private const TYPES = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];

    public static function url(?string $path): ?string
    {
        return $path ? Storage::disk('public')->url($path) : null;
    }

    /**
     * Stores a JPG/PNG/WebP after checking the real file content and, optionally, its aspect ratio (±2%).
     *
     * @param  array{0: int, 1: int}|null  $ratio  e.g. [10, 13]
     */
    public static function storeImage(UploadedFile $file, string $field, string $dir, ?array $ratio, string $ratioMessage): string
    {
        $info = @getimagesize($file->getRealPath());
        if (! $info || ! isset(self::TYPES[$info[2]])) {
            throw ValidationException::withMessages([$field => 'Format harus JPG, PNG, atau WebP.']);
        }
        if ($ratio) {
            $want = $ratio[0] / $ratio[1];
            $got = $info[0] / max(1, $info[1]);
            if (abs($got - $want) / $want > 0.02) {
                throw ValidationException::withMessages([$field => $ratioMessage]);
            }
        }
        $path = $dir.'/'.Str::random(24).'.'.self::TYPES[$info[2]];
        Storage::disk('public')->put($path, (string) file_get_contents($file->getRealPath()));

        return $path;
    }

    public static function delete(?string $path): void
    {
        if ($path) {
            Storage::disk('public')->delete($path);
        }
    }
}
