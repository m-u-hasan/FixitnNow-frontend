import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";

// Call-to-action band for technicians at the end of the landing page.
export function TechnicianCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="overflow-hidden rounded-[14px] border border-[#d4e4df] bg-accent-soft">
        <div className="grid md:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col items-start justify-center p-6 sm:p-8">
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              Good with your hands?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#46534f]">
              Create a technician account, list your services, set your weekly
              hours and receive booking requests from customers near you.
            </p>
            <Link
              href="/auth/register?role=TECHNICIAN"
              className="mt-5 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-5 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Join as a technician
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative min-h-[210px] md:min-h-[260px]">
            <Image
              src="/images/technician-cta.jpg"
              alt="Technician using a power drill on a timber frame"
              fill
              sizes="(min-width: 768px) 520px, 100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent md:bg-gradient-to-r md:from-accent-soft md:via-transparent md:to-transparent"
              aria-hidden="true"
            />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm md:left-4">
              <Wrench className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Set your own hours
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
