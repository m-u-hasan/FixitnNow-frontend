"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { DialogContent } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { createAdminCategory, getAdminCategories } from "@/lib/api/admin";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { categorySchema, type CategoryFormValues } from "@/lib/validations";

// Create-category form rendered inside the dialog.
function CategoryForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "" },
  });

  const mutation = useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories });
      toast.success("Category created.");
      onClose();
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't create the category. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: CategoryFormValues) {
    setFormError(null);
    mutation.mutate({
      name: values.name,
      description: values.description?.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Name" htmlFor="category-name" error={errors.name?.message}>
        <Input
          id="category-name"
          placeholder="e.g. Painting"
          invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="category-description"
        hint="Optional"
        error={errors.description?.message}
      >
        <Textarea
          id="category-description"
          rows={3}
          placeholder="Short line shown under the category on the home page."
          invalid={Boolean(errors.description)}
          {...register("description")}
        />
      </Field>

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
          Create category
        </Button>
      </div>
    </form>
  );
}

// Admin categories screen. The backend only supports listing and creating
// categories (no update or delete endpoints yet).
export default function AdminCategoriesPage() {
  const [formOpen, setFormOpen] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: queryKeys.adminCategories,
    queryFn: getAdminCategories,
  });

  const categories = categoriesQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Categories group services on the browse page and power the category filter. Add new ones here; technicians can pick them when creating services."
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New category
          </Button>
        }
      />

      <div className="mt-5">
        {categoriesQuery.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {categoriesQuery.isError ? (
          <ErrorState
            title="We couldn't load categories"
            message={getErrorMessage(
              categoriesQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => categoriesQuery.refetch()}
          />
        ) : null}

        {!categoriesQuery.isPending && !categoriesQuery.isError ? (
          categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              description="Create the first category so technicians can publish services and customers can filter them."
              action={
                <Button onClick={() => setFormOpen(true)}>Create a category</Button>
              }
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-[10px] border border-line bg-surface md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-[#fbfaf7] text-xs uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {categories.map((category) => (
                      <tr key={category.id}>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          <CategoryBadge name={category.name} />
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          {category.description || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                          {formatDate(category.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 md:hidden">
                {categories.map((category) => (
                  <Card key={category.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <CategoryBadge name={category.name} />
                      <span className="shrink-0 text-xs text-muted">
                        {formatDate(category.createdAt)}
                      </span>
                    </div>
                    {category.description ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {category.description}
                      </p>
                    ) : null}
                  </Card>
                ))}
              </div>
            </>
          )
        ) : null}
      </div>

      <DialogContent
        open={formOpen}
        onOpenChange={setFormOpen}
        title="New category"
        description="Give it a clear name and a short description for the home page."
      >
        {formOpen ? <CategoryForm onClose={() => setFormOpen(false)} /> : null}
      </DialogContent>
    </div>
  );
}
