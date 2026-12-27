import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceCard } from "@/components/services/ServiceCard";
import type { ServiceListItem } from "@/types";

// Latest services shown on the landing page.
export function FeaturedServices({ services }: { services: ServiceListItem[] }) {
  if (services.length === 0) return null;

  return (
    <section className="border-t border-line bg-[#f7f5f0]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">
              Recently added services
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Fresh listings from technicians on the platform.
            </p>
          </div>
          <Link
            href="/services"
            className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover sm:inline-flex"
          >
            Browse all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
