import axios, { AxiosError, AxiosRequestConfig } from "axios";

export interface NormalizedApiError {
  message: string;
  status?: number;
  code?: string;
  details?: Record<string, unknown> | Array<unknown>;
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string; detail?: string | any }>;
    const data = axiosError.response?.data;
    const message =
      (typeof data?.message === "string" ? data.message : null) ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      axiosError.message ||
      "An unexpected network error occurred.";

    return {
      message,
      status: axiosError.response?.status,
      code: axiosError.code,
      details: typeof data === "object" ? data : undefined,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return {
    message: "An unknown error occurred.",
  };
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const IS_MOCK_FALLBACK_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_MOCK_FALLBACK !== "false";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("productai_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      // Clear token on 401 if token is expired
      if (window.location.pathname.startsWith("/admin")) {
        // Allow protected route wrapper to handle redirection gracefully
      }
    }
    return Promise.reject(error);
  }
);
