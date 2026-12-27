import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import { formatBDT } from "@/lib/format";
import type { TechnicianListItem } from "@/types";

// Card for a technician in listings. Shows rating or "New" when they
// have no reviews yet, plus the cheapest active service price.
export function TechnicianCard({ technician }: { technician: TechnicianListItem }) {
  const name = technician.user?.name ?? "Technician";
  const activeServices = (technician.services ?? []).filter(
    (service) => service.isActive,
  );
  const startingPrice =
    activeServices.length > 0
      ? Math.min(...activeServices.map((service) => service.price))
      : null;
  const reviewCount = technician.reviews?.length ?? 0;
  const skills = (technician.skills ?? []).slice(0, 3);
  const categories = Array.from(
    new Set((technician.services ?? []).map((service) => service.category?.name).filter(Boolean)),
  ).slice(0, 2);

  return (
    <article className="flex h-full flex-col rounded-[10px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-[#cfc9bc]">
      <div className="flex items-start gap-3">
        <Avatar name={name} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-ink">
            <Link href={`/technicians/${technician.id}`} className="hover:text-accent">
              {name}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            <span className="truncate">{technician.location || "Location not set"}</span>
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-muted">
        {reviewCount > 0 ? (
          <>
            <StarRating value={technician.averageRating} size="sm" />
            <span>{technician.averageRating.toFixed(1)}</span>
            <span>· {reviewCount} {reviewCount === 1 ? "review" : "reviews"}</span>
          </>
        ) : (
          <Badge>New</Badge>
        )}
      </div>

      {technician.bio ? (
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {technician.bio}
        </p>
      ) : null}

      {categories.length > 0 || skills.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.map((category) => (
            <Badge key={category}>{category}</Badge>
          ))}
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-line px-2 py-0.5 text-xs text-muted"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <div>
          <p className="text-xs text-muted">
            {technician.experienceYears > 0
              ? `${technician.experienceYears} ${technician.experienceYears === 1 ? "year" : "years"} experience`
              : "New on FixItNow"}
          </p>
          {startingPrice !== null ? (
            <p className="text-sm font-medium text-ink">
              From {formatBDT(startingPrice)}
            </p>
          ) : null}
        </div>
        <Link
          href={`/technicians/${technician.id}`}
          className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Profile
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
