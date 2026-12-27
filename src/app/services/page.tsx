import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ResultsSkeleton } from "@/components/services/ResultsSkeleton";
import { ServicesBrowser } from "@/components/services/ServicesBrowser";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Browse services & technicians",
  description:
    "Search FixItNow services and technicians by category, location, price and rating.",
};

// Server shell for the browse page. ServicesBrowser reads useSearchParams,
// so it sits inside a Suspense boundary (required by Cache Components
// when the shell is prerendered).
export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
              <Skeleton className="h-12 w-64" />
              <Skeleton className="mt-3 h-4 w-full max-w-lg" />
              <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
                <Skeleton className="h-96 w-full rounded-[10px]" />
                <ResultsSkeleton />
              </div>
            </div>
          }
        >
          <ServicesBrowser />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
