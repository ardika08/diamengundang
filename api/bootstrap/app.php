<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Admin SPA on a sibling subdomain uses Sanctum's cookie session + XSRF-TOKEN.
        $middleware->statefulApi();
        // API-only app: never redirect guests to a login page.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        // One Indonesian summary for the form banner; field messages stay in `errors`.
        $exceptions->render(function (ValidationException $e, Request $request) {
            return response()->json(['message' => 'Periksa isian yang ditandai.', 'errors' => $e->errors()], $e->status);
        });
    })->create();
