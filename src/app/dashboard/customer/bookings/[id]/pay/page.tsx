import { Suspense } from "react";
import type { Metadata } from "next";
import { PayBooking } from "@/components/payments/PayBooking";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Pay for booking",
  description: "Complete the secure Stripe payment for your accepted FixItNow booking.",
};

// The page reads the dynamic booking id from params. Awaiting params inside
// Suspense keeps the shell instant (required by Cache Components).
export default function PayBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-12 w-80 max-w-full" />
            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <Skeleton className="h-72 w-full rounded-[10px]" />
              <Skeleton className="h-64 w-full rounded-[10px]" />
            </div>
          </div>
        }
      >
        <PayBookingLoader params={params} />
      </Suspense>
    </div>
  );
}

async function PayBookingLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PayBooking bookingId={id} />;
}
