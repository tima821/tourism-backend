<?php

namespace App\Http\Controllers;

use App\Models\TransportCompany;
use Illuminate\Http\JsonResponse;
// قمنا باستدعاء ملف الفلديشن هنا وسنقوم بإنشائه في الخطوة التالية
use App\Http\Requests\TransportDataValidator;

class TransitProviderController extends Controller
{
    /**
     * 1. عرض قائمة جميع شركات النقل
     */
    public function index(): JsonResponse
    {
        // استخدام العلاقة المخصصة registrantAccount التي أنشأناها في الموديل
        $transitCompanies = TransportCompany::with('registrantAccount')->get();

        return response()->json([
            'status'  => true,
            'message' => 'تم جلب بيانات شركات النقل بنجاح',
            'data'    => $transitCompanies
        ], 200);
    }

    /**
     * 2. إضافة شركة نقل جديدة
     */
    public function store(TransportDataValidator $request): JsonResponse
    {
        // البيانات الممررة هنا ستكون مفحوصة وجاهزة بفضل الكلاس المنفصل
        $newTransit = TransportCompany::create($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم تسجيل شركة النقل بنجاح',
            'data'    => $newTransit
        ], 201);
    }

    /**
     * 3. عرض تفاصيل شركة نقل محددة
     */
    public function show(TransportCompany $transportCompany): JsonResponse
    {
        return response()->json([
            'status' => true,
            'data'   => $transportCompany->load('registrantAccount')
        ], 200);
    }

    /**
     * 4. تعديل بيانات شركة نقل موجودة
     */
    public function update(TransportDataValidator $request, TransportCompany $transportCompany): JsonResponse
    {
        $transportCompany->update($request->validated());

        return response()->json([
            'status'  => true,
            'message' => 'تم تحديث بيانات الشركة بنجاح',
            'data'    => $transportCompany
        ], 200);
    }

    /**
     * 5. حذف شركة نقل من النظام
     */
    public function destroy(TransportCompany $transportCompany): JsonResponse
    {
        $transportCompany->delete();

        return response()->json([
            'status'  => true,
            'message' => 'تم حذف شركة النقل من قاعدة البيانات'
        ], 200);
    }



    /**
     * جلب الرحلات الخاصة بشركة نقل محددة لعرضها في الداشبورد
     */
    public function getCompanyTrips($id)
    {
        // استخدام with('trips') يجلب الشركة مع جميع رحلاتها المرتبطة بفضل العلاقة التي أنشأناها
        $company = TransportCompany::with('trips')->find($id);

        if (!$company) {
            return response()->json([
                'status' => false,
                'message' => 'شركة النقل غير موجودة'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'message' => 'تم جلب رحلات الشركة بنجاح',
            'data' => $company
        ], 200);
    }
}
