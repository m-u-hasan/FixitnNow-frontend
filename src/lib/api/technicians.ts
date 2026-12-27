import { apiFetch, apiFetchPaginated, buildQueryString } from "@/lib/api";
import type {
  TechnicianDetail,
  TechnicianFilters,
  TechnicianListItem,
} from "@/types";

// GET /api/technicians -> list with services, availability and averageRating.
// Never pass sortBy=averageRating: the backend computes that rating after
// the database query, so sorting by it would fail. We sort client-side when
// needed (for example "Top rated" on the landing page).
export function getTechnicians(filters: TechnicianFilters = {}) {
  const query = buildQueryString({ ...filters });
  return apiFetchPaginated<TechnicianListItem>(`/api/technicians${query}`);
}

// GET /api/technicians/:id -> full profile with reviews and customers.
export function getTechnician(id: string) {
  return apiFetch<TechnicianDetail>(`/api/technicians/${id}`, {
    auth: false,
  });
}
