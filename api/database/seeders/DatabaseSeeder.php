<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        SiteSetting::current();

        // Local development only: same login as the admin mock. Production uses `php artisan admin:create`.
        if (app()->environment('local')) {
            User::query()->firstOrCreate(['email' => 'admin@diamengundang.id'], ['name' => 'Admin Diamengundang', 'password' => 'admin12345']);
        }
    }
}
