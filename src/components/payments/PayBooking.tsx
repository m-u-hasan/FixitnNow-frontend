"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getBooking } from "@/lib/api/bookings";
import { createPayment } from "@/lib/api/payments";
import { savePendingPayment } from "@/lib/auth-storage";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { REVENUE_STATUSES } from "@/lib/status";

// Payment initiation screen. Only bookings in ACCEPTED state can be paid;
// every other status gets a clear explanation instead of a broken button.
export function PayBooking({ bookingId }: { bookingId: string }) {
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const bookingQuery = useQuery({
    queryKey: queryKeys.booking(bookingId),
    queryFn: () => getBooking(bookingId),
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const session = await createPayment(bookingId);
      return session;
    },
    onSuccess: (session) => {
      const booking = bookingQuery.data;
      if (!session.url) {
        const message =
          "Stripe didn't return a checkout link. Please try again in a moment.";
        setPaymentError(message);
        toast.error(message);
        return;
      }

      // Remember which booking is being paid so the success/cancel pages
      // can show the right retry and confirmation links.
      if (booking) {
        savePendingPayment({
          bookingId: booking.id,
          amount: booking.price,
          serviceTitle: booking.service?.title ?? "Service",
        });
      }

      // Full redirect to Stripe's hosted Checkout page.
      window.location.assign(session.url);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't start the payment. Please try again.",
      );
      setPaymentError(message);
      toast.error(message);
    },
  });

  if (bookingQuery.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-36" />
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Skeleton className="h-72 w-full rounded-[10px]" />
          <Skeleton className="h-64 w-full rounded-[10px]" />
        </div>
      </div>
    );
  }

  if (bookingQuery.isError) {
    return (
      <ErrorState
        title="We couldn't load this booking"
        message={getErrorMessage(
          bookingQuery.error,
          "The booking may not exist or may belong to another account.",
        )}
        onRetry={() => bookingQuery.refetch()}
        action={
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Back to bookings
          </Link>
        }
      />
    );
  }

  const booking = bookingQuery.data;
  if (!booking) return null;

  const backLink = (
    <Link
      href="/dashboard/customer/bookings"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to bookings
    </Link>
  );

  // Already paid or further along in the job flow.
  if (REVENUE_STATUSES.includes(booking.status)) {
    return (
      <div>
        {backLink}
        <div className="mt-5">
          <EmptyState
            title="This booking is already paid"
            description={`It is currently marked “${booking.status === "PAID" ? "Paid" : booking.status === "IN_PROGRESS" ? "In progress" : "Completed"}”. You don't need to pay again.`}
            action={
              <Link
                href="/dashboard/customer/bookings"
                className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                View my bookings
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  // Not ready for payment yet (still requested, declined or cancelled).
  if (booking.status !== "ACCEPTED") {
    const note =
      booking.status === "REQUESTED"
        ? "The technician needs to accept your request first. Once they do, this booking becomes payable and a Pay now button appears in your bookings list."
        : booking.status === "DECLINED"
          ? "The technician declined this request, so there is nothing to pay. Try booking another time or technician."
          : "This booking was cancelled, so there is nothing to pay. You can book the service again anytime.";

    return (
      <div>
        {backLink}
        <div className="mt-5">
          <EmptyState
            title="This booking can't be paid right now"
            description={note}
            action={
              <Link
                href="/dashboard/customer/bookings"
                className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                View my bookings
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const technicianName = booking.technician?.user?.name ?? "Technician";

  return (
    <div>
      {backLink}

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Checkout
        </p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Pay for your booking
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Your technician accepted this job. Complete the payment to confirm
          your time slot and let them start work.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-ink">
                {booking.service?.title ?? "Service"}
              </h2>
              <p className="mt-1 text-sm text-muted">
                with <span className="font-medium text-ink">{technicianName}</span>
              </p>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>

          <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Scheduled time</dt>
              <dd className="text-right font-medium text-ink">
                {formatDateTime(booking.scheduledAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Location</dt>
              <dd className="text-right font-medium text-ink">
                {booking.service?.location || "To be confirmed"}
              </dd>
            </div>
            {booking.notes ? (
              <div className="rounded-lg border border-line bg-[#fbfaf7] px-3 py-2.5">
                <dt className="text-xs text-muted">Your notes</dt>
                <dd className="mt-1 text-sm text-ink">{booking.notes}</dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card className="h-fit p-5 sm:p-6">
          <p className="text-xs font-medium uppercase tracking-[0.1em] text-muted">
            Total to pay
          </p>
          <p className="mt-2 font-display text-4xl leading-none text-ink">
            {formatBDT(booking.price)}
          </p>
          <p className="mt-1.5 text-xs text-muted">One-time payment, BDT</p>

          <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            <p className="flex items-start gap-2">
              <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              You will be redirected to Stripe&apos;s secure checkout page.
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              FixItNow never sees or stores your card details.
            </p>
          </div>

          {paymentError ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
            >
              {paymentError}
            </div>
          ) : null}

          <Button
            type="button"
            size="lg"
            loading={mutation.isPending}
            onClick={() => {
              setPaymentError(null);
              mutation.mutate();
            }}
            className="mt-5 w-full"
          >
            Pay with Stripe
          </Button>

          {mutation.isPending ? (
            <p className="mt-2 text-center text-xs text-muted">
              Redirecting to Stripe…
            </p>
          ) : null}

          <p className="mt-4 rounded-lg border border-line bg-[#fbfaf7] px-3 py-2.5 text-xs leading-relaxed text-muted">
            Testing with Stripe test mode? Use card{" "}
            <span className="font-mono text-ink">4242 4242 4242 4242</span> with
            any future expiry date and any CVC.
          </p>
        </Card>
      </div>
    </div>
  );
}
