<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransportDataValidator extends FormRequest
{
    /**
     * تحديد ما إذا كان المستخدم مصرحاً له بإجراء هذا الطلب
     */
    public function authorize(): bool
    {
        return true; // نجعله true لأننا نعتمد على Sanctum والـ Middleware في الحماية
    }

    /**
     * القواعد الخاصة بالتحقق من صحة البيانات المرسلة
     */
    public function rules(): array
    {
        // جلب معرف الشركة الحالي من الراوت (مهم جداً في عملية التعديل Update)
        // لتخطي فحص تكرار الحساب لنفس الشركة التي نقوم بتعديلها
        $transitId = $this->route('transport_company');

        return [
            // التحقق من اسم الشركة
            'company_name'    => 'required|string|max:100',

            // التحقق من الحساب: مطلوب، نصي، أقصاه 100 حرف، ويجب أن يكون فريداً (unique) في جدول شركات النقل
            // مع استثناء الشركة الحالية عند التعديل
            'company_account' => 'required|string|max:100|unique:transport_companies,company_account,' . $transitId,

            // التحقق من معرف المدير (المستخدم) الذي أضاف الشركة
            'user_id'         => 'required|integer|exists:users,id',
        ];
    }

    /**
     * (اختياري) تخصيص رسائل الخطأ لتكون باللغة العربية ومفهومة أكثر
     */
    public function messages(): array
    {
        return [
            'company_name.required'    => 'يرجى إدخال اسم شركة النقل.',
            'company_account.required' => 'حساب الشركة مطلوب.',
            'company_account.unique'   => 'هذا الحساب مسجل مسبقاً لشركة أخرى، يرجى اختيار حساب مختلف.',
            'user_id.required'         => 'معرف المدير مطلوب.',
            'user_id.exists'           => 'المدير المحدد غير موجود في النظام.',
        ];
    }
}
