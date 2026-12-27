"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarRange, Tags, Users, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getAdminBookings,
  getAdminCategories,
  getAdminUsers,
} from "@/lib/api/admin";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { bookingStatusMeta, REVENUE_STATUSES, roleMeta } from "@/lib/status";

// Admin overview built from the three admin list endpoints (users, bookings
// and categories). Revenue is the sum of prices for paid or finished jobs;
// there is no admin payments endpoint on the backend.
export default function AdminOverviewPage() {
  const usersQuery = useQuery({
    queryKey: queryKeys.adminUsers(),
    queryFn: () => getAdminUsers(),
  });
  const bookingsQuery = useQuery({
    queryKey: queryKeys.adminBookings,
    queryFn: getAdminBookings,
  });
  const categoriesQuery = useQuery({
    queryKey: queryKeys.adminCategories,
    queryFn: getAdminCategories,
  });

  const isPending =
    usersQuery.isPending || bookingsQuery.isPending || categoriesQuery.isPending;
  const isError =
    usersQuery.isError || bookingsQuery.isError || categoriesQuery.isError;

  const users = usersQuery.data ?? [];
  const bookings = bookingsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const customers = users.filter((user) => user.role === "CUSTOMER").length;
  const technicians = users.filter((user) => user.role === "TECHNICIAN").length;
  const blocked = users.filter((user) => user.activeStatus === "BLOCKED").length;

  const revenue = bookings
    .filter((booking) => REVENUE_STATUSES.includes(booking.status))
    .reduce((sum, booking) => sum + booking.price, 0);

  const activeBookings = bookings.filter((booking) =>
    ["REQUESTED", "ACCEPTED", "PAID", "IN_PROGRESS"].includes(booking.status),
  ).length;

  const recentUsers = [...users]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Platform totals from users, bookings and categories."
      />

      {isPending ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[10px]" />
            ))}
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-72 w-full rounded-[10px]" />
            <Skeleton className="h-72 w-full rounded-[10px]" />
          </div>
        </div>
      ) : null}

      {!isPending && isError ? (
        <div className="mt-5">
          <ErrorState
            title="We couldn't load the admin overview"
            message={getErrorMessage(
              usersQuery.error ?? bookingsQuery.error ?? categoriesQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => {
              usersQuery.refetch();
              bookingsQuery.refetch();
              categoriesQuery.refetch();
            }}
          />
        </div>
      ) : null}

      {!isPending && !isError ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Users"
              value={users.length}
              hint={`${customers} customers · ${technicians} technicians · ${blocked} blocked`}
              icon={<Users className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Bookings"
              value={bookings.length}
              hint={`${activeBookings} still active or pending`}
              icon={<CalendarRange className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Paid booking value"
              value={formatBDT(revenue)}
              hint="Paid, in-progress and completed bookings"
              icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Categories"
              value={categories.length}
              hint="Used to group services on the browse page"
              icon={<Tags className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">Newest users</h2>
                <Link
                  href="/dashboard/admin/users"
                  className="text-xs font-medium text-accent hover:text-accent-hover"
                >
                  Manage users
                </Link>
              </div>

              {recentUsers.length === 0 ? (
                <div className="mt-4">
                  <EmptyState title="No users yet" />
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {recentUsers.map((user) => (
                    <li
                      key={user.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge className={roleMeta[user.role].className}>
                          {roleMeta[user.role].label}
                        </Badge>
                        <span className="hidden text-xs text-muted sm:inline">
                          {formatDate(user.createdAt)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">Latest bookings</h2>
                <Link
                  href="/dashboard/admin/bookings"
                  className="text-xs font-medium text-accent hover:text-accent-hover"
                >
                  All bookings
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState title="No bookings yet" />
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
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {booking.customer?.name ?? "Customer"} ·{" "}
                          {formatDateTime(booking.scheduledAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-xs font-medium text-ink">
                          {formatBDT(booking.price)}
                        </span>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${bookingStatusMeta[booking.status].className}`}
                        >
                          {bookingStatusMeta[booking.status].label}
                        </span>
                      </div>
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
