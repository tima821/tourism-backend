// src/services/transportManagerService.js
import api from './api';

const getTransportCompanyId = () => {
  const info = JSON.parse(localStorage.getItem('transport_info') || '{}');
  return info.id || null;
};

const transportManagerService = {
  login: (email, password) => api.post('/transport/login', { email, password }),

  getProfile: async () => {
    const id = getTransportCompanyId();
    if (!id) throw new Error('معرف الشركة غير موجود');
    return api.get(`/transport-companies/${id}`);
  },

  getNotifications: () => api.get('/transport/trips', { params: { status: 'pending' } }),

  getBookings: () => api.get('/transport/trips', { params: { status: 'accepted,rejected' } }),

  respondToBooking: (bookingId, status, rejectReason = null) => {
    const endpoint = status === 'accepted'
      ? `/transport/trips/${bookingId}/accept`
      : `/transport/trips/${bookingId}/reject`;
    const data = status === 'rejected' && rejectReason ? { reject_reason: rejectReason } : {};
    return api.put(endpoint, data);
  },
};
export default transportManagerService;