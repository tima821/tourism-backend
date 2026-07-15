<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Trip;
use App\Http\Requests\StoreBookingRequest;
use App\Notifications\BookingCreatedNotification;
use App\Notifications\BookingStatusNotification;
use App\Events\BookingCreatedEvent;
use App\Events\BookingStatusUpdatedEvent;
use App\Http\Requests\UpdateBookingRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Notification;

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
        $trip = Trip::find($request->trip_id);

        if (!$trip) {
            return response()->json([
                'status'  => false,
                'message' => 'الرحلة غير موجودة',
            ], 404);
        }

        $user = Auth::user();

        $booking = Booking::create([
            ...$request->validated(),
            'user_id'        => $user->id,
            'booking_price'  => $trip->trip_cost,
            'booking_status' => 'pending',
        ]);

        // إشعار بالإيميل والـ DB
        Notification::send($user, new BookingCreatedNotification($booking));

        // إشعار لحظي للـ Frontend
        broadcast(new BookingCreatedEvent($booking))->toOthers();

        return response()->json([
            'status'  => true,
            'message' => 'تم إنشاء الحجز بنجاح',
            'data'    => $booking,
        ], 201);
    }

    public function myBookings(): JsonResponse
    {
        $bookings = Booking::where('user_id', Auth::user()->id)
            ->with('trip')
            ->get();

        return response()->json([
            'status' => true,
            'data'   => $bookings,
        ], 200);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|string|in:accepted,rejected',
        ]);

        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'status'  => false,
                'message' => 'الحجز غير موجود',
            ], 404);
        }

        $booking->update(['booking_status' => $request->status]);

        // إشعار بالإيميل والـ DB
        Notification::send($booking->user, new BookingStatusNotification($booking, $request->status));

        // إشعار لحظي للـ Frontend
        broadcast(new BookingStatusUpdatedEvent($booking, $request->status))->toOthers();

        return response()->json([
            'status'  => true,
            'message' => $request->status === 'accepted' ? 'تم قبول الحجز' : 'تم رفض الحجز',
            'data'    => $booking,
        ], 200);
    }
    public function update(UpdateBookingRequest $request, int $id): JsonResponse
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'status'  => false,
                'message' => 'الحجز غير موجود',
            ], 404);
        }

        if ($booking->user_id !== Auth::user()->id) {
            return response()->json([
                'status'  => false,
                'message' => 'غير مصرح لك بتعديل هذا الحجز',
            ], 403);
        }

        $booking->update($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم تعديل الحجز بنجاح',
            'data'    => $booking,
        ], 200);
    }
    public function destroy(int $id): JsonResponse
    {
        $booking = Booking::with('trip')->find($id);

        if (!$booking) {
            return response()->json([
                'status'  => false,
                'message' => 'الحجز غير موجود',
            ], 404);
        }

        // 1. نتحقق أولاً: هل الحجز لك أصلاً؟
        if ($booking->user_id !== Auth::user()->id) {
            return response()->json([
                'status'  => false,
                'message' => 'غير مصرح لك بحذف هذا الحجز',
            ], 403);
        }

        // 2. إذا كان لك، نرى الآن هل هو مدفوع؟
        if ($booking->booking_status === 'paid') {
            return response()->json([
                'status'  => false,
                'message' => 'لا يمكن حذف حجز مدفوع، يرجى التواصل مع الدعم الفني لاسترجاع الأموال',
            ], 422);
        }

        // 3. إذا لم يكن مدفوعاً، نرى هل الوقت يسمح؟
        if ($booking->trip->start_time <= now()->addDay()) {
            return response()->json([
                'status'  => false,
                'message' => 'لا يمكن حذف الحجز قبل يوم من الرحلة',
            ], 422);
        }

        $booking->delete();

        return response()->json([
            'status'  => true,
            'message' => 'تم حذف الحجز بنجاح',
        ], 200);
    }
}
