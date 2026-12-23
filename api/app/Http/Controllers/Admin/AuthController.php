<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

/** Sanctum SPA cookie auth for the single admin account (PRD §5.4). */
class AuthController extends Controller
{
    public static function user(User $u): array
    {
        return ['email' => $u->email, 'name' => $u->name];
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'string'], 'password' => ['required', 'string'], 'remember' => ['boolean']]);

        if (! Auth::guard('web')->attempt(['email' => Str::lower(trim($data['email'])), 'password' => $data['password']], (bool) ($data['remember'] ?? false))) {
            // Generic message: never reveal whether the email exists.
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }
        $request->session()->regenerate();

        return response()->json(['user' => self::user($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(null, 204);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => self::user($request->user())]);
    }

    /** Always 200 (no account enumeration). Link → ADMIN_URL/reset-password (AppServiceProvider). */
    public function forgot(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);
        Password::sendResetLink(['email' => Str::lower(trim((string) $request->input('email')))]);

        return response()->json(['ok' => true]);
    }

    public function reset(Request $request): JsonResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ], ['password.min' => 'Password minimal 8 karakter.', 'password.confirmed' => 'Konfirmasi password tidak sama.']);

        $status = Password::reset(
            ['email' => Str::lower(trim((string) $request->input('email'))), 'password' => $request->input('password'), 'password_confirmation' => $request->input('password_confirmation'), 'token' => $request->input('token')],
            function (User $user, string $password) {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
                event(new PasswordReset($user));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'Tautan sudah tidak berlaku. Minta tautan baru.']);
        }

        return response()->json(['ok' => true]);
    }
}
