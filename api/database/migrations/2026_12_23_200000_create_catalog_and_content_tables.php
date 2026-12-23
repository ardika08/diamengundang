<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Stage 2 (PRD §6.5–6.7, §9.4): catalog, guestbook packages, ordered content lists, product pages, single documents.
 * Feature lists are JSON arrays of strings (read/written whole, never queried), portable between SQLite and MySQL.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invitation_themes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->unique();
            $table->string('category', 12);
            $table->string('cover_path')->nullable();
            $table->unsignedInteger('normal_price');
            $table->unsignedInteger('discount_price')->nullable();
            $table->boolean('best_seller')->default(false);
            $table->string('description', 300);
            $table->json('features');
            $table->string('checkout_url', 500);
            $table->string('demo_url', 500)->nullable();
            $table->unsignedInteger('sort_order')->index();
            $table->timestamps();
        });

        Schema::create('guestbook_packages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 40);
            $table->string('usher_mode', 6);
            $table->string('description', 160);
            $table->unsignedInteger('normal_price');
            $table->unsignedInteger('discount_price')->nullable();
            $table->boolean('popular')->default(false);
            $table->json('features');
            $table->unsignedInteger('sort_order');
            $table->timestamps();
            $table->unique(['usher_mode', 'name']);
            $table->index(['usher_mode', 'sort_order']);
        });

        Schema::create('recent_activities', function (Blueprint $table) {
            $table->id();
            $table->string('couple', 40);
            $table->string('theme', 40);
            $table->string('category', 12)->nullable();
            $table->boolean('active')->default(true);
            $table->unsignedInteger('sort_order')->index();
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('instagram_url', 200)->nullable();
            $table->string('handle', 31)->default('');
            $table->string('name', 40)->default('');
            $table->string('quote', 90)->default('');
            $table->string('poster_path')->nullable();
            $table->boolean('active')->default(true);
            $table->unsignedInteger('sort_order')->index();
            $table->timestamps();
        });

        Schema::create('features', function (Blueprint $table) {
            $table->id();
            $table->string('icon', 20);
            $table->string('title', 40);
            $table->string('description', 140);
            $table->string('feature_key', 10)->nullable()->unique();
            $table->unsignedInteger('sort_order')->index();
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('question', 150);
            $table->string('answer', 600);
            $table->string('context', 10);
            $table->unsignedInteger('sort_order');
            $table->timestamps();
            $table->index(['context', 'sort_order']);
        });

        Schema::create('page_settings', function (Blueprint $table) {
            $table->string('key', 20)->primary();
            $table->string('hero_title', 24);
            $table->string('hero_title_line2', 24)->default('');
            $table->string('hero_highlight', 24)->default('');
            $table->string('hero_subtitle', 200);
            $table->string('seo_title', 60);
            $table->string('seo_description', 160)->default('');
            $table->string('og_image_path')->nullable();
            $table->timestamps();
        });

        // Single JSON documents edited as a whole (footer now; announcement + booking popup in stage 3).
        Schema::create('site_documents', function (Blueprint $table) {
            $table->string('key', 40)->primary();
            $table->json('data');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['site_documents', 'page_settings', 'faqs', 'features', 'testimonials', 'recent_activities', 'guestbook_packages', 'invitation_themes'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
