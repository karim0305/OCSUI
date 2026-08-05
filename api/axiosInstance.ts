// api/axiosInstance.ts
import axios from "axios";
import { useAuthStore } from "../assets/store/authStore";

const api = axios.create();

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
