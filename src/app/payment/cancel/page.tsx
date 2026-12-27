import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PaymentCancel } from "@/components/payments/PaymentCancel";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description:
    "Your Stripe checkout was cancelled and no payment was taken. Try again from your bookings.",
};

export default function PaymentCancelPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <PaymentCancel />
      </main>
      <SiteFooter />
    </>
  );
}
