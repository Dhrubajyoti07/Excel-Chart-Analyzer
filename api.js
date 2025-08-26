import axios from "axios";

// CRA will inject REACT_APP_API_URL at build time.
// No need for process polyfill, just reference it directly.
const API_BASE_URL =
  (typeof process !== "undefined" && process.env.REACT_APP_API_URL) ||
  "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// ✅ Attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // fixed template string bug
  }
  return config;
});

// ✅ Handle expired tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ✅ Auth APIs
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
};

// ✅ Chart APIs
export const chartAPI = {
  upload: (formData) => api.post("/charts/upload", formData),
  getUserCharts: () => api.get("/charts/my-charts"),
  getAllCharts: () => api.get("/charts/all"),
  deleteChart: (id) => api.delete(`/charts/${id}`), // fixed missing id param
};

export default api;
