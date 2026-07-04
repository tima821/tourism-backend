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
    Schema::create('transport_companies', function (Blueprint $table) {
        $table->id();

        // اسم شركة النقل
        $table->string('company_name', 100);

        // حساب الشركة (جعلناه فريداً unique لعدم تكرار الحسابات)
        $table->string('company_account', 100)->unique();

        // ربط شركة النقل بالمدير الذي أضافها (user_id)
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transport_companies');
    }
};
