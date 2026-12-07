import axios from "axios";

const api = axios.create({
  baseURL: (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically to every authenticated request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired/invalid authentication
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthAttempt =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/signup");

    if (error.response?.status === 401 && !isAuthAttempt) {
      const hadToken = Boolean(localStorage.getItem("accessToken"));
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      if (hadToken && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("veda:auth-expired"));
      }
    }

    return Promise.reject(error);
  },
);

export default api;
