import type {
  ServiceFilters,
  TechnicianFilters,
} from "@/types";

// React Query keys live here so every component reads and invalidates
// the same cache entries.
export const queryKeys = {
  me: ["auth", "me"] as const,
  categories: ["categories"] as const,
  services: (filters: ServiceFilters = {}) => ["services", filters] as const,
  technicians: (filters: TechnicianFilters = {}) =>
    ["technicians", filters] as const,
  technician: (id: string) => ["technician", id] as const,
  bookings: ["bookings"] as const,
  booking: (id: string) => ["booking", id] as const,
  payments: ["payments"] as const,
  technicianBookings: ["technician", "bookings"] as const,
  technicianServices: ["technician", "services"] as const,
  adminUsers: (role?: string) => ["admin", "users", role ?? "ALL"] as const,
  adminBookings: ["admin", "bookings"] as const,
  adminCategories: ["admin", "categories"] as const,
};
