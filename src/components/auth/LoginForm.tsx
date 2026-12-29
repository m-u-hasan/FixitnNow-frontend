"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { AuthAside } from "@/components/auth/AuthAside";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { login, getMe } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { loginSchema, type LoginValues } from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";
import type { AuthUser, Role } from "@/types";
import { useMutation } from "@tanstack/react-query";

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

// Only allow internal paths as the post-login destination.
function getSafeNext(value: string | null) {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

// Login screen. The backend returns only tokens from /auth/login, so after
// saving them we call /auth/me to load the full user (with technicianProfile)
// before redirecting to the right dashboard.
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  const nextPath = getSafeNext(searchParams.get("next"));
  const expired = searchParams.get("expired") === "1";
  const registered = searchParams.get("registered") === "1";
  const prefilledEmail = searchParams.get("email") ?? "";

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const noticeShown = useRef(false);

  useEffect(() => {
    if (noticeShown.current) return;
    noticeShown.current = true;
    if (expired) toast.error("Your session has ended. Please sign in again.");
    else if (registered) toast.success("Account created. Sign in to continue.");
  }, [expired, registered]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: prefilledEmail, password: "" },
  });

  const mutation = useMutation({
    mutationFn: async (values: LoginValues) => {
      const { accessToken } = await login(values);
      // Use the new token directly for /auth/me (cookies are not set yet).
      const user: AuthUser = await getMe(accessToken);
      return { token: accessToken, user };
    },
    onSuccess: ({ token, user }) => {
      setSession(token, user);
      queryClient.setQueryData(queryKeys.me, user);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}.`);
      router.replace(nextPath ?? ROLE_HOME[user.role]);
    },
    onError: (error) => {
      const message = getErrorMessage(error, "We couldn't sign you in. Please try again.");
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: LoginValues) {
    setFormError(null);
    mutation.mutate(values);
  }

  function fillDemoAdmin() {
    setValue("email", "admin@fixitnow.com", { shouldValidate: true });
    setValue("password", "admin123", { shouldValidate: true });
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl items-stretch gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[14px] border border-line bg-surface p-5 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Welcome back
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Sign in to FixItNow
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Use the email and password you registered with.
        </p>

        {expired ? (
          <div
            role="status"
            className="mt-5 rounded-lg border border-[#f0dfc0] bg-[#fbf1de] px-3.5 py-2.5 text-sm text-[#7a4a08]"
          >
            Your session has ended. Please sign in again.
          </div>
        ) : null}
        {registered ? (
          <div
            role="status"
            className="mt-5 rounded-lg border border-[#c6e4d3] bg-[#e5f3eb] px-3.5 py-2.5 text-sm text-[#1c6b43]"
          >
            Account created. You can sign in now.
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit(onSubmit)}
          method="post"
          noValidate
          className="mt-6 space-y-4"
        >
          <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            error={errors.password?.message}
          >
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                className="pr-10"
                invalid={Boolean(errors.password)}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-accent transition-colors hover:bg-accent-soft hover:text-accent-hover"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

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
            {!mutation.isPending ? (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            ) : null}
            Sign in
          </Button>
        </form>

        <div className="mt-6 rounded-lg border border-line bg-[#fbfaf7] px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-ink">Demo admin access</p>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="text-xs font-medium text-accent hover:text-accent-hover"
            >
              Fill details
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Email: <span className="font-mono text-ink">admin@fixitnow.com</span>
            {" · "}
            Password: <span className="font-mono text-ink">admin123</span>
          </p>
        </div>

        <p className="mt-6 text-sm text-muted">
          New to FixItNow?{" "}
          <Link
            href={
              nextPath
                ? `/auth/register?next=${encodeURIComponent(nextPath)}`
                : "/auth/register"
            }
            className="font-medium text-accent hover:text-accent-hover"
          >
            Create an account
          </Link>
        </p>
      </div>

      <AuthAside />
    </div>
  );
}
