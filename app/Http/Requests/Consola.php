<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class HotelDataValidator extends FormRequest
{
    /**
     * السماح بمرور الطلب (بما أن الحماية مدارة عبر الـ Middleware والـ Sanctum)
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * شروط التحقق الخاصة ببيانات الفندق بناءً على الجداول في مشروعك
     */
    public function rules(): bool|array
    {
        // جلب معرف الفندق الحالي في حالة التعديل لتجنب مشاكل الـ unique
        $hotelId = $this->route('hotel');

        return [
            'hotel_name'    => 'required|string|max:100',
            'hotel_account' => 'required|string|max:100|unique:hotels,hotel_account,' . $hotelId,
            'location'      => 'required|string|max:150',
            'hotel_status'  => 'required|string|max:50',
            'user_id'       => 'required|integer|exists:users,id',
        ];
    }
}
