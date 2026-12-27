import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatBDT } from "@/lib/format";
import { getCategoryIllustration } from "@/lib/category-visuals";
import type { ServiceListItem } from "@/types";

// Public card for a service. Links to the technician profile where the
// customer picks a time and books.
export function ServiceCard({ service }: { service: ServiceListItem }) {
  const illustration = getCategoryIllustration(service.category?.name);
  const technicianName = service.technician?.user?.name ?? "Local technician";
  const location = service.location || service.technician?.location || "Location not set";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-line bg-surface transition-colors duration-150 hover:border-[#cfc9bc]">
      <Link
        href={`/technicians/${service.technicianId}`}
        className="block border-b border-line bg-[#f7f9f8]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={illustration.src}
          alt=""
          width={320}
          height={180}
          className="h-36 w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          {service.category?.name ? (
            <Badge>{service.category.name}</Badge>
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
            className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            View
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
