import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

// Custom 404 page shown for unknown routes and invalid technician ids.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg text-center">
          <p className="font-display text-6xl text-accent">404</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The link may be old or the technician may have removed their
            profile. Try browsing our services instead.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Link
              href="/services"
              className="inline-flex h-10 items-center rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Browse services
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#d6d0c4]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
