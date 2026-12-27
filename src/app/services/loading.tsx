import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ServicesLoading() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="mt-3 h-4 w-full max-w-lg" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
            <Skeleton className="h-96 w-full rounded-[10px]" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-64 w-full rounded-[10px]" />
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
