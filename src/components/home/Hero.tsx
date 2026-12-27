import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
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
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-5 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Search services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {popularCategories.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Popular:</span>
              {popularCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/services?categoryId=${category.id}`}
                  className="rounded-md border border-line bg-surface px-2.5 py-1 text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          ) : null}

          <p className="mt-7 text-sm text-muted">
            {servicesTotal} {servicesTotal === 1 ? "service" : "services"} ·{" "}
            {techniciansTotal} {techniciansTotal === 1 ? "technician" : "technicians"}{" "}
            on FixItNow
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-sm lg:mx-0 lg:justify-self-end">
          <div className="rounded-[14px] border border-line bg-surface p-5">
            <Image
              src="/illustrations/general.svg"
              alt="A house with repair tools"
              width={320}
              height={240}
              priority
              className="h-auto w-full rounded-lg"
            />
            <div className="mt-4 flex items-start gap-3 border-t border-line pt-4">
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
            className="absolute -bottom-3 -left-3 -z-10 h-28 w-28 rounded-bl-[14px] border-b-2 border-l-2 border-[#d4e4df]"
          />
        </div>
      </div>
    </section>
  );
}
