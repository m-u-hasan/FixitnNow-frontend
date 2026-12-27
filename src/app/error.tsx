"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

// Friendly fallback for errors thrown while rendering a page.
// `reset()` re-renders the segment and retries the failed work.
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-md text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <p className="text-sm font-medium text-accent">Something went wrong</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink">
          This page couldn&apos;t be loaded
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          We couldn&apos;t reach the server or something unexpected happened.
          Check your connection and try again.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
