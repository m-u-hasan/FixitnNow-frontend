import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AvailabilitySummary } from "@/components/technician/AvailabilitySummary";
import { BookingPanel } from "@/components/technician/BookingPanel";
import { ProfileHeader } from "@/components/technician/ProfileHeader";
import { ReviewList } from "@/components/technician/ReviewList";
import { ServiceList } from "@/components/technician/ServiceList";
import { Skeleton } from "@/components/ui/Skeleton";
import { getTechnicianProfile } from "@/lib/server-api";
import type { TechnicianDetail } from "@/types";

export const metadata: Metadata = {
  title: "Technician profile",
  description:
    "See services, working hours and reviews, then request a booking with this FixItNow technician.",
};

// The page shell renders immediately. The profile data is streamed inside
// Suspense because it depends on the route params and a live API call
// (Cache Components requires dynamic reads to live under a boundary).
export default function TechnicianProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<ProfileSkeleton />}>
          <TechnicianProfileLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function TechnicianProfileLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const technician = await getTechnicianProfile(id);

  // The backend answers 404 for unknown ids; show our custom not-found page.
  if (!technician) notFound();

  return <TechnicianProfile technician={technician} />;
}

function TechnicianProfile({ technician }: { technician: TechnicianDetail }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <ProfileHeader technician={technician} />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <ServiceList
            services={technician.services}
            technicianId={technician.id}
          />
          <ReviewList reviews={technician.reviews} />
        </div>

        <div className="space-y-8 lg:sticky lg:top-20 lg:self-start">
          <BookingPanel technician={technician} />
          <AvailabilitySummary availabilities={technician.availabilities} />
        </div>
      </div>
    </div>
  );
}

// Matches the final layout so the page doesn't jump when data arrives.
function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-[12px] border border-line bg-surface p-6">
        <div className="flex gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-3/4 max-w-md" />
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-28 w-full rounded-[10px]" />
          <Skeleton className="h-28 w-full rounded-[10px]" />
          <Skeleton className="mt-8 h-7 w-28" />
          <Skeleton className="h-24 w-full rounded-[10px]" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-96 w-full rounded-[12px]" />
          <Skeleton className="h-64 w-full rounded-[12px]" />
        </div>
      </div>
    </div>
  );
}
