import Link from "next/link";
import { cn } from "@/lib/utils";

// Wordmark with a small hand-drawn wrench mark.
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2 text-ink", className)}
      aria-label="FixItNow home"
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
        className="text-accent"
      >
        <path
          d="M16.8 4.6a5.2 5.2 0 0 0-6.4 6.3L4.8 16.5a2.4 2.4 0 0 0 3.4 3.4l5.6-5.6a5.2 5.2 0 0 0 6.3-6.4l-3 3-2.8-.7-.7-2.8 3.2-2.8Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-[22px] leading-none tracking-tight">
        FixItNow
      </span>
    </Link>
  );
}
