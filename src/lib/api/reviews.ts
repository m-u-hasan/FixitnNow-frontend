import { apiFetch } from "@/lib/api";
import type { CreateReviewPayload, Review } from "@/types";

// POST /api/reviews -> one review per COMPLETED booking (customer only).
export function createReview(payload: CreateReviewPayload) {
  return apiFetch<Review>("/api/reviews", {
    method: "POST",
    body: payload,
  });
}
