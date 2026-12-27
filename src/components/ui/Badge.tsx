import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Pill-shaped label used for statuses, roles and categories.
export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-line bg-[#f4f2ee] px-2 py-0.5 text-xs font-medium text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
