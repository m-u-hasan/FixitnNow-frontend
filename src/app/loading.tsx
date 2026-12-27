import { Skeleton } from "@/components/ui/Skeleton";

// Route-level loading skeleton for the landing page while the server
// component fetches its data.
export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Skeleton className="h-6 w-28" />
          <div className="hidden gap-6 md:flex">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <Skeleton className="h-4 w-48" />
          <Skeleton className="mt-4 h-14 w-80 max-w-full" />
          <Skeleton className="mt-3 h-14 w-52" />
          <Skeleton className="mt-6 h-4 w-full max-w-md" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-sm" />
          <div className="mt-7 flex max-w-xl gap-2">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 w-36" />
          </div>
        </div>
        <Skeleton className="h-72 w-full max-w-sm rounded-[14px] lg:justify-self-end" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-[10px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
