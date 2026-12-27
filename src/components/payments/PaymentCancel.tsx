"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPendingPayment } from "@/lib/auth-storage";
import { formatBDT } from "@/lib/format";
import type { PendingPayment } from "@/types";

// Stripe sends the customer back here when they close Checkout without
// paying. The booking stays ACCEPTED, so we offer a retry link when we know
// which booking was being paid.
export function PaymentCancel() {
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<PendingPayment | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPending(getPendingPayment());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!loaded) {
    return (
      <Card className="p-6 sm:p-8">
        <Skeleton className="h-7 w-7 rounded-full" />
        <Skeleton className="mt-4 h-10 w-72 max-w-full" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
        <Skeleton className="mt-6 h-10 w-56" />
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <XCircle className="h-8 w-8 text-[#9a2b21]" aria-hidden="true" />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9a2b21]">
        Checkout cancelled
      </p>
      <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink">
        Payment cancelled — you haven&apos;t been charged
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
        No money left your account. Your booking is still held while it is in
        the accepted state, so you can come back and pay whenever you&apos;re
        ready.
      </p>

      {pending ? (
        <div className="mt-5 rounded-lg border border-line bg-[#fbfaf7] px-4 py-3.5 text-sm">
          <p className="font-medium text-ink">{pending.serviceTitle}</p>
          {pending.amount > 0 ? (
            <p className="mt-0.5 text-xs text-muted">
              Amount due: {formatBDT(pending.amount)}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {pending ? (
          <Link
            href={`/dashboard/customer/bookings/${pending.bookingId}/pay`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try payment again
          </Link>
        ) : null}
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
        >
          Back to my bookings
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
        >
          Home
        </Link>
      </div>
    </Card>
  );
}
