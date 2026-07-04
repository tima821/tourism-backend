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
    Schema::create('routes', function (Blueprint $table) {
        // المعرف الأساسي للمسار
        $table->id(); // [cite: 292]

        // نقطة انطلاق الرحلة السياحية (محددة بـ 100 حرف بناءً على المخطط)
        $table->string('start_location', 100); // [cite: 293]

        // الوجهة أو نقطة وصول الرحلة
        $table->string('end_location', 100); // [cite: 294]

        // حقول توقيت الإنشاء والتحديث (تضاف تلقائياً لضمان جودة الهيكلة)
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('routes');
    }
};
