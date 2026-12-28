import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getCategoryVisual, HERO_IMAGE } from "@/lib/category-visuals";
import type { Category } from "@/types";

// Landing hero: main message, working search form and popular categories.
// The counts come from the real API responses, not hard-coded numbers.
export function Hero({
  categories,
  servicesTotal,
  techniciansTotal,
}: {
  categories: Category[];
  servicesTotal: number;
  techniciansTotal: number;
}) {
  const popularCategories = categories.slice(0, 5);
  const heroIcons = [
    getCategoryVisual("Electrical"),
    getCategoryVisual("Plumbing"),
    getCategoryVisual("Carpentry"),
  ];

  return (
    <section className="border-b border-line">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div>
          <p className="text-sm font-medium text-accent">
            Your trusted home service platform
          </p>
          <h1 className="mt-3 max-w-xl font-display text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Home repairs,{" "}
            <span className="relative inline-block">
              handled.
              <svg
                viewBox="0 0 180 12"
                fill="none"
                aria-hidden="true"
                className="absolute -bottom-2 left-0 h-3 w-full text-accent"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 8c32-5 70-6 108-4 22 1 44 3 66 1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
            Find a local technician for plumbing, wiring, tiles and the odd
            jobs that pile up at home. Pick a time that suits you and pay
            securely once the job is accepted.
          </p>

          <form
            action="/services"
            method="get"
            role="search"
            className="mt-7 flex max-w-xl flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search for a service
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="hero-search"
                name="search"
                type="search"
                placeholder="Try “fan repair” or “pipe leak”"
                className="h-12 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg">
              Search services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          {popularCategories.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Popular:</span>
              {popularCategories.map((category) => {
                const visual = getCategoryVisual(category.name);
                const Icon = visual.icon;

                return (
                  <Link
                    key={category.id}
                    href={`/services?categoryId=${category.id}`}
                    className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-all duration-150 hover:-translate-y-px hover:shadow-sm"
                    style={{
                      backgroundColor: visual.bg,
                      borderColor: visual.border,
                      color: visual.ink,
                    }}
                  >
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{ color: visual.accent }}
                      aria-hidden="true"
                    />
                    {category.name}
                  </Link>
                );
              })}
            </div>
          ) : null}

          <p className="mt-7 text-sm text-muted">
            {servicesTotal} {servicesTotal === 1 ? "service" : "services"} ·{" "}
            {techniciansTotal} {techniciansTotal === 1 ? "technician" : "technicians"}{" "}
            on FixItNow
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-sm lg:mx-0 lg:justify-self-end">
          <div className="rounded-[16px] border border-line bg-surface p-2 shadow-[0_24px_50px_-36px_rgba(28,27,25,0.5)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#f2efe8]">
              <Image
                src={HERO_IMAGE.image}
                alt={HERO_IMAGE.alt}
                fill
                priority
                sizes="(min-width: 1024px) 384px, (min-width: 640px) 384px, 90vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div
                className="absolute left-3 top-3 flex items-center gap-1.5"
                aria-hidden="true"
              >
                {heroIcons.map((visual) => {
                  const Icon = visual.icon;
                  return (
                    <span
                      key={visual.key}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ring-1 ring-white/35"
                      style={{ backgroundColor: visual.accent, color: "#fff" }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 border-t border-line px-2 pb-2 pt-4">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                1
              </span>
              <p className="text-sm leading-relaxed text-muted">
                Describe the job, pick a time and wait for the technician to
                accept. You only pay after that.
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute -bottom-3 -left-3 -z-10 h-28 w-28 rounded-bl-[16px] border-b-2 border-l-2 border-accent-line"
          />
        </div>
      </div>
    </section>
  );
}
