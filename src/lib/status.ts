import type {
  ActiveStatus,
  BookingStatus,
  PaymentStatus,
  Role,
} from "@/types";

// Shared labels and badge styles so statuses look the same on every page.
// Primary teal marks normal states; red is reserved for negative outcomes.

const primaryBadge = "border-accent-line bg-accent-soft text-accent";
const dangerBadge = "border-danger-line bg-danger-soft text-danger";

export const bookingStatusMeta: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  REQUESTED: { label: "Requested", className: primaryBadge },
  ACCEPTED: { label: "Accepted", className: primaryBadge },
  DECLINED: { label: "Declined", className: dangerBadge },
  PAID: { label: "Paid", className: primaryBadge },
  IN_PROGRESS: { label: "In progress", className: primaryBadge },
  COMPLETED: { label: "Completed", className: primaryBadge },
  CANCELLED: { label: "Cancelled", className: dangerBadge },
};

export const paymentStatusMeta: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "Pending", className: primaryBadge },
  COMPLETED: { label: "Paid", className: primaryBadge },
  FAILED: { label: "Failed", className: dangerBadge },
};

export const roleMeta: Record<Role, { label: string; className: string }> = {
  CUSTOMER: { label: "Customer", className: primaryBadge },
  TECHNICIAN: { label: "Technician", className: primaryBadge },
  ADMIN: { label: "Admin", className: primaryBadge },
};

export const activeStatusMeta: Record<
  ActiveStatus,
  { label: string; className: string }
> = {
  ACTIVE: { label: "Active", className: primaryBadge },
  BLOCKED: { label: "Blocked", className: dangerBadge },
};

// Customers can cancel a booking while it is still waiting to start.
export const CANCELLABLE_STATUSES: BookingStatus[] = ["REQUESTED", "ACCEPTED"];

// A booking counts as revenue once the customer has paid.
export const REVENUE_STATUSES: BookingStatus[] = [
  "PAID",
  "IN_PROGRESS",
  "COMPLETED",
];

// Bookings that are currently in motion (for "active jobs" counts).
export const ACTIVE_STATUSES: BookingStatus[] = [
  "ACCEPTED",
  "PAID",
  "IN_PROGRESS",
];
