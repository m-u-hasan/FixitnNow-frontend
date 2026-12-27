"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { DialogContent } from "@/components/ui/Dialog";
import { cancelBooking } from "@/lib/api/bookings";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import type { Booking } from "@/types";

// Confirmation dialog before a customer cancels a REQUESTED/ACCEPTED booking.
export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
      queryClient.invalidateQueries({ queryKey: queryKeys.payments });
      queryClient.invalidateQueries({ queryKey: queryKeys.booking(updated.id) });
      toast.success("Booking cancelled.");
      setErrorMessage(null);
      onOpenChange(false);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't cancel this booking. Please try again.",
      );
      setErrorMessage(message);
      toast.error(message);
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setErrorMessage(null);
    onOpenChange(nextOpen);
  }

  function confirm() {
    if (!booking) return;
    setErrorMessage(null);
    mutation.mutate(booking.id);
  }

  return (
    <DialogContent
      open={open}
      onOpenChange={handleOpenChange}
      title="Cancel this booking?"
      description={
        booking
          ? `“${booking.service?.title ?? "Service"}” on ${formatDateTime(booking.scheduledAt)} will be released. This can't be undone.`
          : undefined
      }
    >
      {errorMessage ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={() => handleOpenChange(false)}
          disabled={mutation.isPending}
        >
          Keep booking
        </Button>
        <Button variant="danger" onClick={confirm} loading={mutation.isPending}>
          Yes, cancel it
        </Button>
      </div>
    </DialogContent>
  );
}
