<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Trip;
use App\Http\Requests\StoreBookingRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    public function getBookingTypes(): JsonResponse
    {
        return response()->json([
            'status' => true,
            'data'   => ['فردي', 'جماعي'],
        ], 200);
    }

   public function store(StoreBookingRequest $request): JsonResponse
{
    $user = Auth::user();

    if (!$user) {
        return response()->json([
            'status'  => false,
            'message' => 'يجب تسجيل الدخول أولاً',
        ], 401);
    }

    try {
        $booking = DB::transaction(function () use ($request, $user) {

            // 1. اقفلي الصف — لا أحد يقدر يقرأه في نفس الوقت
            $trip = Trip::lockForUpdate()->find($request->trip_id);

            // 2. تحققي إذا الرحلة موجودة
            if (!$trip) {
                throw new \Exception('الرحلة غير موجودة', 404);
            }

            // 3. تحققي من المقاعد المتاحة
            if ($trip->available_seats < $request->seats_count) {
                throw new \Exception('لا توجد مقاعد كافية', 422);
            }

            // 4. أنشئي الحجز
            $booking = Booking::create([
                ...$request->validated(),
                'user_id'        => $user->id,
                'booking_price'  => $trip->trip_cost,
                'booking_status' => 'pending',
            ]);

            // 5. قللي المقاعد المتاحة
            $trip->decrement('available_seats', $request->seats_count);

            return $booking;
        });

        return response()->json([
            'status'  => true,
            'message' => 'تم إنشاء الحجز بنجاح',
            'data'    => $booking,
        ], 201);

    } catch (\Exception $e) {
        return response()->json([
            'status'  => false,
            'message' => $e->getMessage(),
        ], $e->getCode() ?: 500);
    }
}
    public function myBookings(): JsonResponse
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'status'  => false,
                'message' => 'يجب تسجيل الدخول أولاً',
            ], 401);
        }

        $bookings = Booking::where('user_id', $user->id)
            ->with('trip')
            ->get();

        return response()->json([
            'status' => true,
            'data'   => $bookings,
        ], 200);
    }
}
