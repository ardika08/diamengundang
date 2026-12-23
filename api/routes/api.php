<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\LeadController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\PublicLeadController;
use Illuminate\Support\Facades\Route;

/*
| Public site (diamengundang.id): stateless JSON, CORS-allowed origins only.
*/
Route::post('/leads', [PublicLeadController::class, 'store'])->middleware('throttle:leads');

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
    });
});
