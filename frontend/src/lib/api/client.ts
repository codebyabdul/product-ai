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
