import api from "../api/axios";

const authService = {
  register: async (userData) => {
    const response = await api.post("/register", userData);
    if (response.data.token) {
      localStorage.setItem("auth_token", response.data.token);
      let user = response.data.user || response.data.data;
      if (user) {
        user.role = user.user_type === "admin" ? "admin" : "user";
      }
      localStorage.setItem("user_info", JSON.stringify(user));
    }
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post("/login", { email, password });
    if (response.data.token) {
      localStorage.setItem("auth_token", response.data.token);
      let user = response.data.user || response.data.data;
      if (user) {
        user.role = user.user_type === "admin" ? "admin" : "user";
      }
      localStorage.setItem("user_info", JSON.stringify(user));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_info");
    }
  },

  // المسار الصحيح حسب Postman هو "/profile" وليس "/me"
  me: async () => {
    const response = await api.get("/profile");
    return response.data;
  },

  getCurrentUser: () => {
    const userInfo = localStorage.getItem("user_info");
    return userInfo ? JSON.parse(userInfo) : null;
  },

  // المسار "/forget-password" (بدون "o" في forgot) هو المطابق فعلياً للباك
  forgotPassword: async (email) => {
    const response = await api.post("/forget-password", { email });
    return response.data;
  },

  verifyCode: async (email, code) => {
    const response = await api.post("/verify-code", { email, code });
    return response.data;
  },

  resetPassword: async (email, code, password, passwordConfirmation) => {
    const response = await api.post("/reset-password", {
      email,
      code,
      password,
      password_confirmation: passwordConfirmation,
    });
    return response.data;
  },

  verifyEmail: async (email, code) => {
    const response = await api.post("/verify-account", { email, code });
    return response.data;
  },
};

export default authService;
