import Image from "next/image";
import { MapPin } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatBDT } from "@/lib/format";
import { getCategoryVisual } from "@/lib/category-visuals";
import type { ServiceWithCategory } from "@/types";

// Active services offered by a technician. Each row links down to the
// booking panel so the customer can pick a time.
export function ServiceList({
  services,
  technicianId,
}: {
  services: ServiceWithCategory[];
  technicianId: string;
}) {
  const activeServices = services.filter((service) => service.isActive);

  return (
    <section aria-labelledby="services-heading">
      <h2 id="services-heading" className="font-display text-2xl text-ink">
        Services
      </h2>

      {activeServices.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No services listed yet"
            description="This technician hasn't published a service. Check back soon."
          />
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {activeServices.map((service) => {
            const visual = getCategoryVisual(service.category?.name, service.id);
            const Icon = visual.icon;

            return (
              <li
                key={service.id}
                className="rounded-[10px] border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="relative hidden h-[76px] w-[96px] shrink-0 overflow-hidden rounded-lg border border-line bg-[#f2efe8] sm:block">
                      <Image
                        src={visual.image}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{ backgroundImage: visual.overlay }}
                        aria-hidden="true"
                      />
                      <span
                        className="absolute left-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md shadow-sm ring-1 ring-white/30"
                        style={{ backgroundColor: visual.accent, color: "#fff" }}
                        aria-hidden="true"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-ink">{service.title}</h3>
                        {service.category?.name ? (
                          <CategoryBadge name={service.category.name} />
                        ) : null}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {service.description}
                      </p>
                      <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {service.location || "Location can be discussed"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-base font-medium text-ink">
                      {formatBDT(service.price)}
                    </span>
                    <a
                      href={`#booking-${technicianId}`}
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      Book this
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
