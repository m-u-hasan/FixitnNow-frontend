import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

// Small footer with a plain description and a few useful links.
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Book trusted local technicians for repairs, installations and
            upkeep around the house.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Explore
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink">
            <li>
              <Link href="/services" className="hover:text-accent">
                Browse services
              </Link>
            </li>
            <li>
              <Link href="/services?tab=technicians" className="hover:text-accent">
                Find technicians
              </Link>
            </li>
            <li>
              <Link href="/auth/register" className="hover:text-accent">
                Join as a technician
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Account
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink">
            <li>
              <Link href="/auth/login" className="hover:text-accent">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/auth/register" className="hover:text-accent">
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>FixItNow — home repairs, handled.</p>
          <p>Made for households across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
