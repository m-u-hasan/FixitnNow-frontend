import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategoryIllustration } from "@/lib/category-visuals";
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
          const illustration = getCategoryIllustration(category.name);
          return (
            <Link
              key={category.id}
              href={`/services?categoryId=${category.id}`}
              className="group flex items-center gap-3 rounded-[10px] border border-line bg-surface p-3 transition-colors duration-150 hover:border-accent"
            >
              <Image
                src={illustration.src}
                alt=""
                width={72}
                height={54}
                className="h-12 w-16 shrink-0 rounded-md border border-line bg-[#f7f9f8] object-cover"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink group-hover:text-accent">
                  {category.name}
                </span>
                {category.description ? (
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {category.description}
                  </span>
                ) : null}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
