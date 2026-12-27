"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { TechnicianBookingCard } from "@/components/technician/TechnicianBookingCard";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getTechnicianBookings, getTechnicianServices } from "@/lib/api/technician";
import { formatBDT } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { ACTIVE_STATUSES, REVENUE_STATUSES } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";

// Technician overview: pending requests, active jobs, completed work and
// earnings (sum of prices for paid/in-progress/completed bookings).
export default function TechnicianOverviewPage() {
  const user = useAuthStore((state) => state.user);

  const bookingsQuery = useQuery({
    queryKey: queryKeys.technicianBookings,
    queryFn: getTechnicianBookings,
  });

  const servicesQuery = useQuery({
    queryKey: queryKeys.technicianServices,
    queryFn: getTechnicianServices,
  });

  const bookings = bookingsQuery.data ?? [];
  const pendingRequests = bookings.filter((booking) => booking.status === "REQUESTED");
  const activeJobs = bookings.filter((booking) =>
    ACTIVE_STATUSES.includes(booking.status),
  );
  const completedJobs = bookings.filter((booking) => booking.status === "COMPLETED");
  const earnings = bookings
    .filter((booking) => REVENUE_STATUSES.includes(booking.status))
    .reduce((sum, booking) => sum + booking.price, 0);

  const upcoming = bookings
    .filter((booking) =>
      ["REQUESTED", "ACCEPTED", "PAID", "IN_PROGRESS"].includes(booking.status),
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    )
    .slice(0, 4);

  const profile = user?.technicianProfile;
  const hasBio = Boolean(profile?.bio?.trim());
  const hasSkills = (profile?.skills?.length ?? 0) > 0;
  const hasLocation = Boolean(profile?.location?.trim());
  const hasServices = (servicesQuery.data?.length ?? 0) > 0;
  const profileIncomplete = !hasBio || !hasSkills || !hasLocation || !hasServices;

  const isPending = bookingsQuery.isPending;
  const isError = bookingsQuery.isError;

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Your requests, running jobs and paid earnings."
        action={
          <Link
            href="/dashboard/technician/bookings"
            className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            View all bookings
          </Link>
        }
      />

      {isPending ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[10px]" />
            ))}
          </div>
          <Skeleton className="mt-6 h-64 w-full rounded-[10px]" />
        </div>
      ) : null}

      {isError ? (
        <div className="mt-5">
          <ErrorState
            title="We couldn't load your dashboard"
            message={getErrorMessage(
              bookingsQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => bookingsQuery.refetch()}
          />
        </div>
      ) : null}

      {!isPending && !isError ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Pending requests"
              value={pendingRequests.length}
              hint="Waiting for you to accept or decline"
              icon={<AlertCircle className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Active jobs"
              value={activeJobs.length}
              hint="Accepted, paid or in progress"
              icon={<Briefcase className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Completed jobs"
              value={completedJobs.length}
              hint="Finished work customers can review"
              icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            />
            <StatCard
              label="Earned from paid jobs"
              value={formatBDT(earnings)}
              hint="Sum of paid, in-progress and completed bookings"
              icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          {profileIncomplete && !servicesQuery.isPending ? (
            <Card className="mt-5 border-[#f0dfc0] bg-[#fbf8ef] p-4">
              <div className="flex items-start gap-3">
                <BadgeCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#7a4a08]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-ink">
                    Finish your technician profile
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Customers trust complete profiles. Add a bio, skills and
                    location, then list at least one active service so people
                    can find you.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!hasBio || !hasSkills || !hasLocation ? (
                      <Link
                        href="/dashboard/technician/profile"
                        className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        Update profile
                      </Link>
                    ) : null}
                    {!hasServices ? (
                      <Link
                        href="/dashboard/technician/services"
                        className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        Add a service
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>
          ) : null}

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">Upcoming jobs</h2>
              <Link
                href="/dashboard/technician/bookings"
                className="text-xs font-medium text-accent hover:text-accent-hover"
              >
                All bookings
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                title="No upcoming jobs"
                description="When a customer books one of your services, the request will appear here so you can accept it."
                action={
                  <Link
                    href="/dashboard/technician/services"
                    className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                  >
                    Manage services
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {upcoming.map((booking) => (
                  <TechnicianBookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
