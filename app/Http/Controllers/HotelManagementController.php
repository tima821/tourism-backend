<?php

namespace App\Http\Controllers;

use App\Models\Hotel;
use App\Http\Requests\HotelDataValidator;
use Illuminate\Http\JsonResponse;
use App\Models\Trip;

class HotelManagementController extends Controller
{
    /**
     * 1. عرض قائمة جميع الفنادق المسجلة
     */
    public function index(): JsonResponse
    {
        // جلب الفنادق مع بيانات المدير المرتبط بها باستخدام العلاقة التي أنشأناها
        $allHotels = Hotel::with('creatorAccount')->get();

        return response()->json([
            'status'  => true,
            'message' => 'تم جلب سجلات الفنادق بنجاح',
            'data'    => $allHotels
        ], 200);
    }

    /**
     * 2. إضافة فندق جديد في قاعدة البيانات
     */
    public function store(HotelDataValidator $request): JsonResponse
    {
        // البيانات الممررة هنا تم التحقق منها تلقائياً عبر كلاس HotelDataValidator
        $newHotel = Hotel::create($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم إدراج الفندق بنجاح في النظام',
            'data'    => $newHotel
        ], 201);
    }

    /**
     * 3. عرض تفاصيل فندق محدد
     */
    public function show(Hotel $hotel): JsonResponse
    {
        return response()->json([
            'status' => true,
            'data'   => $hotel->load('creatorAccount')
        ], 200);
    }

    /**
     * 4. تعديل بيانات فندق موجود مسبقاً
     */
    public function update(HotelDataValidator $request, Hotel $hotel): JsonResponse
    {
        // تحديث البيانات بالاعتماد على الفلديشن المفصول
        $hotel->update($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم تحديث بيانات الفندق بنجاح',
            'data'    => $hotel
        ], 200);
    }

    /**
     * 5. حذف فندق من النظام
     */
    public function destroy(Hotel $hotel): JsonResponse
    {
        $hotel->delete();

        return response()->json([
            'status'  => true,
            'message' => 'تم حذف الفندق وإلغاء قيوده من قاعدة البيانات'
        ], 200);
    }




    /**
     * قبول الرحلة
     */
    public function acceptTrip($tripId)
    {
        // نستخدم موديل Trip الموجود لديك
        $trip = Trip::find($tripId);

        if (!$trip) {
            return response()->json(['status' => false, 'message' => 'الرحلة غير موجودة'], 404);
        }

        // تحديث حالة الطلب إلى مقبول
        $trip->status = 'accepted';
        $trip->save();

        return response()->json(['status' => true, 'message' => 'تم قبول الرحلة بنجاح', 'data' => $trip]);
    }

    /**
     * رفض الرحلة
     */
    public function rejectTrip($tripId)
    {
        $trip = Trip::find($tripId);

        if (!$trip) {
            return response()->json(['status' => false, 'message' => 'الرحلة غير موجودة'], 404);
        }

        // تحديث حالة الطلب إلى مرفوض
        $trip->status = 'rejected';
        $trip->save();

        return response()->json(['status' => true, 'message' => 'تم رفض الرحلة', 'data' => $trip]);
    }

}
