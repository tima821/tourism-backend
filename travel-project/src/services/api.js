// src/services/api.js
// ملف موحّد يعيد تصدير نفس نسخة axios المُعدّة في src/api/axios.js
// حتى تعمل كل الملفات التي تستورد api عبر "./api" (مثل transportManagerService.js,
// hotelService.js, hotelManagerService.js, requestService.js, travelPathService.js)
// دون تكرار الإعدادات أو التعارض مع الملفات التي تستورد عبر "../api/axios" مباشرة.
import api from "../api/axios";

export default api;






// // src/services/api.js
// import axios from "axios";
// import toast from "react-hot-toast";

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
//   timeout: 30000, // 30 seconds
//   headers: {
//     "Content-Type": "application/json",
//     Accept: "application/json",
//   },
//   withCredentials: false, // ضع true إذا احتجت cookies عبر domains
// });

// // Interceptor للطلب: إضافة token
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem("token");
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     // (اختياري) logging للـ DEV
//     if (import.meta.env.DEV) {
//       console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data);
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Interceptor للرد: معالجة الأخطاء
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // Logging للـ DEV
//     if (import.meta.env.DEV) {
//       console.error("[API] Error:", error.config?.url, error.message);
//     }

//     // معالجة 401 (غير مصرح)
//     if (error.response?.status === 401) {
//       const publicPaths = ["/login", "/signup", "/forgot", "/reset-password"];
//       if (!publicPaths.includes(window.location.pathname)) {
//         localStorage.removeItem("token");
//         window.location.href = "/login";
//         toast.error("انتهت الجلسة، الرجاء تسجيل الدخول مرة أخرى");
//       }
//     }
//     // معالجة أخطاء الشبكة (CORS أو عدم اتصال)
//     else if (error.code === "ERR_NETWORK") {
//       toast.error("فشل الاتصال بالخادم، تحقق من اتصالك بالإنترنت أو إعدادات CORS");
//     }
//     // معالجة 500
//     else if (error.response?.status >= 500) {
//       toast.error("خطأ في الخادم، حاول لاحقاً");
//     }
    
//     return Promise.reject(error);
//   }
// );

// export default api;

