import { apiFetch } from "@/lib/api";
import type {
  CreatePaymentResponse,
  PaymentWithBooking,
} from "@/types";

// POST /api/payments/create -> starts Stripe Checkout for an ACCEPTED booking.
// The backend returns the hosted Stripe URL and session id.
export function createPayment(bookingId: string) {
  return apiFetch<CreatePaymentResponse>("/api/payments/create", {
    method: "POST",
    body: { bookingId },
  });
}

// GET /api/payments -> customer payment history (with booking + service).
export function getPayments() {
  return apiFetch<PaymentWithBooking[]>("/api/payments");
}
