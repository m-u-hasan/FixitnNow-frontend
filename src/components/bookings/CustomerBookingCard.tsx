import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { Button } from "@/components/ui/Button";
import { formatBDT, formatDateTime } from "@/lib/format";
import { CANCELLABLE_STATUSES } from "@/lib/status";
import type { Booking } from "@/types";

// Customer-facing booking row. Shows only the actions that make sense for
// the current status, so the UI never offers an action the backend rejects.
export function CustomerBookingCard({
  booking,
  isReviewed,
  onCancel,
  onReview,
}: {
  booking: Booking;
  isReviewed: boolean;
  onCancel: (booking: Booking) => void;
  onReview: (booking: Booking) => void;
}) {
  const canCancel = CANCELLABLE_STATUSES.includes(booking.status);
  const technicianName = booking.technician?.user?.name ?? "Technician";

  return (
    <article className="rounded-[10px] border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-snug text-ink">
            {booking.service?.title ?? "Service"}
          </h3>
          <p className="mt-1 text-xs text-muted">
            with <span className="font-medium text-ink">{technicianName}</span>
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {formatDateTime(booking.scheduledAt)}
        </span>
        {booking.service?.location ? (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {booking.service.location}
          </span>
        ) : null}
        <span className="font-medium text-ink">{formatBDT(booking.price)}</span>
      </div>

      {booking.notes ? (
        <p className="mt-3 rounded-lg border border-line bg-[#fbfaf7] px-3 py-2 text-xs leading-relaxed text-muted">
          <span className="font-medium text-ink">Notes:</span> {booking.notes}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
        <p className="text-xs leading-relaxed text-muted">
          {booking.status === "REQUESTED" &&
            "Waiting for the technician to accept. You can still cancel."}
          {booking.status === "ACCEPTED" &&
            "Accepted — pay now to lock in this time slot."}
          {booking.status === "PAID" &&
            "Paid — the technician will start the job soon."}
          {booking.status === "IN_PROGRESS" &&
            "The job is in progress. You can't cancel at this stage."}
          {booking.status === "COMPLETED" &&
            (isReviewed
              ? "Review submitted. Thanks for the feedback."
              : "Job completed — how did it go?")}
          {booking.status === "DECLINED" &&
            "The technician couldn't take this job. Try another time or technician."}
          {booking.status === "CANCELLED" && "You cancelled this booking."}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {booking.status === "ACCEPTED" ? (
            <Link
              href={`/dashboard/customer/bookings/${booking.id}/pay`}
              className="inline-flex h-9 items-center rounded-lg border border-accent bg-accent px-3.5 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Pay now
            </Link>
          ) : null}

          {booking.status === "COMPLETED" && !isReviewed ? (
            <Button size="sm" onClick={() => onReview(booking)}>
              Leave a review
            </Button>
          ) : null}

          {canCancel ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onCancel(booking)}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
