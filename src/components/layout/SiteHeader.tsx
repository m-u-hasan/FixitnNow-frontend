import Link from "next/link";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { UserMenu } from "@/components/layout/UserMenu";
import { Logo } from "@/components/ui/Logo";

// Top bar shared by every page: wordmark, primary links, account area,
// and a compact menu on phones.
export function SiteHeader() {
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav
          className="hidden items-center gap-7 text-sm text-muted md:flex"
          aria-label="Primary"
        >
          <Link href="/services" className="transition-colors hover:text-ink">
            Browse services
          </Link>
          <Link
            href="/services?tab=technicians"
            className="transition-colors hover:text-ink"
          >
            Find technicians
          </Link>
          <Link href="/#how-it-works" className="transition-colors hover:text-ink">
            How it works
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <UserMenu />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
