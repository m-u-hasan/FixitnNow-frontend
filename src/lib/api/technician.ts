import { apiFetch } from "@/lib/api";
import type {
  Availability,
  AvailabilitySlotInput,
  Booking,
  CreateServicePayload,
  ServiceWithCategory,
  TechnicianBookingStatus,
  TechnicianProfile,
  UpdateServicePayload,
  UpdateTechnicianProfilePayload,
} from "@/types";

// All endpoints here live under /api/technician and require a TECHNICIAN
// token. The backend has no GET for profile/availability on this prefix;
// the dashboard reads those from GET /api/auth/me and
// GET /api/technicians/:profileId instead (see lib/api/technicians.ts).

// GET /api/technician/bookings -> own bookings
export function getTechnicianBookings() {
  return apiFetch<Booking[]>("/api/technician/bookings");
}

// PATCH /api/technician/bookings/:id -> move a booking through the
// REQUESTED -> ACCEPTED -> PAID -> IN_PROGRESS -> COMPLETED flow.
export function updateTechnicianBookingStatus(
  bookingId: string,
  status: TechnicianBookingStatus,
) {
  return apiFetch<Booking>(`/api/technician/bookings/${bookingId}`, {
    method: "PATCH",
    body: { status },
  });
}

// GET /api/technician/services -> own services with their category
export function getTechnicianServices() {
  return apiFetch<ServiceWithCategory[]>("/api/technician/services");
}

// POST /api/technician/services -> add a new service
export function createTechnicianService(payload: CreateServicePayload) {
  return apiFetch<ServiceWithCategory>("/api/technician/services", {
    method: "POST",
    body: payload,
  });
}

// PATCH /api/technician/services/:id -> edit or pause/resume a service
export function updateTechnicianService(
  serviceId: string,
  payload: UpdateServicePayload,
) {
  return apiFetch<ServiceWithCategory>(`/api/technician/services/${serviceId}`, {
    method: "PATCH",
    body: payload,
  });
}

// DELETE /api/technician/services/:id -> fails with a friendly message
// if any booking already points at this service.
export function deleteTechnicianService(serviceId: string) {
  return apiFetch<null>(`/api/technician/services/${serviceId}`, {
    method: "DELETE",
  });
}

// PUT /api/technician/profile -> creates or updates the profile fields
export function updateTechnicianProfile(payload: UpdateTechnicianProfilePayload) {
  return apiFetch<TechnicianProfile>("/api/technician/profile", {
    method: "PUT",
    body: payload,
  });
}

// PUT /api/technician/availability -> replaces the whole weekly schedule
export function updateTechnicianAvailability(slots: AvailabilitySlotInput[]) {
  return apiFetch<Availability[]>("/api/technician/availability", {
    method: "PUT",
    body: { slots },
  });
}
