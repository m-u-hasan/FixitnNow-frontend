import { Badge } from "@/components/ui/Badge";
import { bookingStatusMeta, paymentStatusMeta } from "@/lib/status";
import type { BookingStatus, PaymentStatus } from "@/types";

// Consistent coloured label for a booking status.
export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const meta = bookingStatusMeta[status];
  return <Badge className={meta.className}>{meta.label}</Badge>;
}

// Consistent coloured label for a payment status.
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = paymentStatusMeta[status];
  return <Badge className={meta.className}>{meta.label}</Badge>;
}
