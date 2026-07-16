// src/services/travelPathService.js
import api from './api';

const travelPathService = {
  // جلب كل المسارات (مع إمكانية التصفية)
  getAll: async (params = {}) => {
    const response = await api.get('/travel-paths', { params });
    return response.data;
  },

  // جلب مسار واحد
  getById: async (id) => {
    const response = await api.get(`/travel-paths/${id}`);
    return response.data;
  },

  // إنشاء مسار جديد
  create: async (data) => {
    const response = await api.post('/travel-paths', data);
    return response.data;
  },

  // تحديث مسار
  update: async (id, data) => {
    const response = await api.put(`/travel-paths/${id}`, data);
    return response.data;
  },

  // حذف مسار
  delete: async (id) => {
    const response = await api.delete(`/travel-paths/${id}`);
    return response.data;
  },
};

export default travelPathService;