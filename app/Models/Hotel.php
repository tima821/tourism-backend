<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Hotel extends Model
{
    use HasFactory;

    // تحديد اسم الجدول (اختياري بس بيفيد بتأكيد الربط)
    protected $table = 'hotels';

    // الحقول المسموح إدخال البيانات فيها
    protected $fillable = [
        'hotel_name',
        'hotel_account',
        'location',
        'hotel_status',
        'user_id'
    ];

    /**
     * العلاقة الأولى: الفندق يتبع لمدير مكتب (User)
     * اسم الدالة مميز لعدم التشابه
     */
    public function creatorAccount()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * العلاقة الثانية: الفندق ممكن يكون مرتبط بعدة رحلات (Trips)
     * اسم الدالة مميز لعدم التشابه
     */
    public function assignedTrips()
    {
        return $this->hasMany(Trip::class, 'hotel_id'); // [cite: 313, 324]
    }
}
