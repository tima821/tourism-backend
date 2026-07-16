import axios from "axios";

export const TOKEN_KEY = "travel.auth.token";
export const USER_KEY = "travel.auth.user";

const configuredBaseUrl =
  import.meta.env.VITE_API_URL ||
  "https://barbecue-utilize-feast.ngrok-free.dev/api";

const api = axios.create({
  baseURL: configuredBaseUrl.replace(/\/$/, ""),
  timeout: 20000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem(TOKEN_KEY) || localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  if (String(config.baseURL).includes("ngrok")) {
    config.headers["ngrok-skip-browser-warning"] = "true";
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new CustomEvent("travel:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;
