<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TravelPathValidator extends FormRequest
{
    public function authorize(): bool
    {
        // السماح بالمرور لأن الحماية تتم عبر Sanctum
        return true;
    }

    public function rules(): array
    {
        return [
            // التحقق من نقطة الانطلاق
            'start_location' => 'required|string|max:100',

            // التحقق من الوجهة
            'end_location'   => 'required|string|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'start_location.required' => 'يرجى تحديد نقطة انطلاق الرحلة.',
            'start_location.max'      => 'اسم نقطة الانطلاق يجب ألا يتجاوز 100 حرف.',
            'end_location.required'   => 'يرجى تحديد وجهة الرحلة.',
            'end_location.max'        => 'اسم الوجهة يجب ألا يتجاوز 100 حرف.',
        ];
    }
}
