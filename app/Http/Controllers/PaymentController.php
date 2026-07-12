<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Booking;
use App\Events\PaymentCompletedEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function pay(Request $request): JsonResponse
    {
        $request->validate([
            'booking_id'     => 'required|integer|exists:bookings,id',
            'payment_method' => 'required|string|in:شام كاش',
        ]);

        $booking = Booking::find($request->booking_id);

        // التحقق إن الحجز تاع المستخدم الحالي
        if ($booking->user_id !== Auth::user()->id) {
            return response()->json([
                'status'  => false,
                'message' => 'غير مصرح لك بالدفع لهذا الحجز',
            ], 403);
        }

        // التحقق إن الحجز مقبول قبل الدفع
        if ($booking->booking_status !== 'accepted') {
            return response()->json([
                'status'  => false,
                'message' => 'لا يمكن الدفع إلا بعد قبول الحجز',
            ], 400);
        }

        // إنشاء رقم عملية فريد
        $transactionId = 'SC-' . strtoupper(Str::random(10));

        // تسجيل الدفع
        $payment = Payment::create([
            'booking_id'     => $booking->id,
            'user_id'        => Auth::user()->id,
            'amount'         => $booking->booking_price,
            'payment_method' => $request->payment_method,
            'payment_status' => 'completed',
            'transaction_id' => $transactionId,
            'paid_at'        => now(),
        ]);

        // تحديث حالة الحجز لـ paid
        $booking->update(['booking_status' => 'paid']);

        // إشعار لحظي للـ Frontend
        broadcast(new PaymentCompletedEvent($payment))->toOthers();

        return response()->json([
            'status'  => true,
            'message' => 'تم الدفع بنجاح عبر شام كاش',
            'data'    => [
                'transaction_id' => $transactionId,
                'amount'         => $payment->amount,
                'payment_method' => $payment->payment_method,
                'paid_at'        => $payment->paid_at,
                'booking_status' => 'paid',
            ],
        ], 200);
    }

    public function myPayments(): JsonResponse
    {
        $payments = Payment::where('user_id', Auth::user()->id)
            ->with('booking')
            ->get();

        return response()->json([
            'status' => true,
            'data'   => $payments,
        ], 200);
    }
}
