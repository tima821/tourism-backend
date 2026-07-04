<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Trip extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_type',
        'start_time',
        'end_time',
        'booking_start_date',
        'booking_end_date',
        'available_seats',
        'total_seats',
        'trip_cost',
        'route_id', // أضيفي المعرفات الأجنبية بناءً على الـ ERD
        'hotel_id'
    ];

    // تحويل الحقول لتاريخ بشكل تلقائي
    protected $casts = [
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'booking_start_date' => 'datetime',
        'booking_end_date' => 'datetime',
        'trip_cost' => 'decimal:2',
    ];

   /**
     * العلاقة مع جدول الفنادق
     * دالة مخصصة لجلب بيانات الفندق المرتبط بهذه الرحلة
     */
    public function linkedAccommodation()
    {
        // الرحلة تنتمي إلى فندق واحد بناءً على حقل hotel_id
        return $this->belongsTo(Hotel::class, 'hotel_id');
    }


  /**
     * العلاقة مع جدول المسارات (Routes)
     * استخدمنا اسماً مخصصاً لتجنب التعارض مع كلاس لارافيل الأساسي ولضمان فرادة الكود
     */
    public function designatedPath()
    {
        // نحدد المسار الكامل للموديل App\Models\Route لضمان عدم حدوث أي خطأ
        return $this->belongsTo(\App\Models\Route::class, 'route_id');
    }
}
