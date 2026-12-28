import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategoryVisual } from "@/lib/category-visuals";
import type { Category } from "@/types";

// Category shortcuts. Each one links to the services page already filtered
// by that category id.
export function CategoryStrip({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-ink sm:text-4xl">
            What needs fixing?
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Pick a category to see services and technicians near you.
          </p>
        </div>
        <Link
          href="/services"
          className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover sm:inline-flex"
        >
          All services
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.slice(0, 8).map((category) => {
          const visual = getCategoryVisual(category.name);
          const Icon = visual.icon;

          return (
            <Link
              key={category.id}
              href={`/services?categoryId=${category.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfc9bc] hover:shadow-[0_16px_30px_-24px_rgba(28,27,25,0.45)]"
            >
              <div className="relative h-32 overflow-hidden sm:h-36">
                <Image
                  src={visual.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{ backgroundImage: visual.overlay }}
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent"
                  aria-hidden="true"
                />
                <span
                  className="absolute left-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ring-1 ring-white/30"
                  style={{ backgroundColor: visual.accent, color: "#fff" }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="absolute bottom-2.5 left-3 right-3 line-clamp-2 font-display text-[21px] leading-tight text-white drop-shadow-sm">
                  {category.name}
                </span>
              </div>
              <div className="flex flex-1 items-center justify-between gap-2 px-3.5 py-3">
                <p className="truncate text-xs text-muted">
                  {category.description || "Explore services"}
                </p>
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{ backgroundColor: visual.bg, color: visual.accent }}
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
