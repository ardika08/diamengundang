<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class AdminAuthTest extends TestCase
{
    use RefreshDatabase;

    private const ORIGIN = ['Origin' => 'http://127.0.0.1:5175', 'Referer' => 'http://127.0.0.1:5175/login'];

    private function admin(): User
    {
        return User::query()->create(['name' => 'Admin', 'email' => 'admin@diamengundang.id', 'password' => 'rahasia-123']);
    }

    public function test_guest_gets_401(): void
    {
        $this->getJson('/api/admin/me')->assertUnauthorized();
        $this->getJson('/api/admin/leads')->assertUnauthorized();
    }

    public function test_login_failure_is_generic(): void
    {
        $this->admin();
        $this->postJson('/api/admin/login', ['email' => 'admin@diamengundang.id', 'password' => 'salah'], self::ORIGIN)
            ->assertUnauthorized()->assertJson(['message' => 'Email atau password salah.']);
        $this->postJson('/api/admin/login', ['email' => 'tidak@ada.id', 'password' => 'salah'], self::ORIGIN)
            ->assertUnauthorized()->assertJson(['message' => 'Email atau password salah.']);
    }

    public function test_login_me_logout(): void
    {
        $this->admin();
        $this->postJson('/api/admin/login', ['email' => ' Admin@Diamengundang.id ', 'password' => 'rahasia-123', 'remember' => true], self::ORIGIN)
            ->assertOk()->assertExactJson(['user' => ['email' => 'admin@diamengundang.id', 'name' => 'Admin']]);
        $this->getJson('/api/admin/me', self::ORIGIN)->assertOk()->assertJsonPath('user.email', 'admin@diamengundang.id');
        $this->postJson('/api/admin/logout', [], self::ORIGIN)->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/admin/me', self::ORIGIN)->assertUnauthorized();
    }

    public function test_forgot_password_never_enumerates_and_links_to_admin(): void
    {
        Notification::fake();
        $user = $this->admin();
        $this->postJson('/api/admin/forgot-password', ['email' => 'tidak@ada.id'])->assertOk();
        $this->postJson('/api/admin/forgot-password', ['email' => 'admin@diamengundang.id'])->assertOk();

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $n) use ($user) {
            $mail = $n->toMail($user);

            return str_starts_with($mail->actionUrl, config('diamengundang.admin_url').'/reset-password?token=') && str_contains($mail->actionUrl, 'email=admin%40diamengundang.id');
        });
    }

    public function test_reset_password(): void
    {
        $user = $this->admin();
        $token = Password::createToken($user);

        $this->postJson('/api/admin/reset-password', ['token' => 'salah', 'email' => $user->email, 'password' => 'baru-12345', 'password_confirmation' => 'baru-12345'])
            ->assertUnprocessable()->assertJsonValidationErrors('token');
        $this->postJson('/api/admin/reset-password', ['token' => $token, 'email' => $user->email, 'password' => 'baru-12345', 'password_confirmation' => 'baru-12345'])->assertOk();
        $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'baru-12345'], self::ORIGIN)->assertOk();
    }
}
