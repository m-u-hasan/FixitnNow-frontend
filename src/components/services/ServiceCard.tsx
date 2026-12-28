import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryBadge } from "@/components/ui/CategoryBadge";
import { formatBDT } from "@/lib/format";
import { getCategoryVisual } from "@/lib/category-visuals";
import type { ServiceListItem } from "@/types";

// Public card for a service. Links to the technician profile where the
// customer picks a time and books.
export function ServiceCard({
  service,
  priority = false,
}: {
  service: ServiceListItem;
  priority?: boolean;
}) {
  const visual = getCategoryVisual(service.category?.name, service.id);
  const Icon = visual.icon;
  const technicianName = service.technician?.user?.name ?? "Local technician";
  const location = service.location || service.technician?.location || "Location not set";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfc9bc] hover:shadow-[0_16px_30px_-24px_rgba(28,27,25,0.4)]">
      <Link
        href={`/technicians/${service.technicianId}`}
        className="relative block h-40 overflow-hidden border-b border-line bg-[#f2efe8]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={visual.image}
          alt=""
          fill
          loading={priority ? "eager" : "lazy"}
          sizes="(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div
          className="absolute inset-0"
          style={{ backgroundImage: visual.overlay }}
        />
        <span
          className="absolute left-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ring-1 ring-white/30"
          style={{ backgroundColor: visual.accent, color: "#fff" }}
        >
          <Icon className="h-4 w-4" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          {service.category?.name ? (
            <CategoryBadge name={service.category.name} />
          ) : (
            <span />
          )}
          <span className="text-sm font-medium text-ink">
            From {formatBDT(service.price)}
          </span>
        </div>

        <h3 className="font-display text-[22px] leading-snug text-ink">
          <Link
            href={`/technicians/${service.technicianId}`}
            className="hover:text-accent"
          >
            {service.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {service.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0 text-xs text-muted">
            <p className="truncate font-medium text-ink">{technicianName}</p>
            <p className="mt-0.5 flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </p>
          </div>
          <Link
            href={`/technicians/${service.technicianId}`}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            View
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
