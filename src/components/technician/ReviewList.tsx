import { Avatar } from "@/components/ui/Avatar";
import { StarRating } from "@/components/ui/StarRating";
import { formatDate } from "@/lib/format";
import type { ReviewWithCustomer } from "@/types";

// Reviews shown on the public profile. Only customers with completed
// bookings can leave one, so the list is trustworthy by design.
export function ReviewList({ reviews }: { reviews: ReviewWithCustomer[] }) {
  return (
    <section aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-display text-2xl text-ink">
        Reviews
      </h2>

      {reviews.length === 0 ? (
        <p className="mt-4 rounded-[10px] border border-line bg-surface px-4 py-5 text-sm text-muted">
          No reviews yet. Be the first to book and share your experience.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-[10px] border border-line bg-surface p-4"
            >
              <div className="flex items-start gap-3">
                <Avatar name={review.customer?.name ?? "Customer"} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">
                      {review.customer?.name ?? "A customer"}
                    </p>
                    <span className="text-xs text-muted">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <StarRating
                    value={review.rating}
                    size="sm"
                    className="mt-1"
                  />
                  {review.comment ? (
                    <p className="mt-2 text-sm leading-relaxed text-ink/85">
                      {review.comment}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
