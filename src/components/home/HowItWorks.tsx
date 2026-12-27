import { CalendarCheck, Search, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Find the right person",
    description:
      "Search by service or category, compare ratings and read what other customers said after their jobs.",
    Icon: Search,
  },
  {
    number: "02",
    title: "Pick a time that works",
    description:
      "Choose one of the technician's open hours. They accept or decline the request, and you are not charged until they accept.",
    Icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Pay once it's settled",
    description:
      "Pay securely through Stripe after acceptance, then track the job from in-progress to completed and leave a review.",
    Icon: ShieldCheck,
  },
];

// Three plain steps explaining the flow to new visitors.
export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-line bg-[#f7f5f0]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-ink sm:text-4xl">
          How FixItNow works
        </h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
          No phone calls and no guesswork. Everything from request to payment
          happens in one place.
        </p>

        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ number, title, description, Icon }) => (
            <li key={number} className="border-t border-[#d9d4c9] pt-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl text-accent">{number}</span>
                <Icon className="h-5 w-5 text-muted" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
