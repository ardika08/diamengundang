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
        $this->call(ContentSeeder::class);

        // Local development only: same login as the admin mock + invented sample data. Production uses `php artisan admin:create`.
        if (app()->environment('local')) {
            User::query()->firstOrCreate(['email' => 'admin@diamengundang.id'], ['name' => 'Admin Diamengundang', 'password' => 'admin12345']);
            $this->call(SampleDataSeeder::class);
        }
    }
}
