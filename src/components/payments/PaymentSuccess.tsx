"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { getBooking } from "@/lib/api/bookings";
import { getPayments } from "@/lib/api/payments";
import {
  clearPendingPayment,
  getPendingPayment,
} from "@/lib/auth-storage";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { REVENUE_STATUSES } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";
import type { PendingPayment } from "@/types";

const MAX_POLLS = 20;

// Payment status screen reached from Stripe Checkout.
// Stripe sends the customer here with ?session_id=... before the backend
// webhook may have flipped the booking to PAID. So we resolve the booking,
// then poll GET /api/bookings/:id until it is paid (or the attempts run out
// and we show an "awaiting confirmation" message — never a false failure).
export function PaymentSuccess() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const sessionId = searchParams.get("session_id");

  const isHydrated = useAuthStore((state) => state.isHydrated);
  const token = useAuthStore((state) => state.token);

  const [pending, setPending] = useState<PendingPayment | null>(null);
  const [pendingLoaded, setPendingLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPending(getPendingPayment());
      setPendingLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments,
    queryFn: getPayments,
    enabled: isHydrated && Boolean(token),
    staleTime: 0,
  });

  // Match the Stripe Checkout Session id from the URL to a payment row.
  const paymentMatch = useMemo(() => {
    if (!sessionId) return null;
    return (
      (paymentsQuery.data ?? []).find(
        (payment) => payment.stripeSessionId === sessionId,
      ) ?? null
    );
  }, [paymentsQuery.data, sessionId]);

  // Resolve the booking from the payment row, or fall back to the booking
  // saved in localStorage before redirecting to Stripe.
  const bookingId = paymentMatch?.bookingId ?? pending?.bookingId ?? null;

  const bookingQuery = useQuery({
    queryKey: ["paymentSuccessBooking", bookingId],
    queryFn: () => getBooking(bookingId as string),
    enabled: isHydrated && Boolean(token) && Boolean(bookingId),
    staleTime: 0,
    refetchInterval: (query) => {
      const booking = query.state.data;
      if (booking && REVENUE_STATUSES.includes(booking.status)) return false;
      const attempts = query.state.dataUpdateCount + query.state.errorUpdateCount;
      if (attempts >= MAX_POLLS) return false;
      return 2000;
    },
  });

  const booking = bookingQuery.data;
  const isPaid = Boolean(booking && REVENUE_STATUSES.includes(booking.status));

  // Stop telling the user we're still confirming after the poll window.
  const [pollExpired, setPollExpired] = useState(false);
  useEffect(() => {
    if (!bookingId || !token || !isHydrated || isPaid) return;
    const timer = window.setTimeout(() => setPollExpired(true), MAX_POLLS * 2000);
    return () => window.clearTimeout(timer);
  }, [bookingId, token, isHydrated, isPaid]);
  const pollingFinished = pollExpired;

  // Once confirmed, clear the saved booking id and refresh dashboards.
  useEffect(() => {
    if (!isPaid) return;
    clearPendingPayment();
    queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
    queryClient.invalidateQueries({ queryKey: queryKeys.payments });
  }, [isPaid, queryClient]);

  const reference = sessionId ? sessionId.slice(-6) : null;

  // Still restoring the session / matching the payment row.
  const resolving =
    !isHydrated ||
    (Boolean(token) && paymentsQuery.isPending) ||
    (!paymentMatch && !pendingLoaded);

  if (resolving) {
    return <ConfirmingPanel reference={reference} />;
  }

  if (!token) {
    const next = `/payment/success${sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ""}`;
    return (
      <div className="rounded-[12px] border border-line bg-surface p-6 sm:p-8">
        <h1 className="font-display text-3xl text-ink">Sign in to see your payment status</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
          Your payment page is tied to your FixItNow account. Sign in again and
          we&apos;ll pick up where you left off.
        </p>
        <Link
          href={`/auth/login?next=${encodeURIComponent(next)}`}
          className="mt-5 inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
        >
          Sign in
        </Link>
      </div>
    );
  }

  // Payment exists but we cannot connect it to a booking automatically.
  if (!bookingId) {
    return (
      <Card className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Payment
        </p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
          Payment received
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Thanks! We couldn&apos;t match this checkout to a booking
          automatically, but your bookings page will show the latest status.
          You haven&apos;t been charged twice — there&apos;s nothing else to do.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            View my bookings
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Back to home
          </Link>
        </div>
      </Card>
    );
  }

  if (bookingQuery.isError && !booking) {
    return (
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Payment
        </p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
          We couldn&apos;t check the payment status
        </h1>
        <div className="mt-4">
          <ErrorState
            message={getErrorMessage(
              bookingQuery.error,
              "Your payment may still have gone through. Check your bookings before trying again.",
            )}
            onRetry={() => {
              bookingQuery.refetch();
              paymentsQuery.refetch();
            }}
            action={
              <Link
                href="/dashboard/customer/bookings"
                className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-[#d6d0c4]"
              >
                View my bookings
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (!booking || (!isPaid && !pollingFinished)) {
    return (
      <ConfirmingPanel
        reference={reference}
        bookingTitle={booking?.service?.title}
        bookingTime={booking ? formatDateTime(booking.scheduledAt) : undefined}
        amount={booking ? formatBDT(booking.price) : undefined}
      />
    );
  }

  if (isPaid) {
    return (
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-7 w-7 shrink-0 text-[#1c6b43]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1c6b43]">
              Payment confirmed
            </p>
            <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
              You&apos;re all set
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Stripe accepted your payment and your booking is marked{" "}
              <span className="font-medium text-ink">
                {booking.status === "PAID"
                  ? "paid"
                  : booking.status === "IN_PROGRESS"
                    ? "in progress"
                    : "completed"}
              </span>
              . The technician has been notified.
            </p>
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Service</dt>
            <dd className="text-right font-medium text-ink">
              {booking.service?.title ?? "Service"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Technician</dt>
            <dd className="text-right font-medium text-ink">
              {booking.technician?.user?.name ?? "Technician"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Scheduled time</dt>
            <dd className="text-right font-medium text-ink">
              {formatDateTime(booking.scheduledAt)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Amount paid</dt>
            <dd className="text-right font-medium text-ink">
              {formatBDT(paymentMatch?.amount ?? booking.price)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">Booking status</dt>
            <dd>
              <BookingStatusBadge status={booking.status} />
            </dd>
          </div>
          {reference ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Stripe reference</dt>
              <dd className="font-mono text-xs text-ink">…{reference}</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            View my bookings
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Back to home
          </Link>
        </div>
      </Card>
    );
  }

  // Polling ended but the webhook still hasn't confirmed the booking.
  // Never tell the customer the payment failed — it may just be slower.
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 h-6 w-6 shrink-0 text-[#7a4a08]" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a4a08]">
            Almost there
          </p>
          <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
            Payment received, confirmation pending
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Stripe accepted your payment, but our server hasn&apos;t marked the
            booking as paid yet. This can take a little longer after a slow
            connection. Please don&apos;t pay again — refresh in a moment or
            check your bookings.
          </p>
        </div>
      </div>

      <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Service</dt>
          <dd className="text-right font-medium text-ink">
            {booking.service?.title ?? "Service"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Scheduled time</dt>
          <dd className="text-right font-medium text-ink">
            {formatDateTime(booking.scheduledAt)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Booking status</dt>
          <dd>
            <BookingStatusBadge status={booking.status} />
          </dd>
        </div>
        {reference ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Stripe reference</dt>
            <dd className="font-mono text-xs text-ink">…{reference}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button
          onClick={() => {
            bookingQuery.refetch();
            paymentsQuery.refetch();
          }}
          loading={bookingQuery.isFetching || paymentsQuery.isFetching}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh status
        </Button>
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
        >
          View my bookings
        </Link>
      </div>
    </Card>
  );
}

function ConfirmingPanel({
  reference,
  bookingTitle,
  bookingTime,
  amount,
}: {
  reference: string | null;
  bookingTitle?: string;
  bookingTime?: string;
  amount?: string;
}) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <Spinner className="mt-1 h-6 w-6 shrink-0 text-accent" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Payment
          </p>
          <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
            Confirming your payment…
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            We&apos;re waiting for Stripe&apos;s confirmation to reach our
            server. This usually takes a few seconds — keep this page open.
          </p>
        </div>
      </div>

      {bookingTitle || bookingTime || amount ? (
        <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
          {bookingTitle ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Service</dt>
              <dd className="text-right font-medium text-ink">{bookingTitle}</dd>
            </div>
          ) : null}
          {bookingTime ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Scheduled time</dt>
              <dd className="text-right font-medium text-ink">{bookingTime}</dd>
            </div>
          ) : null}
          {amount ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Amount</dt>
              <dd className="text-right font-medium text-ink">{amount}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {reference ? (
        <p className="mt-5 text-xs text-muted">
          Stripe reference: <span className="font-mono text-ink">…{reference}</span>
        </p>
      ) : null}
    </Card>
  );
}
