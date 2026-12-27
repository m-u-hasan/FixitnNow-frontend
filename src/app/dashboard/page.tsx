"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Spinner } from "@/components/ui/Spinner";
import { useAuthStore } from "@/store/auth-store";
import type { Role } from "@/types";

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

// /dashboard has no content of its own. The proxy normally redirects here
// before render, and this page covers client-side visits too.
export default function DashboardIndexPage() {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!isHydrated) return;
    if (!token || !user) {
      router.replace("/auth/login?next=/dashboard");
      return;
    }
    router.replace(ROLE_HOME[user.role]);
  }, [isHydrated, router, token, user]);

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="flex flex-col items-center gap-3 text-center">
          <Spinner className="h-6 w-6 text-accent" />
          <p className="text-sm text-muted">Opening your dashboard…</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
