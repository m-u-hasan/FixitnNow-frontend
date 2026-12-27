import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Simple bordered surface used for cards and panels. No heavy shadows.
export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-line bg-surface",
        className,
      )}
    >
      {children}
    </div>
  );
}
