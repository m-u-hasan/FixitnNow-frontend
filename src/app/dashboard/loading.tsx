import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";

export default function DashboardLoading() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-10 w-56" />
            </div>
            <Skeleton className="h-6 w-20" />
          </div>
          <div className="mt-6 flex items-center gap-2 border-b border-line pb-3">
            <Spinner className="text-muted" />
            <span className="text-sm text-muted">Loading your dashboard…</span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[10px]" />
            ))}
          </div>
          <Skeleton className="mt-6 h-64 w-full rounded-[10px]" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
