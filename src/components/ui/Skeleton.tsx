import { cn } from "@/lib/utils";

// Simple pulsing block that mimics the shape of content while it loads.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#efece5]", className)}
      aria-hidden="true"
    />
  );
}
