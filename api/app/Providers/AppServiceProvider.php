<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $tooMany = fn () => response()->json(['message' => 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'], 429);

        // PRD §6.1: rate limit on the public lead endpoint (no CAPTCHA in the MVP).
        RateLimiter::for('leads', fn (Request $r) => [
            Limit::perMinute(5)->by('lead-m:'.$r->ip())->response($tooMany),
            Limit::perDay(30)->by('lead-d:'.$r->ip())->response($tooMany),
        ]);
        RateLimiter::for('admin-login', fn (Request $r) => [
            Limit::perMinute(5)->by('login:'.Str::lower((string) $r->input('email')).'|'.$r->ip())->response($tooMany),
            Limit::perMinute(20)->by('login-ip:'.$r->ip())->response($tooMany),
        ]);
        RateLimiter::for('admin-forgot', fn (Request $r) => Limit::perMinute(5)->by('forgot:'.$r->ip())->response($tooMany));

        // Reset link opens the admin SPA (admin/README.md), not a Laravel page.
        ResetPassword::createUrlUsing(fn ($user, string $token) => config('diamengundang.admin_url').'/reset-password?'.http_build_query(['token' => $token, 'email' => $user->getEmailForPasswordReset()]));
        ResetPassword::toMailUsing(fn ($user, string $token) => (new MailMessage)
            ->subject('Atur ulang password Admin Diamengundang')
            ->greeting('Halo,')
            ->line('Kami menerima permintaan untuk mengatur ulang password akun Admin Diamengundang.')
            ->action('Atur ulang password', config('diamengundang.admin_url').'/reset-password?'.http_build_query(['token' => $token, 'email' => $user->getEmailForPasswordReset()]))
            ->line('Tautan ini berlaku '.config('auth.passwords.users.expire').' menit.')
            ->line('Kalau kamu tidak meminta ini, abaikan email ini. Password tidak berubah.')
            ->salutation('Diamengundang'));
    }
}
