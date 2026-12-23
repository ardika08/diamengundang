<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

/*
| Single admin account (PRD §5.4). Production: `php artisan admin:create admin@diamengundang.id` and type the password.
| Running it again for the same email changes the name/password.
*/
Artisan::command('admin:create {email} {--name=Admin Diamengundang}', function (string $email) {
    $email = Str::lower(trim($email));
    $password = (string) $this->secret('Password (min. 8 karakter)');
    $v = Validator::make(['email' => $email, 'password' => $password], ['email' => 'required|email', 'password' => 'required|min:8']);
    if ($v->fails()) {
        $this->error($v->errors()->first());

        return 1;
    }
    if ($password !== (string) $this->secret('Ulangi password')) {
        $this->error('Password tidak sama.');

        return 1;
    }
    $user = User::query()->updateOrCreate(['email' => $email], ['name' => $this->option('name'), 'password' => $password]);
    $this->info(($user->wasRecentlyCreated ? 'Akun admin dibuat: ' : 'Akun admin diperbarui: ').$email);

    return 0;
})->purpose('Buat atau perbarui akun admin CMS');
