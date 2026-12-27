import { apiFetch } from "@/lib/api";
import type {
  AuthUser,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
} from "@/types";

// POST /api/auth/login -> { accessToken, refreshToken }
export function login(payload: LoginPayload) {
  return apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
    auth: false,
  });
}

// POST /api/auth/register -> created user (the backend does not log in)
export function register(payload: RegisterPayload) {
  return apiFetch<AuthUser>("/api/auth/register", {
    method: "POST",
    body: payload,
    auth: false,
  });
}

// GET /api/auth/me -> user + technicianProfile (null for non-technicians).
// Pass a token right after login before the cookie is saved.
export function getMe(token?: string) {
  return apiFetch<AuthUser>("/api/auth/me", token ? { token, auth: false } : undefined);
}
