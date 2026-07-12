<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Route extends Model
{
    use HasFactory;

    // تحديد اسم الجدول بشكل صريح في قاعدة البيانات
    protected $table = 'routes';

    // الحقول المسموح بإدخال البيانات وتحديثها فيها
    protected $fillable = [
        'start_location',
        'end_location'
    ];

    /**
     * العلاقة العكسية: المسار السياحي الواحد يمكن أن ترتبط به عدة رحلات
     * تم اختيار اسم الدالة بشكل مخصص لضمان فرادة الكود واحترافيته
     */
    public function scheduledTrips()
    {
        // المسار الواحد لديه العديد من الرحلات (hasMany)
        return $this->hasMany(Trip::class, 'route_id');
    }
}
