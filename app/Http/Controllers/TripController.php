<?php

namespace App\Http\Controllers;

use App\Models\Trip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TripController extends Controller
{
    // جلب كل الرحلات
    public function index()
    {
        // جلب الرحلات مرتبة من الأحدث للأقدم لسهولة العرض في الداش بورد
        return response()->json(Trip::latest()->get(), 200);
    }

    // إنشاء رحلة جديدة
    public function store(Request $request)
    {
        // التحقق من البيانات لضمان دقة التنفيذ
        $validator = Validator::make($request->all(), [
            'trip_type' => 'required|string|max:50',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
            'booking_start_date' => 'required|date',
            'booking_end_date' => 'required|date|after:booking_start_date',
            'available_seats' => 'required|integer|min:0',
            'total_seats' => 'required|integer|min:1',
            'trip_cost' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $trip = Trip::create($request->all());

        // هنا يمكنك لاحقاً إضافة منطق إرسال الإشعارات للشركات

        return response()->json([
            'message' => 'تم إنشاء الرحلة بنجاح',
            'data' => $trip
        ], 201);
    }

    // تعديل رحلة
    public function update(Request $request, $id)
    {
        $trip = Trip::find($id);

        if (!$trip) {
            return response()->json(['message' => 'عذراً، الرحلة غير موجودة'], 404);
        }

        // ملاحظة: يمكنك إضافة نفس الـ Validation هنا أيضاً
        $trip->update($request->all());

        return response()->json([
            'message' => 'تم تحديث بيانات الرحلة بنجاح',
            'data' => $trip
        ], 200);
    }

    // حذف رحلة
    public function destroy($id)
    {
        $trip = Trip::find($id);

        if (!$trip) {
            return response()->json(['message' => 'الرحلة التي تحاول حذفها غير موجودة'], 404);
        }

        $trip->delete();

        return response()->json(['message' => 'تم حذف الرحلة بنجاح من النظام'], 200);
    }
// جلب تفاصيل رحلة واحدة فقط بناءً على رقمها
public function show($id)
{
    $trip = Trip::find($id);

    if (!$trip) {
        return response()->json(['message' => 'عذراً، هذه الرحلة غير موجودة'], 404);
    }

    return response()->json($trip, 200);
}


}
