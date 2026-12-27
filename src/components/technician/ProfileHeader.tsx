import { MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/ui/StarRating";
import type { TechnicianDetail } from "@/types";

// Public header for a technician profile: identity, rating, location and
// skills. The backend has no photo field, so initials are used.
export function ProfileHeader({ technician }: { technician: TechnicianDetail }) {
  const name = technician.user?.name ?? "Technician";
  const reviewCount = technician.reviews?.length ?? 0;

  return (
    <header className="rounded-[12px] border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Avatar name={name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-4xl leading-tight text-ink">
              {name}
            </h1>
            {reviewCount === 0 ? <Badge>New technician</Badge> : null}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {technician.location || "Location not set"}
            </span>
            <span>
              {technician.experienceYears > 0
                ? `${technician.experienceYears} ${technician.experienceYears === 1 ? "year" : "years"} of experience`
                : "Starting out on FixItNow"}
            </span>
          </div>

          {reviewCount > 0 ? (
            <div className="mt-3 flex items-center gap-2 text-sm">
              <StarRating value={technician.averageRating} size="md" />
              <span className="font-medium text-ink">
                {technician.averageRating.toFixed(1)}
              </span>
              <span className="text-muted">
                ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
              </span>
            </div>
          ) : null}

          {technician.bio ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/85">
              {technician.bio}
            </p>
          ) : (
            <p className="mt-4 text-sm italic text-muted">
              This technician hasn&apos;t written a bio yet.
            </p>
          )}

          {technician.skills.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {technician.skills.map((skill) => (
                <Badge key={skill}>{skill}</Badge>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
