"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import { CancelBookingDialog } from "@/components/bookings/CancelBookingDialog";
import { CustomerBookingCard } from "@/components/bookings/CustomerBookingCard";
import { ReviewDialog } from "@/components/bookings/ReviewDialog";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getBookings } from "@/lib/api/bookings";
import { getTechnician } from "@/lib/api/technicians";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { bookingStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types";

const FILTERS: (BookingStatus | "ALL")[] = [
  "ALL",
  "REQUESTED",
  "ACCEPTED",
  "PAID",
  "IN_PROGRESS",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
];

// Customer bookings screen with status chips, cancel confirmation and the
// review dialog for completed jobs.
export default function CustomerBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings,
    queryFn: getBookings,
  });

  // Bookings do not include their review. Reviews live on the technician
  // detail and contain bookingId, so we look those up for completed jobs.
  const completedTechnicianIds = useMemo(() => {
    const ids = (bookingsQuery.data ?? [])
      .filter((booking) => booking.status === "COMPLETED")
      .map((booking) => booking.technicianId);
    return Array.from(new Set(ids));
  }, [bookingsQuery.data]);

  const technicianQueries = useQueries({
    queries: completedTechnicianIds.map((technicianId) => ({
      queryKey: queryKeys.technician(technicianId),
      queryFn: () => getTechnician(technicianId),
      staleTime: 60_000,
    })),
  });

  const reviewedBookingIds = new Set<string>();
  for (const result of technicianQueries) {
    for (const review of result.data?.reviews ?? []) {
      reviewedBookingIds.add(review.bookingId);
    }
  }

  const bookings = useMemo(() => bookingsQuery.data ?? [], [bookingsQuery.data]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set("ALL", bookings.length);
    for (const booking of bookings) {
      map.set(booking.status, (map.get(booking.status) ?? 0) + 1);
    }
    return map;
  }, [bookings]);

  const filtered =
    statusFilter === "ALL"
      ? bookings
      : bookings.filter((booking) => booking.status === statusFilter);

  return (
    <div>
      <PageHeader
        title="My bookings"
        description="Track requests, pay accepted jobs and leave reviews when the work is done."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Book a service
          </Link>
        }
      />

      <div
        className="mt-5 flex gap-1.5 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter bookings by status"
      >
        {FILTERS.map((status) => {
          const label =
            status === "ALL" ? "All" : bookingStatusMeta[status].label;
          const count = counts.get(status) ?? 0;
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-surface text-muted hover:border-accent hover:text-ink",
              )}
            >
              {label}
              <span className={cn("ml-1.5", active ? "text-white/80" : "text-muted/80")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {bookingsQuery.isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {bookingsQuery.isError ? (
          <ErrorState
            title="We couldn't load your bookings"
            message={getErrorMessage(
              bookingsQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => bookingsQuery.refetch()}
          />
        ) : null}

        {!bookingsQuery.isPending && !bookingsQuery.isError ? (
          filtered.length === 0 ? (
            <EmptyState
              title={
                statusFilter === "ALL"
                  ? "No bookings yet"
                  : `No ${bookingStatusMeta[statusFilter].label.toLowerCase()} bookings`
              }
              description={
                statusFilter === "ALL"
                  ? "When you request a service, it will show up here with its status."
                  : "Try another status filter to see the rest of your bookings."
              }
              action={
                statusFilter === "ALL" ? (
                  <Link
                    href="/services"
                    className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                  >
                    Browse services
                  </Link>
                ) : (
                  <Button variant="secondary" onClick={() => setStatusFilter("ALL")}>
                    Show all bookings
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((booking) => (
                <CustomerBookingCard
                  key={booking.id}
                  booking={booking}
                  isReviewed={reviewedBookingIds.has(booking.id)}
                  onCancel={setCancelTarget}
                  onReview={setReviewTarget}
                />
              ))}
            </div>
          )
        ) : null}
      </div>

      <CancelBookingDialog
        booking={cancelTarget}
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      />

      <ReviewDialog
        booking={reviewTarget}
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) setReviewTarget(null);
        }}
      />
    </div>
  );
}
