<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Stage 3 (PRD §6.10): booking quotas per WIB month and the public "Booking terbaru" feed. Announcement + popup live in site_documents. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_quotas', function (Blueprint $table) {
            $table->string('month', 7)->primary(); // YYYY-MM (WIB)
            $table->unsignedInteger('quota');
            $table->unsignedInteger('filled')->default(0);
            $table->timestamps();
        });

        Schema::create('booking_feed_items', function (Blueprint $table) {
            $table->id();
            $table->string('name', 40);
            $table->date('event_date')->nullable();
            $table->timestamp('booked_at')->index();
            $table->string('source', 6); // form | manual
            // Names are public: only consented entries reach the site (PRD §16).
            $table->boolean('consent')->default(false);
            // Deleting a feed entry never deletes the lead; deleting the lead keeps an approved entry.
            $table->foreignId('lead_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_feed_items');
        Schema::dropIfExists('booking_quotas');
    }
};
