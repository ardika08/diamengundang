<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Model;

/** Hero + SEO of /tema and /bukutamu (owner decision 23 Dec 2026). */
class PageSetting extends Model
{
    public const PATHS = ['tema' => '/tema', 'bukutamu' => '/bukutamu'];

    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'hero_title', 'hero_title_line2', 'hero_highlight', 'hero_subtitle', 'seo_title', 'seo_description', 'og_image_path'];

    public function toAdmin(): array
    {
        return [
            'key' => $this->key,
            'path' => self::PATHS[$this->key] ?? '/'.$this->key,
            'heroTitle' => $this->hero_title,
            'heroTitleLine2' => $this->hero_title_line2,
            'heroHighlight' => $this->hero_highlight,
            'heroSubtitle' => $this->hero_subtitle,
            'seoTitle' => $this->seo_title,
            'seoDescription' => $this->seo_description,
            'ogImageUrl' => Media::url($this->og_image_path),
            'updatedAt' => $this->updated_at->toJSON(),
        ];
    }

    public function toPublic(): array
    {
        $a = $this->toAdmin();
        unset($a['updatedAt']);

        return $a;
    }
}
