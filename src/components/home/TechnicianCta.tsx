import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Call-to-action band for technicians at the end of the landing page.
export function TechnicianCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 rounded-[12px] border border-[#d4e4df] bg-accent-soft p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            Good with your hands?
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#46534f]">
            Create a technician account, list your services, set your weekly
            hours and receive booking requests from customers near you.
          </p>
        </div>
        <Link
          href="/auth/register?role=TECHNICIAN"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-5 text-sm font-medium text-white transition-colors hover:border-accent-hover hover:bg-accent-hover"
        >
          Join as a technician
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
