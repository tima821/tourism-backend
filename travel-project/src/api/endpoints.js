import api from "./axios";

const body = (response) => response.data;

export const accountApi = {
  register: (payload) => api.post("/register", payload).then(body),
  verifyAccount: (payload) => api.post("/verify-account", payload).then(body),
  login: (payload) => api.post("/login", payload).then(body),
  forgotPassword: (payload) => api.post("/forget-password", payload).then(body),
  verifyResetCode: (payload) => api.post("/verify-code", payload).then(body),
  resetPassword: (payload) => api.post("/reset-password", payload).then(body),
  user: () => api.get("/user").then(body),
  profile: () => api.get("/profile").then(body),
  logout: () => api.post("/logout").then(body),
};

export const tripApi = {
  list: () => api.get("/trips").then(body),
  listWithDetails: () => api.get("/trips/details").then(body),
  get: (id) => api.get(`/trips/${id}`).then(body),
  create: (payload) => api.post("/trips", payload).then(body),
  update: (id, payload) => api.put(`/trips/${id}`, payload).then(body),
  patch: (id, payload) => api.patch(`/trips/${id}`, payload).then(body),
  remove: (id) => api.delete(`/trips/${id}`).then(body),
  accept: (id) => api.put(`/trips/${id}/accept`).then(body),
  reject: (id) => api.put(`/trips/${id}/reject`).then(body),
};

export const tripRequestApi = {
  types: () => api.get("/trip-request-types").then(body),
  create: (payload) => api.post("/trip-requests", payload).then(body),
  get: (id) => api.get(`/trip-requests/${id}`).then(body),
  mine: () => api.get("/my-trip-requests").then(body),
  updateStatus: (id, request_status) =>
    api.put(`/trip-requests/${id}/status`, { request_status }).then(body),
  // Registered by Laravel but currently returns 500 because the controller methods do not exist.
  updateBroken: (id, payload) => api.put(`/trip-requests/${id}`, payload).then(body),
  removeBroken: (id) => api.delete(`/trip-requests/${id}`).then(body),
};

export const bookingApi = {
  types: () => api.get("/booking-types").then(body),
  create: (payload) => api.post("/bookings", payload).then(body),
  mine: () => api.get("/my-bookings").then(body),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }).then(body),
  update: (id, payload) => api.put(`/bookings/${id}`, payload).then(body),
  remove: (id) => api.delete(`/bookings/${id}`).then(body),
};

export const paymentApi = {
  pay: (booking_id, payment_method = "شام كاش") =>
    api.post("/payments/pay", { booking_id, payment_method }).then(body),
  mine: () => api.get("/my-payments").then(body),
};

const resourceApi = (path) => ({
  list: () => api.get(path).then(body),
  get: (id) => api.get(`${path}/${id}`).then(body),
  create: (payload) => api.post(path, payload).then(body),
  update: (id, payload) => api.put(`${path}/${id}`, payload).then(body),
  remove: (id) => api.delete(`${path}/${id}`).then(body),
});

export const lodgingApi = resourceApi("/lodgings");
export const transitApi = resourceApi("/transit-providers");
export const travelPathApi = resourceApi("/travel-paths");

export const API_BASE_URL = api.defaults.baseURL;
