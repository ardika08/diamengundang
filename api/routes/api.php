<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FooterController;
use App\Http\Controllers\Admin\LeadController;
use App\Http\Controllers\Admin\PackageController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PromoController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\ThemeController;
use App\Http\Controllers\PublicLeadController;
use App\Http\Controllers\SiteContentController;
use Illuminate\Support\Facades\Route;

/*
| Public site (diamengundang.id): stateless JSON, CORS-allowed origins only.
*/
Route::post('/leads', [PublicLeadController::class, 'store'])->middleware('throttle:leads');
Route::get('/site/content', SiteContentController::class)->middleware('throttle:120,1');
Route::get('/site/reviews', [SiteContentController::class, 'reviews'])->middleware('throttle:60,1');

/*
| Admin CMS (admin.diamengundang.id): Sanctum SPA cookie session (statefulApi in bootstrap/app.php).
| Contract: admin/README.md, types: admin/src/lib/api/types.ts.
*/
Route::prefix('admin')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:admin-login');
    Route::post('/forgot-password', [AuthController::class, 'forgot'])->middleware('throttle:admin-forgot');
    Route::post('/reset-password', [AuthController::class, 'reset'])->middleware('throttle:admin-forgot');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/dashboard', DashboardController::class);

        Route::get('/leads', [LeadController::class, 'index']);
        Route::get('/leads/export', [LeadController::class, 'export']);
        Route::get('/leads/{lead}', [LeadController::class, 'show']);
        Route::patch('/leads/{lead}', [LeadController::class, 'update']);
        Route::delete('/leads/{lead}', [LeadController::class, 'destroy']);
        Route::post('/leads/{lead}/resend', [LeadController::class, 'resend'])->middleware('throttle:10,1');

        Route::get('/settings', [SettingsController::class, 'show']);
        Route::put('/settings', [SettingsController::class, 'update']);

        // Themes and packages: `/order` before `/{id}`; ids are numeric. Multipart updates arrive as POST + _method=PUT.
        Route::get('/themes', [ThemeController::class, 'index']);
        Route::post('/themes', [ThemeController::class, 'store']);
        Route::put('/themes/order', [ThemeController::class, 'reorder']);
        Route::get('/themes/{theme}', [ThemeController::class, 'show'])->whereNumber('theme');
        Route::put('/themes/{theme}', [ThemeController::class, 'update'])->whereNumber('theme');
        Route::delete('/themes/{theme}', [ThemeController::class, 'destroy'])->whereNumber('theme');

        Route::get('/guestbook-packages', [PackageController::class, 'index']);
        Route::post('/guestbook-packages', [PackageController::class, 'store']);
        Route::put('/guestbook-packages/order', [PackageController::class, 'reorder']);
        Route::get('/guestbook-packages/{package}', [PackageController::class, 'show'])->whereNumber('package');
        Route::put('/guestbook-packages/{package}', [PackageController::class, 'update'])->whereNumber('package');
        Route::delete('/guestbook-packages/{package}', [PackageController::class, 'destroy'])->whereNumber('package');

        $lists = implode('|', array_keys(ContentController::LISTS));
        Route::get('/{list}', [ContentController::class, 'index'])->where('list', $lists);
        Route::post('/{list}', [ContentController::class, 'store'])->where('list', $lists);
        Route::put('/{list}/order', [ContentController::class, 'reorder'])->where('list', $lists);
        Route::get('/{list}/{id}', [ContentController::class, 'show'])->where(['list' => $lists, 'id' => '[0-9]+']);
        Route::put('/{list}/{id}', [ContentController::class, 'update'])->where(['list' => $lists, 'id' => '[0-9]+']);
        Route::patch('/{list}/{id}', [ContentController::class, 'setActive'])->where(['list' => $lists, 'id' => '[0-9]+']);
        Route::delete('/{list}/{id}', [ContentController::class, 'destroy'])->where(['list' => $lists, 'id' => '[0-9]+']);

        Route::get('/announcement', [PromoController::class, 'announcement']);
        Route::put('/announcement', [PromoController::class, 'updateAnnouncement']);
        Route::get('/booking/popup', [PromoController::class, 'popup']);
        Route::put('/booking/popup', [PromoController::class, 'updatePopup']);
        Route::get('/booking/quotas', [PromoController::class, 'quotas']);
        Route::put('/booking/quotas/{month}', [PromoController::class, 'saveQuota']);
        Route::delete('/booking/quotas/{month}', [PromoController::class, 'deleteQuota']);
        Route::get('/booking/feed', [PromoController::class, 'feed']);
        Route::post('/booking/feed', [PromoController::class, 'createFeedItem']);
        Route::patch('/booking/feed/{item}', [PromoController::class, 'setConsent'])->whereNumber('item');
        Route::delete('/booking/feed/{item}', [PromoController::class, 'deleteFeedItem'])->whereNumber('item');

        Route::get('/footer', [FooterController::class, 'show']);
        Route::put('/footer', [FooterController::class, 'update']);
        Route::get('/pages', [PageController::class, 'index']);
        Route::get('/pages/{key}', [PageController::class, 'show']);
        Route::put('/pages/{key}', [PageController::class, 'update']);
    });
});
