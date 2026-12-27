import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your FixItNow account to manage bookings and services.",
};

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* LoginForm reads search params (next, expired, email), so it needs
            a Suspense boundary while the page shell is prerendered. */}
        <Suspense
          fallback={
            <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.9fr]">
              <div className="rounded-[14px] border border-line bg-surface p-8">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-3 h-10 w-72 max-w-full" />
                <Skeleton className="mt-6 h-10 w-full" />
                <Skeleton className="mt-4 h-10 w-full" />
                <Skeleton className="mt-6 h-11 w-full" />
              </div>
              <Skeleton className="hidden h-[480px] w-full rounded-[14px] lg:block" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
