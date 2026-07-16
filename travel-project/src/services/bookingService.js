import api from "../api/axios";

const bookingService = {
  // ✅ عدلنا هون — من /bookings لـ /my-bookings
  getAllBookings: async (filters = {}) => {
    try {
      const response = await api.get("/my-bookings", { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // لا يوجد GET /bookings/{id} في الباك. نجلب حجوزات المستخدم الحالي
  // ونبحث عن الحجز المطلوب فيها بدلاً من استدعاء مسار غير موجود.
  getBookingById: async (id) => {
    try {
      const response = await api.get("/my-bookings");
      const bookings = response.data?.data || [];
      const booking = bookings.find((b) => String(b.id) === String(id));
      return { status: true, data: booking };
    } catch (error) {
      throw error;
    }
  },

  // لا يوجد GET /trips/{tripId}/bookings في الباك. حجوزات رحلة معيّنة
  // تأتي مرفقة مع الرحلة نفسها عبر GET /trips/{tripId} (العلاقة bookings).
  getTripBookings: async (tripId) => {
    try {
      const response = await api.get(`/trips/${tripId}`);
      const trip = response.data?.data || response.data;
      return { status: true, data: trip?.bookings || [] };
    } catch (error) {
      throw error;
    }
  },

  createBooking: async (bookingData) => {
    try {
      const response = await api.post("/bookings", bookingData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateBooking: async (id, bookingData) => {
    try {
      const response = await api.put(`/bookings/${id}`, bookingData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteBooking: async (id) => {
    try {
      const response = await api.delete(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateBookingStatus: async (id, status) => {
    try {
      const response = await api.patch(`/bookings/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ✅ عدلنا هون — من /bookings لـ /my-bookings
  searchBookings: async (query, filters = {}) => {
    try {
      const response = await api.get("/my-bookings", {
        params: { search: query, ...filters },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createPayment: async (paymentData) => {
    try {
      const response = await api.post("/payments/pay", paymentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateTripRequestStatus: async (requestId, status, rejectReason = null) => {
    try {
      const payload = { request_status: status };
      if (rejectReason) payload.reject_reason = rejectReason;
      const response = await api.put(`/trip-requests/${requestId}/status`, payload);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default bookingService;