import type { PendingPayment, Role, User } from "@/types";

// The backend login also sets httpOnly cookies, but it marks them
// SameSite=None without Secure, so browsers drop them on another domain.
// That is why we keep accessToken and send it as a Bearer header ourselves.
//
// Next's proxy (middleware) cannot read localStorage, so we also mirror the
// token and role into simple JS-readable cookies. These cookies are only for
// route gating in the UI. The backend still checks the Bearer token on every
// request, so nobody can gain real access by editing the cookie.

export const AUTH_STORAGE_KEY = "fixitnow.auth";
export const PENDING_PAYMENT_KEY = "fixitnow.pendingPayment";
export const SESSION_EXPIRED_EVENT = "fixitnow:session-expired";

const TOKEN_COOKIE = "fixitnow_token";
const ROLE_COOKIE = "fixitnow_role";
const COOKIE_MAX_AGE = 60 * 60 * 24; // one day

function isBrowser() {
  return typeof document !== "undefined";
}

function writeCookie(name: string, value: string, maxAge: number) {
  if (!isBrowser()) return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax; max-age=${maxAge}`;
}

function removeCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${name}=; path=/; SameSite=Lax; max-age=0`;
}

export function getToken() {
  if (!isBrowser()) return null;
  const match = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${TOKEN_COOKIE}=`));
  if (!match) return null;
  const value = match.slice(TOKEN_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : null;
}

export function getRoleFromCookie(): Role | null {
  if (!isBrowser()) return null;
  const match = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${ROLE_COOKIE}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.slice(ROLE_COOKIE.length + 1));
  if (value === "CUSTOMER" || value === "TECHNICIAN" || value === "ADMIN") {
    return value;
  }
  return null;
}

export function setAuthCookies(token: string, role: Role) {
  writeCookie(TOKEN_COOKIE, token, COOKIE_MAX_AGE);
  writeCookie(ROLE_COOKIE, role, COOKIE_MAX_AGE);
}

export function clearAuthCookies() {
  removeCookie(TOKEN_COOKIE);
  removeCookie(ROLE_COOKIE);
}

// Called by the store on logout and by the API client when the server
// answers 401. It clears every trace of the session on the client.
export function clearAuthSession() {
  if (!isBrowser()) return;
  clearAuthCookies();
  window.localStorage.removeItem(AUTH_STORAGE_KEY);

  // Tell the SessionWatcher that the session ended because it expired,
  // so it can redirect to the login page with a friendly message.
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export function savePendingPayment(pending: PendingPayment) {
  if (!isBrowser()) return;
  window.localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending));
}

export function getPendingPayment(): PendingPayment | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PENDING_PAYMENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingPayment>;
    if (!parsed.bookingId) return null;
    return {
      bookingId: parsed.bookingId,
      amount: typeof parsed.amount === "number" ? parsed.amount : 0,
      serviceTitle: parsed.serviceTitle ?? "Service",
    };
  } catch {
    return null;
  }
}

export function clearPendingPayment() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(PENDING_PAYMENT_KEY);
}

// Used by the auth store to rebuild cookies after reloading from localStorage.
export function syncAuthCookies(user: User, token: string) {
  setAuthCookies(token, user.role);
}
