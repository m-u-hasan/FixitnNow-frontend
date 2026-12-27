"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateTechnicianBookingStatus } from "@/lib/api/technician";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import type { Booking, TechnicianBookingStatus } from "@/types";

const SUCCESS_MESSAGES: Record<TechnicianBookingStatus, string> = {
  ACCEPTED: "Booking accepted. The customer can pay now.",
  DECLINED: "Booking declined.",
  IN_PROGRESS: "Job marked as in progress.",
  COMPLETED: "Job marked as completed.",
};

type Variables = {
  bookingId: string;
  status: TechnicianBookingStatus;
};

// Shared mutation for technician booking status changes.
// New status is applied optimistically so the card updates immediately,
// and rolled back if the backend rejects the change.
export function useTechnicianBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, status }: Variables) =>
      updateTechnicianBookingStatus(bookingId, status),
    onMutate: async ({ bookingId, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.technicianBookings });
      const previous = queryClient.getQueryData<Booking[]>(
        queryKeys.technicianBookings,
      );

      if (previous) {
        queryClient.setQueryData<Booking[]>(
          queryKeys.technicianBookings,
          previous.map((booking) =>
            booking.id === bookingId ? { ...booking, status } : booking,
          ),
        );
      }

      return { previous };
    },
    onSuccess: (_booking, variables) => {
      toast.success(SUCCESS_MESSAGES[variables.status]);
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.technicianBookings, context.previous);
      }
      toast.error(
        getErrorMessage(error, "We couldn't update the booking status. Please try again."),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.technicianBookings });
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
    },
  });
}
