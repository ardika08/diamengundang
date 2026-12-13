<?php

use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public routes
|--------------------------------------------------------------------------
*/

// Homepage `/` (PRD 4.3). Anchors #tema & #faq retained client-side.
Route::get('/', [PageController::class, 'home'])->name('home');

// Digital Guest Book `/bukutamu` (PRD 4.3). `/bukutamu/` is handled by
// Laravel's trailing-slash redirect to the same route.
Route::get('/bukutamu', [PageController::class, 'bukutamu'])->name('bukutamu');
