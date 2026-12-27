"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { roleMeta } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";
import type { Role } from "@/types";

const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

// Desktop account area: login links when logged out, a small menu when
// logged in. The menu closes on outside click and Escape.
export function UserMenu() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const logout = useAuthStore((state) => state.logout);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!isHydrated) {
    return (
      <div className="flex items-center gap-2" aria-label="Loading account">
        <Spinner className="text-muted" />
      </div>
    );
  }

  if (!token || !user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link
          href="/auth/login"
          className="rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent-soft"
        >
          Sign in
        </Link>
        <Link
          href="/auth/register"
          className="inline-flex h-9 items-center rounded-lg border border-accent bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
        >
          Create account
        </Link>
      </div>
    );
  }

  function handleLogout() {
    setOpen(false);
    logout();
    queryClient.clear();
    toast.success("You're signed out.");
    router.push("/");
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-lg border border-transparent px-1.5 py-1.5 text-sm transition-colors hover:border-line hover:bg-surface"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden max-w-28 truncate font-medium text-ink sm:inline">
          {user.name}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-[10px] border border-line bg-surface p-1.5 shadow-[0_14px_36px_-18px_rgba(28,27,25,0.35)]"
        >
          <div className="border-b border-line px-2.5 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <Badge className={`mt-2 ${roleMeta[user.role].className}`}>
              {roleMeta[user.role].label}
            </Badge>
          </div>
          <div className="py-1.5">
            <Link
              href={ROLE_HOME[user.role]}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-ink transition-colors hover:bg-accent-soft"
            >
              <LayoutDashboard className="h-4 w-4 text-muted" aria-hidden="true" />
              Dashboard
            </Link>
          </div>
          <div className="border-t border-line pt-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start text-[#9a2b21] hover:bg-[#fbeae8]"
              role="menuitem"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
