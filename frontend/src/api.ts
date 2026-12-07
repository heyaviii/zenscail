import axios, { type AxiosRequestConfig } from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  withCredentials: true
});

let accessToken = "";

export const setAccessToken = (token: string) => { accessToken = token; };

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        const result = await api.post("/api/v1/auth/refresh");
        setAccessToken(result.data.data.accessToken);
        return api.request(original);
      } catch {
        setAccessToken("");
      }
    }
    return Promise.reject(error);
  }
);
