"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAdminBookings } from "@/lib/api/admin";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { bookingStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/types";

const PAGE_SIZE = 10;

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

// Read-only list of every booking on the platform. Status changes happen
// from the technician and customer dashboards (the admin API has no update
// endpoint for bookings).
export default function AdminBookingsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);

  const bookingsQuery = useQuery({
    queryKey: queryKeys.adminBookings,
    queryFn: getAdminBookings,
  });

  const bookings = useMemo(
    () => bookingsQuery.data ?? [],
    [bookingsQuery.data],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set("ALL", bookings.length);
    for (const booking of bookings) {
      map.set(booking.status, (map.get(booking.status) ?? 0) + 1);
    }
    return map;
  }, [bookings]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings
      .filter(
        (booking) => statusFilter === "ALL" || booking.status === statusFilter,
      )
      .filter((booking) => {
        if (!term) return true;
        return [
          booking.service?.title,
          booking.customer?.name,
          booking.customer?.email,
          booking.technician?.user?.name,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [bookings, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(start, start + PAGE_SIZE);
  const filtersActive = Boolean(search.trim()) || statusFilter !== "ALL";

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPage(1);
  }

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Every booking across FixItNow. Accept, decline and completion actions live on the technician dashboard; payment and reviews on the customer dashboard."
      />

      <div className="mt-5 space-y-3">
        <div className="relative sm:max-w-xs">
          <label htmlFor="admin-booking-search" className="sr-only">
            Search bookings
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            id="admin-booking-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search customer, technician or service"
            className="pl-9"
          />
        </div>

        <div
          className="flex gap-1.5 overflow-x-auto pb-1"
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
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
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
      </div>

      <div className="mt-4">
        {bookingsQuery.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {bookingsQuery.isError ? (
          <ErrorState
            title="We couldn't load bookings"
            message={getErrorMessage(
              bookingsQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => bookingsQuery.refetch()}
          />
        ) : null}

        {!bookingsQuery.isPending && !bookingsQuery.isError ? (
          paginated.length === 0 ? (
            <EmptyState
              title="No bookings match these filters"
              description="Try a different status or clear the search to see every booking."
              action={
                filtersActive ? (
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-[10px] border border-line bg-surface lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-[#fbfaf7] text-xs uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Service</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Technician</th>
                      <th className="px-4 py-3 font-medium">Scheduled</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {paginated.map((booking) => (
                      <tr key={booking.id}>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {booking.service?.title ?? "Service"}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-ink">{booking.customer?.name ?? "—"}</p>
                          <p className="text-xs text-muted">
                            {booking.customer?.email ?? ""}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-ink">
                          {booking.technician?.user?.name ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                          {formatDateTime(booking.scheduledAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-medium text-ink">
                          {formatBDT(booking.price)}
                        </td>
                        <td className="px-4 py-3.5">
                          <BookingStatusBadge status={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 lg:hidden">
                {paginated.map((booking) => (
                  <Card key={booking.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          {booking.service?.title ?? "Service"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {booking.customer?.name ?? "Customer"} ·{" "}
                          {booking.technician?.user?.name ?? "Technician"}
                        </p>
                      </div>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
                      <span className="text-muted">
                        {formatDateTime(booking.scheduledAt)}
                      </span>
                      <span className="font-medium text-ink">
                        {formatBDT(booking.price)}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="mt-5">
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </>
          )
        ) : null}
      </div>
    </div>
  );
}
