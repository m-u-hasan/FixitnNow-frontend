import type {
  ActiveStatus,
  BookingStatus,
  PaymentStatus,
  Role,
} from "@/types";

// Shared labels and badge styles so statuses look the same on every page.

export const bookingStatusMeta: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  REQUESTED: {
    label: "Requested",
    className: "border-[#f0dfc0] bg-[#fbf1de] text-[#7a4a08]",
  },
  ACCEPTED: {
    label: "Accepted",
    className: "border-[#cfe0f5] bg-[#e8f0fb] text-[#1e4a82]",
  },
  DECLINED: {
    label: "Declined",
    className: "border-[#f1cbc7] bg-[#fbeae8] text-[#9a2b21]",
  },
  PAID: {
    label: "Paid",
    className: "border-[#ded2f2] bg-[#f0ebfa] text-[#5b3b99]",
  },
  IN_PROGRESS: {
    label: "In progress",
    className: "border-[#c6e4d3] bg-[#e5f3eb] text-[#1c6b43]",
  },
  COMPLETED: {
    label: "Completed",
    className: "border-[#e2ded5] bg-[#f1efea] text-[#55524c]",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "border-[#e2c4c0] bg-[#f3e4e2] text-[#7a1b14]",
  },
};

export const paymentStatusMeta: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className: "border-[#f0dfc0] bg-[#fbf1de] text-[#7a4a08]",
  },
  COMPLETED: {
    label: "Paid",
    className: "border-[#c6e4d3] bg-[#e5f3eb] text-[#1c6b43]",
  },
  FAILED: {
    label: "Failed",
    className: "border-[#f1cbc7] bg-[#fbeae8] text-[#9a2b21]",
  },
};

export const roleMeta: Record<Role, { label: string; className: string }> = {
  CUSTOMER: {
    label: "Customer",
    className: "border-[#cfe0f5] bg-[#e8f0fb] text-[#1e4a82]",
  },
  TECHNICIAN: {
    label: "Technician",
    className: "border-[#c6e4d3] bg-[#e5f3eb] text-[#1c6b43]",
  },
  ADMIN: {
    label: "Admin",
    className: "border-[#ded2f2] bg-[#f0ebfa] text-[#5b3b99]",
  },
};

export const activeStatusMeta: Record<
  ActiveStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Active",
    className: "border-[#c6e4d3] bg-[#e5f3eb] text-[#1c6b43]",
  },
  BLOCKED: {
    label: "Blocked",
    className: "border-[#f1cbc7] bg-[#fbeae8] text-[#9a2b21]",
  },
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
