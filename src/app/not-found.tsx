import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { buttonClasses } from "@/components/ui/Button";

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
              className={buttonClasses({ size: "md" })}
            >
              Browse services
            </Link>
            <Link
              href="/"
              className={buttonClasses({ variant: "secondary", size: "md" })}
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
