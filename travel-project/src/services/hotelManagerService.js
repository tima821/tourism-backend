// src/services/hotelManagerService.js
import api from './api';

/**
 * استخراج معرف الفندق من التخزين المحلي
 */
const getHotelId = () => {
  const info = JSON.parse(localStorage.getItem('hotel_info') || '{}');
  return info.id || null;
};

const hotelManagerService = {
  /**
   * تسجيل دخول مدير الفندق
   * @param {string} email
   * @param {string} password
   * @returns {Promise}
   */
  login: (email, password) => api.post('/hotel/login', { email, password }),

  /**
   * جلب بيانات ملف الفندق
   * @returns {Promise}
   */
  getProfile: async () => {
    const id = getHotelId();
    if (!id) throw new Error('معرف الفندق غير موجود');
    return api.get(`/hotels/${id}`);
  },

  /**
   * جلب طلبات الحجز المعلّقة (الإشعارات)
   * @returns {Promise}
   */
  getNotifications: () => api.get('/hotel/trips', { params: { status: 'pending' } }),

  /**
   * جلب سجل الحجوزات (المقبولة والمرفوضة)
   * @returns {Promise}
   */
  getBookings: () => api.get('/hotel/trips', { params: { status: 'accepted,rejected' } }),

  /**
   * الرد على طلب حجز (قبول أو رفض)
   * @param {number} bookingId
   * @param {string} status 'accepted' أو 'rejected'
   * @param {string|null} rejectReason سبب الرفض (اختياري)
   * @returns {Promise}
   */
  respondToBooking: (bookingId, status, rejectReason = null) => {
    const endpoint = status === 'accepted'
      ? `/hotel/trips/${bookingId}/accept`
      : `/hotel/trips/${bookingId}/reject`;
    const data = status === 'rejected' && rejectReason ? { reject_reason: rejectReason } : {};
    return api.put(endpoint, data);
  },
};

export default hotelManagerService;


// // // src/services/hotelManagerService.js
// // import api from './api';

// // const hotelManagerService = {
// //   login: (email, password) => api.post('/hotel/login', { email, password }),
// //   getNotifications: () => api.get('/hotel/notifications'),
// //   getBookings: () => api.get('/hotel/bookings'),
// //   respondToBooking: (bookingId, status, rejectReason = null) => 
// //     api.post(`/hotel/booking/${bookingId}/respond`, { status, reject_reason: rejectReason }),
// //   getProfile: () => api.get('/hotel/profile'),
// // };

// // export default hotelManagerService;



// // src/services/hotelManagerService.js
// import api from './api';

// const hotelManagerService = {
//   /**
//    * تسجيل دخول مدير الفندق
//    * @param {string} email
//    * @param {string} password
//    * @returns {Promise}
//    */
//   login: (email, password) => api.post('/hotel/login', { email, password }),

//   /**
//    * جلب جميع الإشعارات (طلبات الحجز الجديدة)
//    * @returns {Promise}
//    */
//   getNotifications: () => api.get('/hotel/notifications'),

//   /**
//    * جلب جميع الحجوزات السابقة (المقبولة والمرفوضة)
//    * @returns {Promise}
//    */
//   getBookings: () => api.get('/hotel/bookings'),

//   /**
//    * الرد على طلب حجز (قبول أو رفض)
//    * @param {number} bookingId
//    * @param {string} status 'accepted' أو 'rejected'
//    * @param {string|null} rejectReason سبب الرفض (اختياري)
//    * @returns {Promise}
//    */
//   respondToBooking: (bookingId, status, rejectReason = null) =>
//     api.post(`/hotel/booking/${bookingId}/respond`, { status, reject_reason: rejectReason }),

//   /**
//    * جلب بيانات ملف الفندق
//    * @returns {Promise}
//    */
//   getProfile: () => api.get('/hotel/profile'),
// };

// export default hotelManagerService;