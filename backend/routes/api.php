<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\TripController;
use App\Http\Controllers\TripRequestController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\HotelManagementController;
use App\Http\Controllers\TransitProviderController;
use App\Http\Controllers\ItineraryManagerController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// مسارات الرحلات العامة
Route::get('/trips/details', [TripController::class, 'indexWithDetails']);
Route::apiResource('trips', TripController::class);

// مسارات الفنادق العامة
Route::get('/lodgings', [HotelManagementController::class, 'index']);
Route::get('/lodgings/{hotel}', [HotelManagementController::class, 'show']);

// مسارات شركات النقل العامة
Route::get('/transit-providers', [TransitProviderController::class, 'index']);
Route::get('/transit-providers/{transport_company}', [TransitProviderController::class, 'show']);

// مسارات المسارات العامة
Route::get('/travel-paths', [ItineraryManagerController::class, 'index']);
Route::get('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'show']);

// مسارات المصادقة
Route::post('register', [AuthController::class, 'register']);
Route::post('verify-account', [AuthController::class, 'verifyAccount']);
Route::post('login', [AuthController::class, 'login']);
Route::post('forget-password', [AuthController::class, 'forgetPassword']);
Route::post('verify-code', [AuthController::class, 'verifyCode']);
Route::post('reset-password', [AuthController::class, 'resetPassword']);

// خيارات عامة
Route::get('trip-request-types', [TripRequestController::class, 'getRequestTypes']);
Route::get('booking-types', [BookingController::class, 'getBookingTypes']);

// مسارات المستخدم
Route::get('user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// مسارات محمية
Route::middleware('auth:sanctum')->group(function () {
    Route::get('profile', [AuthController::class, 'profile']);
    Route::post('logout', [AuthController::class, 'logout']);

    // مسارات طلبات الرحلات
    Route::post('trip-requests', [TripRequestController::class, 'store']);
    Route::get('trip-requests/{id}', [TripRequestController::class, 'show']);
    Route::get('my-trip-requests', [TripRequestController::class, 'myRequests']);
    Route::put('trip-requests/{id}/status', [TripRequestController::class, 'updateStatus']);
    Route::put('trip-requests/{id}', [TripRequestController::class, 'update']);       // ✅
    Route::delete('trip-requests/{id}', [TripRequestController::class, 'destroy']);   // ✅

    // مسارات الحجوزات
    Route::post('bookings', [BookingController::class, 'store']);
    Route::get('my-bookings', [BookingController::class, 'myBookings']);
    Route::patch('bookings/{id}/status', [BookingController::class, 'updateStatus']);
    Route::put('bookings/{id}', [BookingController::class, 'update']);
    Route::delete('bookings/{id}', [BookingController::class, 'destroy']);

    // مسارات الدفع
    Route::post('payments/pay', [PaymentController::class, 'pay']);
    Route::get('my-payments', [PaymentController::class, 'myPayments']);

    // مسارات إدارة الفنادق
    Route::post('/lodgings', [HotelManagementController::class, 'store']);
    Route::put('/lodgings/{hotel}', [HotelManagementController::class, 'update']);
    Route::delete('/lodgings/{hotel}', [HotelManagementController::class, 'destroy']);

    // مسارات إدارة شركات النقل
    Route::post('/transit-providers', [TransitProviderController::class, 'store']);
    Route::put('/transit-providers/{transportCompany}', [TransitProviderController::class, 'update']);
    Route::delete('/transit-providers/{transportCompany}', [TransitProviderController::class, 'destroy']);
    // مسارات إدارة خطوط السير
    Route::post('/travel-paths', [ItineraryManagerController::class, 'store']);
    Route::put('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'update']);
    Route::delete('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'destroy']);

    // مسارات قبول/رفض الرحلة
    Route::put('/trips/{trip}/accept', [TripController::class, 'acceptTrip']);
    Route::put('/trips/{trip}/reject', [TripController::class, 'rejectTrip']);
});
