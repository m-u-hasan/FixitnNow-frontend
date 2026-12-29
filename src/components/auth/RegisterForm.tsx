"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserRound, Wrench } from "lucide-react";
import { toast } from "sonner";
import { AuthAside } from "@/components/auth/AuthAside";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { login, getMe, register as registerAccount } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";
import { registerSchema, type RegisterValues } from "@/lib/validations";
import type { AuthUser, Role } from "@/types";

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

function getSafeNext(value: string | null) {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

const ROLE_OPTIONS = [
  {
    value: "CUSTOMER" as const,
    title: "Customer",
    description: "Book home services, track jobs and leave reviews.",
    Icon: UserRound,
  },
  {
    value: "TECHNICIAN" as const,
    title: "Technician",
    description: "List your services, set your hours and accept bookings.",
    Icon: Wrench,
  },
];

// Registration screen with account type selection. The backend creates the
// user (and an empty technician profile for technicians) but does not log
// in automatically, so after registering we sign the new user in and send
// them straight to their dashboard.
export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);
  const nextPath = getSafeNext(searchParams.get("next"));
  const requestedRole =
    searchParams.get("role") === "TECHNICIAN" ? "TECHNICIAN" : "CUSTOMER";

  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: requestedRole,
    },
  });

  const selectedRole = useWatch({ control, name: "role" });

  const mutation = useMutation({
    mutationFn: async (values: RegisterValues) => {
      await registerAccount(values);
      const { accessToken } = await login({
        email: values.email,
        password: values.password,
      });
      const user: AuthUser = await getMe(accessToken);
      return { token: accessToken, user };
    },
    onSuccess: ({ token, user }) => {
      setSession(token, user);
      queryClient.setQueryData(queryKeys.me, user);
      toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
      router.replace(nextPath ?? ROLE_HOME[user.role]);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't create your account. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: RegisterValues) {
    setFormError(null);
    mutation.mutate(values);
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl items-stretch gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[14px] border border-line bg-surface p-5 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Get started
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          It takes a minute. You can choose whether you need help at home or
          want to offer your own services.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          method="post"
          noValidate
          className="mt-6 space-y-4"
        >
          <Field label="Full name" htmlFor="register-name" error={errors.name?.message}>
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="e.g. Rahim Uddin"
              invalid={Boolean(errors.name)}
              {...register("name")}
            />
          </Field>

          <Field label="Email" htmlFor="register-email" error={errors.email?.message}>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Password"
              htmlFor="register-password"
              hint="At least 6 characters"
              error={errors.password?.message}
            >
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="Choose a password"
                invalid={Boolean(errors.password)}
                {...register("password")}
              />
            </Field>

            <Field
              label="Confirm password"
              htmlFor="register-confirm"
              error={errors.confirmPassword?.message}
            >
              <Input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
                invalid={Boolean(errors.confirmPassword)}
                {...register("confirmPassword")}
              />
            </Field>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">
              Account type
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROLE_OPTIONS.map(({ value, title, description, Icon }) => {
                const selected = selectedRole === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      "cursor-pointer rounded-[10px] border p-3.5 transition-colors duration-150 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
                      selected
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-surface hover:border-[#cfc9bc]",
                    )}
                  >
                    <input
                      type="radio"
                      value={value}
                      className="sr-only"
                      {...register("role")}
                    />
                    <span className="flex items-center gap-2">
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          selected ? "text-accent" : "text-muted",
                        )}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium text-ink">{title}</span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-muted">
                      {description}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.role?.message ? (
              <p role="alert" className="mt-1.5 text-xs text-[#9a2b21]">
                {errors.role.message}
              </p>
            ) : null}
          </fieldset>

          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
            >
              {formError}
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            loading={mutation.isPending}
            className="w-full"
          >
            Create account
          </Button>
        </form>

        <p className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link
            href={
              nextPath
                ? `/auth/login?next=${encodeURIComponent(nextPath)}`
                : "/auth/login"
            }
            className="font-medium text-accent hover:text-accent-hover"
          >
            Sign in
          </Link>
        </p>
      </div>

      <AuthAside />
    </div>
  );
}
