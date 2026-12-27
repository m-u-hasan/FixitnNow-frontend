import { cacheLife } from "next/cache";
import { ApiError } from "@/lib/get-error-message";
import type {
  ApiResponse,
  Category,
  ServiceListItem,
  TechnicianDetail,
  TechnicianListItem,
} from "@/types";

// Server Components fetch public data directly from the backend here.
// These functions do not read cookies, so GET / and /technicians/[id]
// can be cached/streamed without involving the browser.

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

async function serverRequestEnvelope<T>(path: string): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    // With Cache Components enabled, fetches are uncached by default and
    // become cached automatically when called inside a `use cache` function.
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
    });
  } catch {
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

  if (!response.ok || payload?.success === false || !payload?.success) {
    throw new ApiError(
      response.status,
      payload?.message || "We couldn't load this page. Please try again.",
    );
  }

  return payload as ApiResponse<T>;
}

async function serverRequest<T>(path: string): Promise<T> {
  const envelope = await serverRequestEnvelope<T>(path);
  return envelope.data;
}

export type LandingData = {
  categories: Category[];
  services: ServiceListItem[];
  topTechnicians: TechnicianListItem[];
  servicesTotal: number;
  techniciansTotal: number;
};

// The landing page shows recent services, all categories and the four
// highest-rated technicians. `use cache` + cacheLife keeps the page fast
// while still allowing a fresh copy every few minutes.
export async function getLandingData(): Promise<LandingData> {
  "use cache";
  cacheLife("minutes");

  const [categories, servicesEnvelope, techniciansEnvelope] = await Promise.all([
    serverRequest<Category[]>("/api/categories"),
    serverRequestEnvelope<ServiceListItem[]>(
      "/api/services?limit=6&page=1&sortBy=createdAt&sortOrder=desc",
    ),
    serverRequestEnvelope<TechnicianListItem[]>("/api/technicians?limit=24&page=1"),
  ]);

  const topTechnicians = [...techniciansEnvelope.data]
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 4);

  return {
    categories,
    services: servicesEnvelope.data,
    topTechnicians,
    servicesTotal: servicesEnvelope.meta?.total ?? servicesEnvelope.data.length,
    techniciansTotal:
      techniciansEnvelope.meta?.total ?? techniciansEnvelope.data.length,
  };
}

// Returns null when the technician id does not exist (backend sends 404),
// so the page can call notFound().
export async function getTechnicianProfile(
  id: string,
): Promise<TechnicianDetail | null> {
  const encodedId = encodeURIComponent(id);
  try {
    return await serverRequest<TechnicianDetail>(`/api/technicians/${encodedId}`);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) return null;
    throw error;
  }
}
