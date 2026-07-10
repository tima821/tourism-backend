<?php

namespace App\Http\Controllers;

// أعدنا تسمية الموديل هنا برمجياً لتجنب التعارض مع كلاس Route الخاص بلارافيل
use App\Models\Route as TravelRoute;
use App\Http\Requests\TravelPathValidator;
use Illuminate\Http\JsonResponse;

class ItineraryManagerController extends Controller
{
    /**
     * 1. عرض جميع المسارات المتاحة
     */
    public function index(): JsonResponse
    {
        $allPathways = TravelRoute::all();

        return response()->json([
            'status'  => true,
            'message' => 'تم جلب جميع المسارات بنجاح',
            'data'    => $allPathways
        ], 200);
    }

    /**
     * 2. إضافة مسار جديد
     */
    public function store(TravelPathValidator $request): JsonResponse
    {
        $newPathway = TravelRoute::create($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم إضافة المسار بنجاح',
            'data'    => $newPathway
        ], 201);
    }

    /**
     * 3. عرض تفاصيل مسار محدد
     */
    public function show(TravelRoute $travelRoute): JsonResponse
    {
        return response()->json([
            'status' => true,
            'data'   => $travelRoute
        ], 200);
    }

    /**
     * 4. تعديل مسار موجود
     */
    public function update(TravelPathValidator $request, TravelRoute $travelRoute): JsonResponse
    {
        $travelRoute->update($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم تحديث بيانات المسار بنجاح',
            'data'    => $travelRoute
        ], 200);
    }

    /**
     * 5. حذف مسار
     */
    public function destroy(TravelRoute $travelRoute): JsonResponse
    {
        $travelRoute->delete();

        return response()->json([
            'status'  => true,
            'message' => 'تم حذف المسار من النظام'
        ], 200);
    }
}
