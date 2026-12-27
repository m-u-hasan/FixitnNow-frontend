"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { ServiceFormDialog } from "@/components/technician/ServiceFormDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DialogContent } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCategories } from "@/lib/api/categories";
import {
  deleteTechnicianService,
  getTechnicianServices,
  updateTechnicianService,
} from "@/lib/api/technician";
import { formatBDT } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/store/auth-store";
import type { ServiceWithCategory } from "@/types";

// Technician service management: add, edit, pause/resume and delete.
// The backend refuses to delete a service that already has bookings, and
// the error message is shown right inside the confirm dialog.
export default function TechnicianServicesPage() {
  const queryClient = useQueryClient();
  const profileId = useAuthStore(
    (state) => state.user?.technicianProfile?.id ?? null,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceWithCategory | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ServiceWithCategory | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const servicesQuery = useQuery({
    queryKey: queryKeys.technicianServices,
    queryFn: getTechnicianServices,
  });

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });

  function refreshServiceData() {
    queryClient.invalidateQueries({ queryKey: queryKeys.technicianServices });
    if (profileId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.technician(profileId) });
    }
  }

  const toggleMutation = useMutation({
    mutationFn: (service: ServiceWithCategory) =>
      updateTechnicianService(service.id, { isActive: !service.isActive }),
    onSuccess: (_data, service) => {
      refreshServiceData();
      toast.success(
        service.isActive
          ? "Service paused. Customers can't book it right now."
          : "Service is live again.",
      );
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, "We couldn't update this service. Please try again."),
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (serviceId: string) => deleteTechnicianService(serviceId),
    onSuccess: () => {
      refreshServiceData();
      toast.success("Service deleted.");
      setDeleteError(null);
      setDeleteTarget(null);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't delete this service. Please try again.",
      );
      setDeleteError(message);
      toast.error(message);
    },
  });

  function openCreate() {
    setEditingService(null);
    setFormOpen(true);
  }

  function openEdit(service: ServiceWithCategory) {
    setEditingService(service);
    setFormOpen(true);
  }

  const services = servicesQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title="My services"
        description="List the jobs you take on, with your prices. Pause a service to hide it from customers without deleting it."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add service
          </Button>
        }
      />

      <div className="mt-5">
        {servicesQuery.isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-36 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {servicesQuery.isError ? (
          <ErrorState
            title="We couldn't load your services"
            message={getErrorMessage(
              servicesQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => servicesQuery.refetch()}
          />
        ) : null}

        {!servicesQuery.isPending && !servicesQuery.isError ? (
          services.length === 0 ? (
            <EmptyState
              title="You haven't listed any services yet"
              description="Add your first service with a clear title, price and description so customers know what you can fix."
              action={<Button onClick={openCreate}>Add your first service</Button>}
            />
          ) : (
            <ul className="space-y-3">
              {services.map((service) => {
                const toggling =
                  toggleMutation.isPending &&
                  toggleMutation.variables?.id === service.id;
                return (
                  <li key={service.id}>
                    <Card className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-xl leading-snug text-ink">
                              {service.title}
                            </h2>
                            {service.category?.name ? (
                              <Badge>{service.category.name}</Badge>
                            ) : null}
                            <Badge
                              className={
                                service.isActive
                                  ? "border-[#c6e4d3] bg-[#e5f3eb] text-[#1c6b43]"
                                  : "border-[#e2ded5] bg-[#f1efea] text-[#55524c]"
                              }
                            >
                              {service.isActive ? "Live" : "Paused"}
                            </Badge>
                          </div>
                          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                            {service.description}
                          </p>
                          <p className="mt-2 text-xs text-muted">
                            {service.location || "Location not set"}
                            {!service.isActive
                              ? " · Hidden from public listings"
                              : ""}
                          </p>
                        </div>

                        <span className="text-base font-medium text-ink">
                          {formatBDT(service.price)}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEdit(service)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={toggling}
                          onClick={() => toggleMutation.mutate(service)}
                        >
                          <Power className="h-3.5 w-3.5" aria-hidden="true" />
                          {service.isActive ? "Pause" : "Activate"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-[#9a2b21] hover:border-[#e2c4c0] hover:bg-[#fbeae8]"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(service);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </Button>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )
        ) : null}
      </div>

      <ServiceFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingService(null);
        }}
        service={editingService}
        categories={categoriesQuery.data ?? []}
      />

      <DialogContent
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete this service?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” will be removed permanently. Services that already have bookings can't be deleted — pause them instead.`
            : undefined
        }
      >
        {deleteError ? (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
          >
            {deleteError}
          </div>
        ) : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => {
              setDeleteTarget(null);
              setDeleteError(null);
            }}
            disabled={deleteMutation.isPending}
          >
            Keep service
          </Button>
          <Button
            variant="danger"
            loading={deleteMutation.isPending}
            onClick={() => {
              if (deleteTarget) {
                setDeleteError(null);
                deleteMutation.mutate(deleteTarget.id);
              }
            }}
          >
            Yes, delete it
          </Button>
        </div>
      </DialogContent>
    </div>
  );
}
