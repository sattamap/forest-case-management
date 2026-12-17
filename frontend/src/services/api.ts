
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured.");
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Track whether an API request has already been retried.
interface RetryableRequestConfig
  extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Share one refresh operation between simultaneous failed requests.
let refreshPromise: Promise<void> | null = null;

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest =
      error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url ?? "";

    // Never attempt token refresh for authentication endpoints.
    const isAuthEndpoint = [
      "/auth/login",
      "/auth/refresh",
      "/auth/logout",
    ].some((endpoint) => requestUrl.includes(endpoint));

    if (isAuthEndpoint) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = api
          .post("/auth/refresh")
          .then(() => undefined)
          .finally(() => {
            refreshPromise = null;
          });
      }

      // Wait for the shared refresh request.
      await refreshPromise;

      // Retry the original request with the refreshed cookie.
      return api(originalRequest);
    } catch (refreshError) {
      // Notify AuthProvider that the session has expired.
      window.dispatchEvent(
        new Event("fcms:session-expired"),
      );

      return Promise.reject(refreshError);
    }
  },
);

export default api;
