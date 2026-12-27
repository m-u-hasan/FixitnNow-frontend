"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { DialogContent } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { StarRating } from "@/components/ui/StarRating";
import { Textarea } from "@/components/ui/Textarea";
import { createReview } from "@/lib/api/reviews";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { reviewSchema, type ReviewFormValues } from "@/lib/validations";
import type { Booking } from "@/types";

// Star rating + comment form for a COMPLETED booking. One review per booking
// is enforced by the backend as well.
function ReviewForm({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  const rating = useWatch({ control, name: "rating" });

  const mutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
      queryClient.invalidateQueries({
        queryKey: queryKeys.technician(booking.technicianId),
      });
      toast.success("Thanks for your review.");
      onClose();
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't save your review. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: ReviewFormValues) {
    setFormError(null);
    mutation.mutate({
      bookingId: booking.id,
      rating: values.rating,
      comment: values.comment?.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <p className="mb-4 text-sm text-muted">
        How did{" "}
        <span className="font-medium text-ink">
          {booking.service?.title ?? "the service"}
        </span>{" "}
        go?
      </p>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">Rating</span>
        <StarRating
          value={rating}
          onChange={(value) =>
            setValue("rating", value, { shouldValidate: true })
          }
          size="lg"
        />
        {errors.rating?.message ? (
          <p role="alert" className="mt-1.5 text-xs text-[#9a2b21]">
            {errors.rating.message}
          </p>
        ) : null}
      </div>

      <Field
        label="Comment"
        htmlFor="review-comment"
        hint="Optional"
        error={errors.comment?.message}
        className="mt-4"
      >
        <Textarea
          id="review-comment"
          rows={4}
          placeholder="What went well? Anything the next customer should know?"
          invalid={Boolean(errors.comment)}
          {...register("comment")}
        />
      </Field>

      {formError ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
        >
          {formError}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Submit review
        </Button>
      </div>
    </form>
  );
}

export function ReviewDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <DialogContent
      open={open}
      onOpenChange={onOpenChange}
      title="Leave a review"
      description="Your feedback helps other customers choose a technician."
    >
      {booking ? (
        <ReviewForm
          key={booking.id}
          booking={booking}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </DialogContent>
  );
}
