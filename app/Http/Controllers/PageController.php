<?php

namespace App\Http\Controllers;

use App\Support\ThemeCatalog;
use Illuminate\View\View;

/**
 * Public page controller.
 * Passes static content (config/content.php + config/site.php) into views.
 * Content will be replaced by DB/CMS later (PRD FR-23).
 */
class PageController extends Controller
{
    public function home(): View
    {
        return view('pages.home', [
            'content' => config('content'),
            'site' => config('site'),
            // Server-side theme catalog (SSR) for the tab panels.
            'themeCatalog' => ThemeCatalog::build(config('content.theme_categories', [])),
        ]);
    }

    public function bukutamu(): View
    {
        return view('pages.bukutamu', [
            'content' => config('content'),
            'site' => config('site'),
        ]);
    }
}
