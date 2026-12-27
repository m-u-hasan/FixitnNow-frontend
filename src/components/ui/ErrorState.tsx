import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

// Inline error block for failed queries, with an optional Retry button.
export function ErrorState({
  title = "We couldn't load this",
  message,
  onRetry,
  action,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="rounded-[10px] border border-[#f1cbc7] bg-[#fdf6f5] px-5 py-5"
    >
      <h3 className="text-sm font-semibold text-[#7a1b14]">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#6b3a34]">{message}</p>
      {onRetry || action ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {onRetry ? (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
