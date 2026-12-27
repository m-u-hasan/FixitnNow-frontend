import { apiFetch, buildQueryString } from "@/lib/api";
import type {
  ActiveStatus,
  Booking,
  Category,
  CreateCategoryPayload,
  User,
} from "@/types";

// All endpoints under /api/admin require an ADMIN token.
// Note: the backend has no server-side search/pagination for users or
// bookings, so those screens filter and paginate on the client.

// GET /api/admin/users?role= -> all users, optionally filtered by role
export function getAdminUsers(role?: string) {
  const query = buildQueryString({ role });
  return apiFetch<User[]>(`/api/admin/users${query}`);
}

// PATCH /api/admin/users/:id -> ban (BLOCKED) or unban (ACTIVE) a user
export function updateAdminUserStatus(userId: string, activeStatus: ActiveStatus) {
  return apiFetch<User>(`/api/admin/users/${userId}`, {
    method: "PATCH",
    body: { activeStatus },
  });
}

// GET /api/admin/bookings -> every booking with customer/technician/service
export function getAdminBookings() {
  return apiFetch<Booking[]>("/api/admin/bookings");
}

// GET /api/admin/categories -> categories for the management screen
export function getAdminCategories() {
  return apiFetch<Category[]>("/api/admin/categories");
}

// POST /api/admin/categories -> create a category
// (the backend has no update or delete endpoints for categories)
export function createAdminCategory(payload: CreateCategoryPayload) {
  return apiFetch<Category>("/api/admin/categories", {
    method: "POST",
    body: payload,
  });
}
