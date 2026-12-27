import { apiFetch } from "@/lib/api";
import type { Booking, CreateBookingPayload } from "@/types";

// POST /api/bookings -> customer creates a request for a service + time.
// The technician and price are derived by the backend from the service.
export function createBooking(payload: CreateBookingPayload) {
  return apiFetch<Booking>("/api/bookings", {
    method: "POST",
    body: payload,
  });
}

// GET /api/bookings -> role-scoped: customer sees own, technician sees
// bookings for their profile, admin sees every booking.
export function getBookings() {
  return apiFetch<Booking[]>("/api/bookings");
}

// GET /api/bookings/:id -> single booking (ownership checked by backend).
export function getBooking(id: string) {
  return apiFetch<Booking>(`/api/bookings/${id}`);
}

// PATCH /api/bookings/:id/cancel -> customer cancels an eligible booking.
export function cancelBooking(id: string) {
  return apiFetch<Booking>(`/api/bookings/${id}/cancel`, { method: "PATCH" });
}
