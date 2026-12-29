"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { getMe } from "@/lib/api/auth";
import {
  SESSION_EXPIRED_EVENT,
  setAuthCookies,
} from "@/lib/auth-storage";
import { ApiError } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/store/auth-store";

// Creates a QueryClient once per browser tab with sensible defaults.
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        // Do not retry errors that the server already explained (4xx).
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.statusCode >= 400 && error.statusCode < 500) {
            return false;
          }
          return failureCount < 1;
        },
      },
      mutations: { retry: 0 },
    },
  });
}

// Watches for an expired session and keeps the saved user fresh.
function SessionWatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const expiredHandled = useRef(false);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const token = useAuthStore((state) => state.token);

  // Read the saved session from localStorage after mount.
  useEffect(() => {
    let cancelled = false;
    Promise.resolve(useAuthStore.persist.rehydrate()).finally(() => {
      if (cancelled) return;
      const state = useAuthStore.getState();
      state.setHydrated(true);
      // Re-sync middleware cookies in case they were cleared separately.
      if (state.token && state.user) {
        setAuthCookies(state.token, state.user.role);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh the full user (including technicianProfile) from /auth/me.
  useEffect(() => {
    if (!isHydrated || !token) return;

    let cancelled = false;
    queryClient
      .fetchQuery({
        queryKey: queryKeys.me,
        queryFn: () => getMe(),
        staleTime: 60_000,
      })
      .then((user) => {
        if (cancelled) return;
        useAuthStore.getState().updateUser(user);
      })
      .catch(() => {
        // A 401 is handled by the session-expired listener below.
        // Network errors keep the cached user so the UI still works.
      });

    return () => {
      cancelled = true;
    };
  }, [isHydrated, token, queryClient]);

  // When the API client clears an expired session, redirect once.
  useEffect(() => {
    function handleExpired() {
      if (expiredHandled.current) return;
      expiredHandled.current = true;

      useAuthStore.getState().logout();
      queryClient.clear();
      toast.error("Your session has ended. Please sign in again.");

      if (!pathname.startsWith("/auth/")) {
        router.replace("/auth/login?expired=1");
      } else {
        // On the login page already, just reset the guard so it can fire again.
        window.setTimeout(() => {
          expiredHandled.current = false;
        }, 1000);
      }
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [pathname, queryClient, router]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {/* SessionWatcher reads usePathname to know where to redirect after
          an expired session. The boundary keeps shared layouts prerenderable
          for routes with dynamic params (like /bookings/[id]/pay). */}
      <Suspense fallback={null}>
        <SessionWatcher />
      </Suspense>
      {children}
      <Toaster
        position="top-right"
        duration={2500}
        toastOptions={{
          style: {
            background: "#ffffff",
            color: "#1c1b19",
            border: "1px solid #e7e3da",
            borderRadius: "8px",
            fontSize: "14px",
          },
        }}
      />
    </QueryClientProvider>
  );
}
