"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { BookingStatusBadge } from "@/components/bookings/StatusBadge";
import { useTechnicianBookingStatus } from "@/components/technician/useTechnicianBookingStatus";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { DialogContent } from "@/components/ui/Dialog";
import { formatBDT, formatDateTime } from "@/lib/format";
import type { Booking } from "@/types";

// Technician-side booking card with the action buttons that match each
// step of the job flow: Accept/Decline -> Start job -> Complete job.
export function TechnicianBookingCard({ booking }: { booking: Booking }) {
  const mutation = useTechnicianBookingStatus();
  const [confirmAction, setConfirmAction] = useState<
    "DECLINED" | "COMPLETED" | null
  >(null);

  const pending = mutation.isPending;
  const customerName = booking.customer?.name ?? "Customer";

  function runAction(status: "ACCEPTED" | "DECLINED" | "IN_PROGRESS" | "COMPLETED") {
    mutation.mutate({ bookingId: booking.id, status });
  }

  function confirmAndRun() {
    if (!confirmAction) return;
    runAction(confirmAction);
    setConfirmAction(null);
  }

  return (
    <article className="rounded-[10px] border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Avatar name={customerName} size="sm" />
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-snug text-ink">
              {booking.service?.title ?? "Service"}
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              for <span className="font-medium text-ink">{customerName}</span>
            </p>
          </div>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {formatDateTime(booking.scheduledAt)}
        </span>
        {booking.service?.location ? (
          <span>{booking.service.location}</span>
        ) : null}
        <span className="font-medium text-ink">{formatBDT(booking.price)}</span>
      </div>

      {booking.notes ? (
        <p className="mt-3 rounded-lg border border-line bg-[#fbfaf7] px-3 py-2 text-xs leading-relaxed text-muted">
          <span className="font-medium text-ink">Customer notes:</span>{" "}
          {booking.notes}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
        <p className="text-xs leading-relaxed text-muted">
          {booking.status === "REQUESTED" &&
            "New request — accept it so the customer can pay."}
          {booking.status === "ACCEPTED" &&
            "Accepted — waiting for the customer to pay."}
          {booking.status === "PAID" &&
            "Paid — you can start the job whenever you arrive."}
          {booking.status === "IN_PROGRESS" &&
            "Job in progress — mark it completed when the work is done."}
          {booking.status === "COMPLETED" && "Completed. Nice work."}
          {booking.status === "DECLINED" && "You declined this request."}
          {booking.status === "CANCELLED" && "The customer cancelled this booking."}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {booking.status === "REQUESTED" ? (
            <>
              <Button
                size="sm"
                loading={pending}
                onClick={() => runAction("ACCEPTED")}
              >
                Accept
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() => setConfirmAction("DECLINED")}
              >
                Decline
              </Button>
            </>
          ) : null}

          {booking.status === "PAID" ? (
            <Button
              size="sm"
              loading={pending}
              onClick={() => runAction("IN_PROGRESS")}
            >
              Start job
            </Button>
          ) : null}

          {booking.status === "IN_PROGRESS" ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={() => setConfirmAction("COMPLETED")}
            >
              Mark completed
            </Button>
          ) : null}
        </div>
      </div>

      <DialogContent
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={
          confirmAction === "DECLINED"
            ? "Decline this request?"
            : "Mark this job as completed?"
        }
        description={
          confirmAction === "DECLINED"
            ? "The customer will see that you declined. They can still book another time or technician."
            : "Only mark it completed once the work is actually finished. The customer will be able to leave a review."
        }
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => setConfirmAction(null)}
            disabled={pending}
          >
            Go back
          </Button>
          <Button
            variant={confirmAction === "DECLINED" ? "danger" : "primary"}
            onClick={confirmAndRun}
            loading={pending}
          >
            {confirmAction === "DECLINED" ? "Yes, decline" : "Yes, completed"}
          </Button>
        </div>
      </DialogContent>
    </article>
  );
}
