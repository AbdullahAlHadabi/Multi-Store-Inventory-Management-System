import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const isAuthRequest =
      config.url?.includes("/auth/login") || config.url?.includes("/auth/signup");
    if (token && !isAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      toast.error("Session expired. Please login again.");
      window.location.href = "/login";
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.message === "Network Error") {
      toast.error("Network error. Is the backend running?");
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: { username: string; password: string }) =>
    api.post("/auth/login", data),
  signup: (data: { username: string; password: string; role: string }) =>
    api.post("/auth/signup", data),
};

export const storeApi = {
  getAll: () => api.get("/stores"),
  getById: (id: number) => api.get(`/stores/${id}`),
  create: (data: any) => api.post("/stores", data),
  update: (id: number, data: any) => api.put(`/stores/${id}`, data),
  delete: (id: number) => api.delete(`/stores/${id}`),
};

export const productApi = {
  getAll: () => api.get("/products"),
  getById: (id: number) => api.get(`/products/${id}`),
  create: (data: any) => api.post("/products", data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
  addStock: (storeId: number, data: { productId: number; quantity: number }) =>
    api.post(`/products/${storeId}/add-stock`, data),
};

export const orderApi = {
  getAll: () => api.get("/orders"),
  getById: (id: number) => api.get(`/orders/${id}`),
  create: (data: any) => api.post("/orders", data),
};

export const inventoryApi = {
  getByStore: (storeId: number) => api.get(`/inventory/${storeId}`),
};

export const customerApi = {
  getAll: () => api.get("/customers"),
  create: (data: any) => api.post("/customers", data),
};

export default api;
