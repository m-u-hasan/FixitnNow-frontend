import { clearAuthSession, getToken } from "@/lib/auth-storage";
import { ApiError } from "@/lib/get-error-message";
import type { ApiResponse, PaginatedResult } from "@/types";

// Base URL comes from .env.local (local backend) or the Vercel env var.
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  // Public endpoints skip the Authorization header.
  auth?: boolean;
  // Override the token for one request (used right after login, before the
  // session is saved in the store and cookies).
  token?: string;
};

// Turns { page: 1, search: "", minPrice: undefined } into "?page=1".
// Empty values are dropped so the URL stays clean.
export function buildQueryString(
  params?: Record<string, string | number | boolean | undefined | null>,
) {
  if (!params) return "";
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

async function apiRequest<T>(path: string, options: RequestOptions = {}) {
  const { method = "GET", body, auth = true } = options;
  const savedToken = auth ? getToken() : null;
  const token = options.token ?? savedToken;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    // fetch only rejects when the request never reached the server.
    throw new ApiError(
      0,
      "We couldn't reach the server. Check your connection and try again.",
    );
  }

  let payload: Partial<ApiResponse<T>> | null = null;
  try {
    payload = (await response.json()) as Partial<ApiResponse<T>>;
  } catch {
    payload = null;
  }

  // An expired or invalid token clears the saved session. We only do this
  // when a token was actually sent, so a wrong password on the login form
  // never wipes an unrelated session.
  if (response.status === 401 && savedToken) {
    clearAuthSession();
  }

  if (!response.ok || payload?.success === false) {
    const message =
      payload?.message ||
      (response.status === 404
        ? "We couldn't find what you were looking for."
        : "Something went wrong. Please try again.");
    throw new ApiError(response.status, message);
  }

  if (!payload?.success) {
    throw new ApiError(
      response.status,
      "The server sent an unexpected response. Please try again.",
    );
  }

  return payload as ApiResponse<T>;
}

// Returns just the `data` part of the standard backend envelope.
export async function apiFetch<T>(path: string, options?: RequestOptions) {
  const response = await apiRequest<T>(path, options);
  return response.data;
}

// For list endpoints that also return pagination info (`meta`).
export async function apiFetchPaginated<T>(
  path: string,
  options?: RequestOptions,
): Promise<PaginatedResult<T>> {
  const response = await apiRequest<T[]>(path, options);
  return {
    data: response.data,
    meta: response.meta ?? {
      page: 1,
      limit: response.data.length,
      total: response.data.length,
      totalPages: 1,
    },
  };
}
