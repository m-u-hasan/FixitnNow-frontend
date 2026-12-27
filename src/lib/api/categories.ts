import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

// GET /api/categories -> public category list (no auth needed)
export function getCategories() {
  return apiFetch<Category[]>("/api/categories", { auth: false });
}
