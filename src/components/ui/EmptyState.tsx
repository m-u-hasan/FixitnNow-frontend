import type { ReactNode } from "react";

// Friendly placeholder shown when a list or table has no rows yet.
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[#dedad1] bg-surface px-6 py-12 text-center">
      <svg
        width="72"
        height="44"
        viewBox="0 0 72 44"
        fill="none"
        aria-hidden="true"
        className="mb-4 text-[#c9c3b8]"
      >
        <path
          d="M8 34c8-2 14-9 20-18 4 6 8 9 13 9 6 0 9-5 14-12 2 12 6 18 11 21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M5 39h62" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 5" />
      </svg>
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
