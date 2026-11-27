import axios from "axios";

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _didRefresh?: boolean;
  }
}

// const rawEnvUrl = (import.meta.env["VITE_API_BASE_URL"] ?? "http://localhost:4000/api").trim().replace(/\/+$/, "");
const rawEnvUrl = (import.meta.env["VITE_API_BASE_URL"] ?? "https://bismillah-wali-burger-point-backend-production.up.railway.app/api").trim().replace(/\/+$/, "");
export const API_BASE_URL = rawEnvUrl.endsWith("/api") ? rawEnvUrl : `${rawEnvUrl}/api`;
export const USE_MOCK = false;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.sessionStorage.getItem("auth_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config || error.response?.status !== 401) throw error;
    const request = error.config as typeof error.config & { _didRefresh?: boolean };
    if (
      request.url?.includes("/auth/refresh") ||
      request.url?.includes("/auth/login") ||
      request.url?.includes("/auth/logout") ||
      request._didRefresh
    ) {
      throw error;
    }
    request._didRefresh = true;
    try {
      const refreshed = await api.post<{ token: string }>("/auth/refresh");
      if (typeof window !== "undefined") window.sessionStorage.setItem("auth_token", refreshed.data.token);
      request.headers.Authorization = `Bearer ${refreshed.data.token}`;
      return await api(request);
    } catch (refreshError) {
      if (typeof window !== "undefined") window.sessionStorage.removeItem("auth_token");
      throw refreshError;
    }
  }
);