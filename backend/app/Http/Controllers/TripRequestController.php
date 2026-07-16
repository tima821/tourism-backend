<?php

namespace App\Http\Controllers;

use App\Models\TripRequest;
use App\Http\Requests\StoreTripRequestRequest;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TripRequestController extends Controller
{
    public function getRequestTypes(): JsonResponse
    {
        return response()->json([
            'status' => true,
            'data'   => ['خاصة', 'عامة'],
        ], 200);
    }

    public function store(StoreTripRequestRequest $request): JsonResponse
    {
        $tripRequest = TripRequest::create([
            ...$request->validated(),
            'user_id'        => Auth::id(),
            'request_status' => 'pending',
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'تم إرسال طلب الرحلة بنجاح',
            'data'    => $tripRequest,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $tripRequest = TripRequest::find($id);

        if (!$tripRequest) {
            return response()->json([
                'status'  => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        if ($tripRequest->request_type === 'خاصة' && $tripRequest->user_id !== Auth::user()->id) {
            return response()->json([
                'status'  => false,
                'message' => 'غير مصرح لك بعرض هذا الطلب',
            ], 403);
        }

        return response()->json([
            'status' => true,
            'data'   => $tripRequest,
        ], 200);
    }

    public function myRequests(): JsonResponse
    {
        $tripRequests = TripRequest::where('user_id', Auth::id())->get();

        return response()->json([
            'status' => true,
            'data'   => $tripRequests,
        ], 200);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
{
    // 1. ابحث عن الطلب
    $tripRequest = TripRequest::find($id);

    if (!$tripRequest) {
        return response()->json([
            'status'  => false,
            'message' => 'الطلب غير موجود',
        ], 404);
    }

    // 2. تحقق أن الحالة صحيحة
    $newStatus = $request->input('request_status');

    if (!in_array($newStatus, ['pending', 'accepted', 'rejected'])) {
        return response()->json([
            'status'  => false,
            'message' => 'الحالة غير صحيحة',
        ], 422);
    }

    // 3. حدث الحالة
    $tripRequest->update(['request_status' => $newStatus]);

    // 4. إذا قبل الأدمن الطلب → أنشئ رحلة جديدة تلقائياً
    if ($newStatus === 'accepted') {
        Trip::create([
            'trip_type'          => $tripRequest->request_type,
            'start_time'         => now()->addDays(7),
            'end_time'           => now()->addDays(14),
            'booking_start_date' => now(),
            'booking_end_date'   => now()->addDays(6),
            'available_seats'    => $tripRequest->seats_count,
            'total_seats'        => $tripRequest->seats_count,
            'trip_cost'          => 0,
        ]);
    }

    // 5. رسالة على حسب الحالة
    $message = match($newStatus) {
        'accepted' => 'تم قبول الطلب وإنشاء رحلة جديدة بنجاح',
        'rejected' => 'تم رفض الطلب',
        default    => 'تم تحديث حالة الطلب',
    };

    return response()->json([
        'status'  => true,
        'message' => $message,
        'data'    => $tripRequest,
    ], 200);
}
}
