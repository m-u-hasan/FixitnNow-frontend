import { apiFetchPaginated, buildQueryString } from "@/lib/api";
import type {
  PaginatedResult,
  ServiceFilters,
  ServiceListItem,
} from "@/types";

// GET /api/services -> active services with category and technician.user
export function getServices(filters: ServiceFilters = {}) {
  const query = buildQueryString({ ...filters });
  return apiFetchPaginated<ServiceListItem>(`/api/services${query}`);
}

// Small helper used by the landing page and technician detail checks.
export async function getLatestServices(limit = 6): Promise<ServiceListItem[]> {
  const result: PaginatedResult<ServiceListItem> = await getServices({
    limit,
    page: 1,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  return result.data;
}
