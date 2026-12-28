"use client";

import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/Button";
import "./globals.css";

// Last-resort error screen when the root layout itself fails.
export default function GlobalError({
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
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#fbfaf7] px-4 text-[#1c1b19]">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-semibold">FixItNow hit a snag</h1>
          <p className="mt-3 text-sm text-[#6b6862]">
            The app couldn&apos;t start this page. Please reload or try again in
            a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            className={buttonClasses({ size: "md", className: "mt-6" })}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
