"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { PaymentStatusBadge } from "@/components/bookings/StatusBadge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPayments } from "@/lib/api/payments";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";

// Customer payment history from GET /api/payments.
export default function CustomerPaymentsPage() {
  const paymentsQuery = useQuery({
    queryKey: queryKeys.payments,
    queryFn: getPayments,
  });

  const payments = paymentsQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Every checkout session you have started, including ones still waiting for confirmation."
      />

      <div className="mt-5">
        {paymentsQuery.isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-20 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {paymentsQuery.isError ? (
          <ErrorState
            title="We couldn't load your payments"
            message={getErrorMessage(
              paymentsQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => paymentsQuery.refetch()}
          />
        ) : null}

        {!paymentsQuery.isPending && !paymentsQuery.isError ? (
          payments.length === 0 ? (
            <EmptyState
              title="No payments yet"
              description="Once a technician accepts a booking, you can pay securely through Stripe and it will appear here."
              action={
                <Link
                  href="/dashboard/customer/bookings"
                  className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  View bookings
                </Link>
              }
            />
          ) : (
            <>
              {/* Table for wider screens */}
              <div className="hidden overflow-hidden rounded-[10px] border border-line bg-surface md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-[#fbfaf7] text-xs uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Service</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Paid on</th>
                      <th className="px-4 py-3 font-medium">Job time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink">
                            {payment.booking?.service?.title ?? "Service"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            {payment.currency.toUpperCase()}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {formatBDT(payment.amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <PaymentStatusBadge status={payment.status} />
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {payment.paidAt ? formatDateTime(payment.paidAt) : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {payment.booking?.scheduledAt
                            ? formatDateTime(payment.booking.scheduledAt)
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Stacked cards for phones */}
              <div className="space-y-3 md:hidden">
                {payments.map((payment) => (
                  <Card key={payment.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          {payment.booking?.service?.title ?? "Service"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {payment.booking?.scheduledAt
                            ? formatDateTime(payment.booking.scheduledAt)
                            : "—"}
                        </p>
                      </div>
                      <PaymentStatusBadge status={payment.status} />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                      <span className="font-medium text-ink">
                        {formatBDT(payment.amount)}
                      </span>
                      <span className="text-xs text-muted">
                        {payment.paidAt
                          ? `Paid ${formatDateTime(payment.paidAt)}`
                          : "Not paid yet"}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )
        ) : null}
      </div>
    </div>
  );
}
