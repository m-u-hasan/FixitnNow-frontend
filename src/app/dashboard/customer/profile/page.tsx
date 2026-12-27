"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { updateMyProfile } from "@/lib/api/users";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { roleMeta } from "@/lib/status";
import { profileNameSchema, type ProfileNameValues } from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";

// Customer profile page: account summary and a simple name update form.
// The backend has no email/password update or avatar upload endpoints.
export default function CustomerProfilePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ProfileNameValues>({
    resolver: zodResolver(profileNameSchema),
    defaultValues: { name: user?.name ?? "" },
  });

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      updateUser({ name: updated.name });
      reset({ name: updated.name });
      toast.success("Your name has been updated.");
      router.refresh();
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't update your name. Please try again.",
      );
      setError("root", { message });
      toast.error(message);
    },
  });

  function onSubmit(values: ProfileNameValues) {
    mutation.mutate({ name: values.name });
  }

  if (!user) return null;

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Your account details and display name."
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{user.name}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
              <Badge className={`mt-2 ${roleMeta[user.role].className}`}>
                {roleMeta[user.role].label}
              </Badge>
            </div>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Member since</dt>
              <dd className="text-ink">{formatDate(user.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Account status</dt>
              <dd className="text-ink">
                {user.activeStatus === "ACTIVE" ? "Active" : "Blocked"}
              </dd>
            </div>
          </dl>

          <p className="mt-4 rounded-lg border border-line bg-[#fbfaf7] px-3 py-2.5 text-xs leading-relaxed text-muted">
            Profile photo uploads are not supported by the current API, so your
            initials are shown instead.
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-2xl text-ink">Display name</h2>
          <p className="mt-1 text-sm text-muted">
            This is the name technicians and admins see on bookings.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
            <Field label="Full name" htmlFor="profile-name" error={errors.name?.message}>
              <Input
                id="profile-name"
                autoComplete="name"
                invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </Field>

            <Field label="Email" htmlFor="profile-email" hint="Can't be changed">
              <Input id="profile-email" value={user.email} disabled readOnly />
            </Field>

            {errors.root?.message ? (
              <div
                role="alert"
                className="rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
              >
                {errors.root.message}
              </div>
            ) : null}

            <Button type="submit" loading={mutation.isPending}>
              Save name
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
