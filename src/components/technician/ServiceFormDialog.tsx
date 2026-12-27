"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { DialogContent } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  createTechnicianService,
  updateTechnicianService,
} from "@/lib/api/technician";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { serviceSchema, type ServiceFormValues } from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";
import type { Category, ServiceWithCategory } from "@/types";

function ServiceForm({
  service,
  categories,
  onClose,
}: {
  service: ServiceWithCategory | null;
  categories: Category[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const profileId = useAuthStore(
    (state) => state.user?.technicianProfile?.id ?? null,
  );
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: service?.title ?? "",
      description: service?.description ?? "",
      price: service?.price,
      categoryId: service?.categoryId ?? categories[0]?.id ?? "",
      location: service?.location ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ServiceFormValues) => {
      const payload = {
        title: values.title,
        description: values.description,
        price: values.price,
        categoryId: values.categoryId,
        location: values.location?.trim() || undefined,
      };
      return service
        ? updateTechnicianService(service.id, payload)
        : createTechnicianService(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.technicianServices });
      if (profileId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.technician(profileId),
        });
      }
      toast.success(service ? "Service updated." : "Service added.");
      onClose();
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't save this service. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: ServiceFormValues) {
    setFormError(null);
    mutation.mutate(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Title" htmlFor="service-title" error={errors.title?.message}>
        <Input
          id="service-title"
          placeholder="e.g. Ceiling fan installation"
          invalid={Boolean(errors.title)}
          {...register("title")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Category"
          htmlFor="service-category"
          error={errors.categoryId?.message}
        >
          <Select
            id="service-category"
            invalid={Boolean(errors.categoryId)}
            {...register("categoryId")}
          >
            {categories.length === 0 ? (
              <option value="">No categories available</option>
            ) : null}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Price (BDT)"
          htmlFor="service-price"
          error={errors.price?.message}
        >
          <Input
            id="service-price"
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            placeholder="e.g. 800"
            invalid={Boolean(errors.price)}
            {...register("price", { valueAsNumber: true })}
          />
        </Field>
      </div>

      <Field
        label="Location"
        htmlFor="service-location"
        hint="Optional"
        error={errors.location?.message}
      >
        <Input
          id="service-location"
          placeholder="e.g. Dhanmondi, Dhaka"
          invalid={Boolean(errors.location)}
          {...register("location")}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="service-description"
        hint="What's included?"
        error={errors.description?.message}
      >
        <Textarea
          id="service-description"
          rows={4}
          placeholder="Explain what you'll do, what tools or parts are included and anything the customer should prepare."
          invalid={Boolean(errors.description)}
          {...register("description")}
        />
      </Field>

      {categories.length === 0 ? (
        <p className="rounded-lg border border-[#f0dfc0] bg-[#fbf8ef] px-3.5 py-2.5 text-xs leading-relaxed text-[#7a4a08]">
          There are no service categories yet. Please ask an admin to create
          one before adding a service.
        </p>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
        >
          {formError}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          {service ? "Save changes" : "Add service"}
        </Button>
      </div>
    </form>
  );
}

// Add/edit service dialog. The inner form is keyed by service id so switching
// between "new" and "edit" gives it fresh default values.
export function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  categories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: ServiceWithCategory | null;
  categories: Category[];
}) {
  return (
    <DialogContent
      open={open}
      onOpenChange={onOpenChange}
      title={service ? "Edit service" : "Add a service"}
      description={
        service
          ? "Update the details customers see on your profile."
          : "Describe what you offer so customers can book the right job."
      }
      className="max-w-lg"
    >
      {open ? (
        <ServiceForm
          key={service?.id ?? "new"}
          service={service}
          categories={categories}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </DialogContent>
  );
}
