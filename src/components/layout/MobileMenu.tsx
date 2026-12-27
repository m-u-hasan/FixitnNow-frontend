"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Menu } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { roleMeta } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";

const ROLE_HOME = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
} as const;

// Slide-in navigation for small screens. Built on the same accessible
// Radix Dialog as other dialogs (focus trap + Escape to close).
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const logout = useAuthStore((state) => state.logout);

  function close() {
    setOpen(false);
  }

  function handleLogout() {
    close();
    logout();
    queryClient.clear();
    toast.success("You're signed out.");
    router.push("/");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink md:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          open={open}
          onOpenChange={setOpen}
          title="Menu"
          className="left-0 top-0 h-full max-h-none w-[82%] max-w-xs translate-x-0 translate-y-0 rounded-none rounded-r-xl p-5"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              href="/services"
              onClick={close}
              className="rounded-lg px-3 py-2.5 text-[15px] text-ink transition-colors hover:bg-accent-soft"
            >
              Browse services
            </Link>
            <Link
              href="/services?tab=technicians"
              onClick={close}
              className="rounded-lg px-3 py-2.5 text-[15px] text-ink transition-colors hover:bg-accent-soft"
            >
              Find technicians
            </Link>
            <Link
              href="/#how-it-works"
              onClick={close}
              className="rounded-lg px-3 py-2.5 text-[15px] text-ink transition-colors hover:bg-accent-soft"
            >
              How it works
            </Link>
          </nav>

          <div className="my-5 border-t border-line" />

          {!isHydrated ? null : token && user ? (
            <div>
              <div className="flex items-center gap-3 px-1">
                <Avatar name={user.name} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                  <Badge className={`mt-1 ${roleMeta[user.role].className}`}>
                    {roleMeta[user.role].label}
                  </Badge>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href={ROLE_HOME[user.role]}
                  onClick={close}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white"
                >
                  Go to dashboard
                </Link>
                <Button variant="secondary" onClick={handleLogout}>
                  Sign out
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/auth/login"
                onClick={close}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                onClick={close}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white"
              >
                Create account
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
