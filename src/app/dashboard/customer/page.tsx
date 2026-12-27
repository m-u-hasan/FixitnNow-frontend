"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock, CreditCard } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getBookings } from "@/lib/api/bookings";
import { getPayments } from "@/lib/api/payments";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { REVENUE_STATUSES } from "@/lib/status";

// Customer overview: real counts derived from the bookings and payments APIs.
export default function CustomerOverviewPage() {
  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings,
    queryFn: getBookings,
  });
  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments,
    queryFn: getPayments,
  });

  const bookings = bookingsQuery.data;
  const payments = paymentsQuery.data;

  const isPending = bookingsQuery.isPending || paymentsQuery.isPending;
  const isError = bookingsQuery.isError || paymentsQuery.isError;

  // Read the clock after mount so server and browser renders agree.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Find the next booking that is still coming up.
  const upcoming = useMemo(() => {
    if (!bookings || now === null) return null;
    return (
      bookings
        .filter(
          (booking) =>
            ["REQUESTED", "ACCEPTED", "PAID"].includes(booking.status) &&
            new Date(booking.scheduledAt).getTime() >= now,
        )
        .sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
        )[0] ?? null
    );
  }, [bookings, now]);

  const recentBookings = useMemo(() => {
    if (!bookings) return [];
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 4);
  }, [bookings]);

  const activeCount = (bookings ?? []).filter((booking) =>
    ["REQUESTED", "ACCEPTED", "PAID", "IN_PROGRESS"].includes(booking.status),
  ).length;
  const completedCount = (bookings ?? []).filter(
    (booking) => booking.status === "COMPLETED",
  ).length;
  const totalPaid = (payments ?? [])
    .filter((payment) => payment.status === "COMPLETED")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const pendingPayments = (payments ?? []).filter(
    (payment) => payment.status === "PENDING",
  ).length;
  const paidBookingValue = (bookings ?? [])
    .filter((booking) => REVENUE_STATUSES.includes(booking.status))
    .reduce((sum, booking) => sum + booking.price, 0);

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Your bookings and payments at a glance."
        action={
          <Link
            href="/services"
            className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            Book a service
          </Link>
        }
      />

      {isPending ? (
        <div className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[10px]" />
            ))}
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Skeleton className="h-52 w-full rounded-[10px]" />
            <Skeleton className="h-52 w-full rounded-[10px]" />
          </div>
        </div>
      ) : null}

      {!isPending && isError ? (
        <div className="mt-6">
          <ErrorState
            title="We couldn't load your overview"
            message={getErrorMessage(
              bookingsQuery.error ?? paymentsQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => {
              bookingsQuery.refetch();
              paymentsQuery.refetch();
            }}
          />
        </div>
      ) : null}

      {!isPending && !isError ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active bookings"
              value={activeCount}
              hint="Requests, accepted and running jobs"
              icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Completed jobs"
              value={completedCount}
              hint="Finished bookings you can review"
              icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Total paid"
              value={formatBDT(totalPaid)}
              hint={`Paid booking value: ${formatBDT(paidBookingValue)}`}
              icon={<CreditCard className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Pending payments"
              value={pendingPayments}
              hint="Checkout sessions waiting for confirmation"
              icon={<Clock className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">Next booking</h2>
                <Link
                  href="/dashboard/customer/bookings"
                  className="text-xs font-medium text-accent hover:text-accent-hover"
                >
                  View all
                </Link>
              </div>

              {upcoming ? (
                <div className="mt-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">
                        {upcoming.service?.title ?? "Service"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        with {upcoming.technician?.user?.name ?? "Technician"}
                      </p>
                    </div>
                    <BookingStatusBadge status={upcoming.status} />
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {formatDateTime(upcoming.scheduledAt)}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="text-base font-medium text-ink">
                      {formatBDT(upcoming.price)}
                    </span>
                    {upcoming.status === "ACCEPTED" ? (
                      <Link
                        href={`/dashboard/customer/bookings/${upcoming.id}/pay`}
                        className="inline-flex h-9 items-center rounded-lg border border-accent bg-accent px-3.5 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                      >
                        Pay now
                      </Link>
                    ) : (
                      <Link
                        href="/dashboard/customer/bookings"
                        className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-[#d6d0c4]"
                      >
                        Manage booking
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-start gap-3 rounded-lg border border-dashed border-[#dedad1] bg-[#fbfaf7] px-4 py-5">
                  <p className="text-sm text-muted">
                    Nothing booked yet. Find a service and pick a time that
                    works for you.
                  </p>
                  <Link
                    href="/services"
                    className="inline-flex h-9 items-center rounded-lg border border-accent bg-accent px-3.5 text-xs font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                  >
                    Browse services
                  </Link>
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-2xl text-ink">Recent bookings</h2>

              {recentBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No bookings yet"
                    description="Your booking history will appear here."
                  />
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {recentBookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {booking.service?.title ?? "Service"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatDateTime(booking.scheduledAt)}
                        </p>
                      </div>
                      <BookingStatusBadge status={booking.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
