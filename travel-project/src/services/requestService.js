// src/services/requestService.js
import api from './api';

const requestService = {
  // جلب جميع المستخدمين (يمكن فلترة حسب الدور)
  getAllUsers: (params = {}) => api.get('/users', { params }),
  
  // تحديث حالة مستخدم (تفعيل/تعطيل)
  toggleUserStatus: (userId, status) => api.patch(`/users/${userId}/status`, { status }),
  
  // جلب طلبات مستخدم معين (باستخدام user_id في الفلتر)
  getUserRequests: (userId, params = {}) => 
    api.get('/trip-requests', { params: { user_id: userId, ...params } }),
  
  // جلب جميع طلبات الرحلات (للمدير)
  getAllRequests: (params = {}) => api.get('/trip-requests', { params }),
  
  // ✅ تحديث حالة طلب (قبول/رفض) - باستخدام PUT و request_status
  updateRequestStatus: (id, status, rejectReason = null) => {
    const payload = { request_status: status };
    if (rejectReason) payload.reject_reason = rejectReason;
    return api.put(`/trip-requests/${id}/status`, payload);
  },
  
  // حذف طلب
  deleteRequest: (id) => api.delete(`/trip-requests/${id}`),
};

export default requestService;