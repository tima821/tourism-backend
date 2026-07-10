<?php

use Illuminate\Http\Request;

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TripController;


use App\Http\Controllers\HotelManagementController;

use App\Http\Controllers\TransitProviderController; //

use App\Http\Controllers\ItineraryManagerController;


/*
|--------------------------------------------------------------------------
| المسارات العامة (Public Routes)
|--------------------------------------------------------------------------
| متاحة للجميع (الزوار والمسافرين) لتصفح الرحلات
*/
Route::get('/trips', [TripController::class, 'index']); // عرض كل الرحلات
Route::get('/trips/{id}', [TripController::class, 'show']); // عرض تفاصيل رحلة واحدة


/*
|--------------------------------------------------------------------------
| المسارات المحمية (Protected Routes)
|--------------------------------------------------------------------------
| تتطلب تسجيل دخول عبر Sanctum. هنا نضع عمليات الإدارة
*/
Route::middleware('auth:sanctum')->group(function () {

    // مسارات إدارة الرحلات (خاصة بالمدير)
    Route::post('/trips', [TripController::class, 'store']);      // إنشاء
    Route::put('/trips/{id}', [TripController::class, 'update']);   // تعديل
    Route::delete('/trips/{id}', [TripController::class, 'destroy']); // حذف

    // جلب بيانات المستخدم المسجل حالياً
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
})->middleware('auth:sanctum');

//Route::get('/user', function (Request $request) {
 //   return $request->user();
//})->middleware('auth:sanctum');






/*
|--------------------------------------------------------------------------
| (Public Routes) المسارات العامة
|--------------------------------------------------------------------------
|
| متاحة للجميع (الزوار والمسافرين) لتصفح الفنادق
*/
Route::get('/lodgings', [HotelManagementController::class, 'index']); // عرض كل الفنادق
Route::get('/lodgings/{hotel}', [HotelManagementController::class, 'show']); // عرض تفاصيل فندق واحد


/*
|--------------------------------------------------------------------------
| (Protected Routes) المسارات المحمية
|--------------------------------------------------------------------------
|
| هنا نضع عمليات الإدارة. تتطلب تسجيل دخول عبر Sanctum (خاصة بالمدير)
*/
Route::middleware('auth:sanctum')->group(function () {

    // مسارات إدارة الفنادق
    Route::post('/lodgings', [HotelManagementController::class, 'store']);             // إنشاء
    Route::put('/lodgings/{hotel}', [HotelManagementController::class, 'update']);     // تعديل
    Route::delete('/lodgings/{hotel}', [HotelManagementController::class, 'destroy']); // حذف

    // مسار جلب بيانات المستخدم المسجل حالياً
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});








// استدعاء كونترولر شركات النقل

/*
|--------------------------------------------------------------------------
| (Public Routes) المسارات العامة
|--------------------------------------------------------------------------
|
| متاحة للجميع (الزوار والمسافرين) لتصفح البيانات
*/

// مسارات الفنادق العامة
Route::get('/lodgings', [HotelManagementController::class, 'index']);
Route::get('/lodgings/{hotel}', [HotelManagementController::class, 'show']);

// مسارات شركات النقل العامة
Route::get('/transit-providers', [TransitProviderController::class, 'index']);
Route::get('/transit-providers/{transport_company}', [TransitProviderController::class, 'show']);


/*
|--------------------------------------------------------------------------
| (Protected Routes) المسارات المحمية
|--------------------------------------------------------------------------
|
| هنا نضع عمليات الإدارة. تتطلب تسجيل دخول عبر Sanctum (خاصة بالمدير)
*/
Route::middleware('auth:sanctum')->group(function () {

    // مسارات إدارة الرحلات (التي قمت بإنجازها سابقاً)
    // Route::post('/trips', [TripController::class, 'store']);
    // Route::put('/trips/{id}', [TripController::class, 'update']);
    // Route::delete('/trips/{id}', [TripController::class, 'destroy']);

    // ==========================================
    // مسارات إدارة الفنادق
    // ==========================================
    Route::post('/lodgings', [HotelManagementController::class, 'store']);
    Route::put('/lodgings/{hotel}', [HotelManagementController::class, 'update']);
    Route::delete('/lodgings/{hotel}', [HotelManagementController::class, 'destroy']);

    // ==========================================
    // مسارات إدارة شركات النقل
    // ==========================================
    Route::post('/transit-providers', [TransitProviderController::class, 'store']);             // إنشاء شركة نقل
    Route::put('/transit-providers/{transport_company}', [TransitProviderController::class, 'update']);     // تعديل شركة نقل
    Route::delete('/transit-providers/{transport_company}', [TransitProviderController::class, 'destroy']); // حذف شركة نقل

    // مسار جلب بيانات المستخدم المسجل حالياً
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});


// ==========================================
    // مسارات إدارة خطوط سير الرحلات (المسارات)
    // ==========================================
    Route::get('/travel-paths', [ItineraryManagerController::class, 'index']);               // عرض الكل
    Route::get('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'show']);  // عرض تفاصيل مسار
    Route::post('/travel-paths', [ItineraryManagerController::class, 'store']);              // إضافة مسار
    Route::put('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'update']);// تعديل مسار
    Route::delete('/travel-paths/{travelRoute}', [ItineraryManagerController::class, 'destroy']); // حذف مسار



