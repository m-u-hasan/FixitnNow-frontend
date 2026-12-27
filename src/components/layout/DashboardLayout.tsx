"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DashboardTabs } from "@/components/layout/DashboardTabs";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { roleMeta } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";
import type { Role } from "@/types";

type Tab = { href: string; label: string; exact?: boolean };

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

// Shared shell for all three role dashboards: confirms the stored session,
// sends the user to the right place if their role doesn't match, then shows
// the greeting and role-specific tabs.
export function DashboardLayout({
  role,
  eyebrow,
  tabs,
  children,
}: {
  role: Role;
  eyebrow: string;
  tabs: Tab[];
  children: ReactNode;
}) {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!isHydrated) return;

    if (!token || !user) {
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(`/auth/login?next=${encodeURIComponent(next)}`);
      return;
    }

    // If someone edits the role cookie, the store check still catches it.
    if (user.role !== role) {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [isHydrated, role, router, token, user]);

  const allowed = isHydrated && token && user && user.role === role;

  if (!allowed) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-24">
          <div className="flex flex-col items-center gap-3 text-center">
            <Spinner className="h-6 w-6 text-accent" />
            <p className="text-sm text-muted">Checking your account…</p>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                {eyebrow}
              </p>
              <h1 className="mt-1.5 font-display text-4xl leading-tight text-ink sm:text-5xl">
                Hello, {user.name.split(" ")[0]}
              </h1>
            </div>
            <Badge className={`mt-1 ${roleMeta[user.role].className}`}>
              {roleMeta[user.role].label}
            </Badge>
          </div>

          <div className="mt-6">
            {/* DashboardTabs reads the pathname; the boundary keeps the shell
                prerenderable while that client value resolves. */}
            <Suspense fallback={<Skeleton className="h-10 w-full" />}>
              <DashboardTabs tabs={tabs} />
            </Suspense>
          </div>

          <div className="mt-6">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
