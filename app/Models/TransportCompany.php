<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransportCompany extends Model
{
    use HasFactory;

    // تحديد اسم الجدول بدقة في قاعدة البيانات
    protected $table = 'transport_companies';

    // الحقول المسموح بإدخال البيانات وتحديثها فيها
    protected $fillable = [
        'company_name',
        'company_account',
        'user_id'
    ];

    /**
     * العلاقة: شركة النقل تنتمي إلى حساب المستخدم (المدير) الذي قام بإضافتها
     * تم اختيار اسم الدالة بشكل مخصص لضمان فرادة الكود واحترافيته
     */
    public function registrantAccount()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
