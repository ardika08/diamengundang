<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** PRD §6.1–6.4, §9.4: `leads` + `lead_message_logs`. Leads are kept until the admin deletes them. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->string('whatsapp', 14)->index();
            // Landing form: all required. /booking form: only name + WhatsApp are required.
            $table->date('event_date')->nullable();
            $table->string('city', 60)->nullable();
            $table->string('source', 20)->nullable();
            $table->string('source_other', 80)->nullable();
            $table->string('origin', 10)->default('landing');
            $table->string('theme', 120)->nullable();
            $table->string('status', 12)->default('baru')->index();
            $table->timestamps();
            $table->index('created_at');
        });

        Schema::create('lead_message_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained()->cascadeOnDelete();
            $table->string('channel', 10);
            $table->string('status', 10);
            $table->text('detail')->nullable();
            $table->unsignedSmallInteger('attempt');
            $table->timestamp('created_at')->nullable();
            $table->index(['lead_id', 'channel', 'attempt']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_message_logs');
        Schema::dropIfExists('leads');
    }
};
