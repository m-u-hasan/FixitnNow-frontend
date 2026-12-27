"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock, Lock } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { getSlotsForDate, getNextDays } from "@/lib/availability";
import { formatBDT, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { bookingStatusMeta, roleMeta } from "@/lib/status";
import { bookingSchema, type BookingFormValues } from "@/lib/validations";
import { createBooking } from "@/lib/api/bookings";
import { useAuthStore } from "@/store/auth-store";
import type { Booking, TechnicianDetail } from "@/types";

const ROLE_HOME = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
} as const;

// Interactive booking box on the technician profile.
// - Customers choose one of the technician's active services, a day from
//   the next 14 days and a 1-hour start time inside the weekly blocks.
// - Logged-out visitors and non-customer roles are guided instead of
//   being shown a form that would fail on the backend.
export function BookingPanel({ technician }: { technician: TechnicianDetail }) {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const activeServices = useMemo(
    () => technician.services.filter((service) => service.isActive),
    [technician.services],
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: activeServices[0]?.id ?? "",
      scheduledAt: "",
      notes: "",
    },
  });

  const selectedServiceId = useWatch({ control, name: "serviceId" });
  const selectedScheduledAt = useWatch({ control, name: "scheduledAt" });
  const selectedService = activeServices.find(
    (service) => service.id === selectedServiceId,
  );

  // Read the clock after mount so the server-rendered HTML and the first
  // browser render contain the same day list (avoids hydration mismatch
  // and prerender time errors).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const days = useMemo(
    () => (now ? getNextDays(14, now, technician.availabilities) : []),
    [now, technician.availabilities],
  );
  const [chosenDate, setChosenDate] = useState("");
  const firstAvailableKey = days.find((day) => day.hasAvailability)?.dateKey ?? "";
  const selectedDate = days.some((day) => day.dateKey === chosenDate)
    ? chosenDate
    : firstAvailableKey;

  const slots = useMemo(
    () =>
      now && selectedDate
        ? getSlotsForDate(selectedDate, technician.availabilities, now)
        : [],
    [now, selectedDate, technician.availabilities],
  );
  const hasAvailableSlot = slots.some((slot) => !slot.disabled);
  const hasAnyAvailability = days.some((day) => day.hasAvailability);

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      setConfirmedBooking(booking);
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
      toast.success("Booking request sent. The technician will review it soon.");
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't send your booking request. Please try again.",
      );
      setError("root", { message });
      toast.error(message);
    },
  });

  function onSubmit(values: BookingFormValues) {
    if (!values.scheduledAt) {
      setError("scheduledAt", { message: "Pick an available time slot" });
      return;
    }

    mutation.mutate({
      serviceId: values.serviceId,
      scheduledAt: values.scheduledAt,
      notes: values.notes?.trim() || undefined,
    });
  }

  function pickDate(dateKey: string) {
    setChosenDate(dateKey);
    // The old time belongs to another day, so clear it.
    setValue("scheduledAt", "", { shouldValidate: false });
  }

  function bookAnother() {
    setConfirmedBooking(null);
    setChosenDate("");
    reset({
      serviceId: activeServices[0]?.id ?? "",
      scheduledAt: "",
      notes: "",
    });
  }

  // ---- Panel shell ----
  const heading = (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2
        id={`booking-${technician.id}`}
        className="font-display text-2xl text-ink"
      >
        Book a time
      </h2>
      {selectedService ? (
        <span className="text-sm font-medium text-ink">
          {formatBDT(selectedService.price)}
        </span>
      ) : null}
    </div>
  );

  return (
    <section
      aria-labelledby={`booking-${technician.id}`}
      className="rounded-[12px] border border-line bg-surface p-5 sm:p-6"
    >
      {heading}

      {!isHydrated ? (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : null}

      {isHydrated && (!token || !user) ? (
        <div>
          <p className="text-sm leading-relaxed text-muted">
            Sign in with a customer account to choose a service and request a
            time. You are only charged after the technician accepts.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/auth/login?next=/technicians/${technician.id}`}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Sign in to book
            </Link>
            <Link
              href="/auth/register?role=CUSTOMER"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
            >
              Create an account
            </Link>
          </div>
        </div>
      ) : null}

      {isHydrated && token && user && user.role !== "CUSTOMER" ? (
        <div>
          <div className="flex items-start gap-2.5 rounded-lg border border-line bg-[#f7f5f0] px-3.5 py-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-muted">
              Only customer accounts can book services. You are signed in as{" "}
              <span className="font-medium text-ink">
                {roleMeta[user.role].label.toLowerCase()}
              </span>
              .
            </p>
          </div>
          <Link
            href={ROLE_HOME[user.role]}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Go to your dashboard
          </Link>
        </div>
      ) : null}

      {isHydrated && token && user && user.role === "CUSTOMER" ? (
        <>
          {activeServices.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted">
              This technician doesn&apos;t have any active services to book
              right now. Try again later.
            </p>
          ) : confirmedBooking ? (
            <div>
              <div className="flex items-start gap-3 rounded-lg border border-[#c6e4d3] bg-[#e5f3eb] px-4 py-3.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1c6b43]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#145232]">
                    Booking request sent
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#2b5c44]">
                    We told {technician.user?.name ?? "the technician"}. Wait
                    for them to accept before you pay.
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2.5 rounded-lg border border-line bg-[#fbfaf7] p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Service</dt>
                  <dd className="text-right font-medium text-ink">
                    {confirmedBooking.service?.title ?? selectedService?.title}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Time</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatDateTime(confirmedBooking.scheduledAt)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Price</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatBDT(confirmedBooking.price)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Status</dt>
                  <dd>
                    <Badge
                      className={
                        bookingStatusMeta[confirmedBooking.status].className
                      }
                    >
                      {bookingStatusMeta[confirmedBooking.status].label}
                    </Badge>
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/dashboard/customer/bookings"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  View my bookings
                </Link>
                <Button variant="secondary" onClick={bookAnother}>
                  Book another time
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <input type="hidden" {...register("scheduledAt")} />

              <div className="space-y-5">
                <Field label="Service" htmlFor="booking-service" error={errors.serviceId?.message}>
                  <Select
                    id="booking-service"
                    invalid={Boolean(errors.serviceId)}
                    {...register("serviceId")}
                  >
                    {activeServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title} — {formatBDT(service.price)}
                      </option>
                    ))}
                  </Select>
                </Field>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-ink">Date</span>
                    <span className="text-xs text-muted">Next 14 days</span>
                  </div>

                  {!now ? (
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: 7 }).map((_, index) => (
                        <Skeleton key={index} className="h-14 w-full" />
                      ))}
                    </div>
                  ) : !hasAnyAvailability ? (
                    <p className="rounded-lg border border-line bg-[#fbfaf7] px-3.5 py-3 text-sm text-muted">
                      This technician hasn&apos;t opened any working hours yet.
                      Check back later.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-7 gap-1.5">
                        {days.map((day) => {
                          const selected = day.dateKey === selectedDate;
                          return (
                            <button
                              key={day.dateKey}
                              type="button"
                              disabled={!day.hasAvailability}
                              aria-pressed={selected}
                              onClick={() => pickDate(day.dateKey)}
                              className={`rounded-lg border px-1 py-2 text-center text-xs transition-colors ${
                                selected
                                  ? "border-accent bg-accent text-white"
                                  : day.hasAvailability
                                    ? "border-line bg-surface text-ink hover:border-accent"
                                    : "cursor-not-allowed border-line bg-[#f4f2ee] text-muted/60"
                              }`}
                            >
                              <span className="block">{day.weekdayShort}</span>
                              <span className="mt-0.5 block text-sm font-semibold">
                                {day.dayNumber}
                              </span>
                              <span className="block">{day.monthShort}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-xs text-muted">
                        Days without working hours are disabled.
                      </p>
                    </>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink">
                    <Clock className="h-4 w-4 text-muted" aria-hidden="true" />
                    Start time
                  </div>

                  {!now ? (
                    <Skeleton className="h-10 w-full" />
                  ) : !selectedDate || slots.length === 0 ? (
                    <p className="text-sm text-muted">
                      No open times on this day. Try another date.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {slots.map((slot) => {
                          const selected = selectedScheduledAt === slot.value;
                          return (
                            <button
                              key={slot.value}
                              type="button"
                              disabled={slot.disabled}
                              aria-pressed={selected}
                              onClick={() =>
                                setValue("scheduledAt", slot.value, {
                                  shouldValidate: true,
                                })
                              }
                              className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                                selected
                                  ? "border-accent bg-accent text-white"
                                  : slot.disabled
                                    ? "cursor-not-allowed border-line bg-[#f4f2ee] text-muted/60 line-through"
                                    : "border-line bg-surface text-ink hover:border-accent"
                              }`}
                            >
                              {slot.label}
                            </button>
                          );
                        })}
                      </div>
                      {!hasAvailableSlot ? (
                        <p className="mt-2 text-xs text-muted">
                          All times on this day have already passed. Pick another
                          date.
                        </p>
                      ) : null}
                    </>
                  )}

                  {errors.scheduledAt?.message ? (
                    <p role="alert" className="mt-1.5 text-xs text-[#9a2b21]">
                      {errors.scheduledAt.message}
                    </p>
                  ) : null}
                </div>

                <Field
                  label="Notes for the technician"
                  htmlFor="booking-notes"
                  hint="Optional"
                  error={errors.notes?.message}
                >
                  <Textarea
                    id="booking-notes"
                    rows={3}
                    invalid={Boolean(errors.notes)}
                    placeholder="e.g. Bring a ladder, gate code, what needs fixing…"
                    {...register("notes")}
                  />
                </Field>
              </div>

              {errors.root?.message ? (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
                >
                  {errors.root.message}
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  You won&apos;t be charged yet. Pay after acceptance.
                </p>
                <Button type="submit" loading={mutation.isPending} className="sm:min-w-44">
                  Send booking request
                </Button>
              </div>
            </form>
          )}
        </>
      ) : null}
    </section>
  );
}
