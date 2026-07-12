<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Trip;
use App\Http\Requests\StoreBookingRequest;
use App\Notifications\BookingCreatedNotification;
use App\Notifications\BookingStatusNotification;
use App\Events\BookingCreatedEvent;
use App\Events\BookingStatusUpdatedEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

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
        $user->notify(new BookingCreatedNotification($booking));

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
        $booking->user->notify(new BookingStatusNotification($booking, $request->status));

        // إشعار لحظي للـ Frontend
        broadcast(new BookingStatusUpdatedEvent($booking, $request->status))->toOthers();

        return response()->json([
            'status'  => true,
            'message' => $request->status === 'accepted' ? 'تم قبول الحجز' : 'تم رفض الحجز',
            'data'    => $booking,
        ], 200);
    }
}
