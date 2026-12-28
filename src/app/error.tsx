"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/Button";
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
          <Button onClick={reset}>Try again</Button>
          <Link
            href="/"
            className={buttonClasses({ variant: "secondary", size: "md" })}
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
