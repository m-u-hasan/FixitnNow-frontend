import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentSuccess } from "@/components/payments/PaymentSuccess";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Payment confirmation",
  description: "We're confirming your Stripe payment with FixItNow.",
};

// Stripe redirects here with ?session_id=... after a successful checkout.
// PaymentSuccess reads search params and polls the booking status.
export default function PaymentSuccessPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <Suspense
        fallback={
          <div className="rounded-[12px] border border-line bg-surface p-6 sm:p-8">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-10 w-72 max-w-full" />
            <Skeleton className="mt-4 h-4 w-full max-w-lg" />
            <Skeleton className="mt-2 h-4 w-2/3 max-w-sm" />
          </div>
        }
      >
        <PaymentSuccess />
      </Suspense>
    </main>
  );
}
