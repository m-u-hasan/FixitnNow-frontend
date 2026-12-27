import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TechnicianCard } from "@/components/services/TechnicianCard";
import type { TechnicianListItem } from "@/types";

// Top-rated technicians (sorted on the server before passing them in).
export function TopTechnicians({
  technicians,
}: {
  technicians: TechnicianListItem[];
}) {
  if (technicians.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-ink sm:text-4xl">
            Rated by neighbours
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Technicians with the strongest reviews from finished jobs.
          </p>
        </div>
        <Link
          href="/services?tab=technicians"
          className="hidden items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover sm:inline-flex"
        >
          All technicians
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {technicians.map((technician) => (
          <TechnicianCard key={technician.id} technician={technician} />
        ))}
      </div>
    </section>
  );
}
