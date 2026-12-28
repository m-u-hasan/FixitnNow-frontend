"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type Tab = {
  href: string;
  label: string;
  // Overview tab should only highlight on the exact path.
  exact?: boolean;
};

// Horizontal tab bar used inside each role's dashboard. Active state comes
// from the current pathname so it stays in sync after navigation.
export function DashboardTabs({ tabs }: { tabs: Tab[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard sections"
      className="flex gap-1 overflow-x-auto border-b border-line pb-px"
    >
      {tabs.map((tab) => {
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || pathname.startsWith(`${tab.href}/`);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "border-accent font-medium text-accent"
                : "border-transparent text-accent/80 hover:border-accent-line hover:bg-accent-soft hover:text-accent",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
