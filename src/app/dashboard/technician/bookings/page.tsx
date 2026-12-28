"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { TechnicianBookingCard } from "@/components/technician/TechnicianBookingCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getTechnicianBookings } from "@/lib/api/technician";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { bookingStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/types";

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

// Technician booking management: filter by status and run Accept, Decline,
// Start and Complete actions straight from each card.
export default function TechnicianBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");

  const bookingsQuery = useQuery({
    queryKey: queryKeys.technicianBookings,
    queryFn: getTechnicianBookings,
  });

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
        title="Bookings"
        description="Incoming requests and active jobs. Accept a request so the customer can pay, then start and complete the work."
      />

      <div
        className="mt-5 flex gap-1.5 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter bookings by status"
      >
        {FILTERS.map((status) => {
          const label = status === "ALL" ? "All" : bookingStatusMeta[status].label;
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
                  : "border-accent-line bg-accent-soft text-accent hover:border-accent hover:bg-accent hover:text-white",
              )}
            >
              {label}
              <span
                className={cn(
                  "ml-1.5",
                  active ? "text-white/80" : "text-accent/75",
                )}
              >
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
              <Skeleton key={index} className="h-44 w-full rounded-[10px]" />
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
                  ? "No booking requests yet"
                  : `No ${bookingStatusMeta[statusFilter].label.toLowerCase()} bookings`
              }
              description={
                statusFilter === "ALL"
                  ? "Once customers book your services, their requests will show up here."
                  : "Try another status filter to see the rest of your bookings."
              }
              action={
                statusFilter === "ALL" ? undefined : (
                  <Button variant="secondary" onClick={() => setStatusFilter("ALL")}>
                    Show all bookings
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((booking) => (
                <TechnicianBookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
