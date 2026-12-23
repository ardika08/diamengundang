<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** PRD §9.4 / §9.8 `site_settings`: one row of non-secret settings. Secrets stay in .env (§9.7). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('lead_recipient_whatsapp', 14);
            $table->string('site_whatsapp', 14);
            $table->string('ga4_id', 16)->default('');
            $table->string('meta_pixel_id', 16)->default('');
            $table->string('logo_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
