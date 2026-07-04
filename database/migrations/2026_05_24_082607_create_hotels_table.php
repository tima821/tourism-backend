<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void
{
    Schema::create('hotels', function (Blueprint $table) {
        $table->id(); // [cite: 139]
        $table->string('hotel_name', 100); // [cite: 282]
        $table->string('hotel_account', 100); // [cite: 283]
        $table->string('location', 150); // [cite: 284]
        $table->string('hotel_status', 50); // [cite: 285]

        // ربط الفندق بالمدير اللي أنشأه (user_id)
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade'); // [cite: 286]

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hotels');
    }
};
