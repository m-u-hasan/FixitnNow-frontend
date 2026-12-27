import Image from "next/image";
import { Check } from "lucide-react";

const POINTS = [
  "Real reviews from customers with completed bookings",
  "Clear weekly hours — pick a time that already works",
  "Secure Stripe checkout only after a technician accepts",
];

// Editorial side panel shown next to the login and register forms.
export function AuthAside() {
  return (
    <aside className="hidden flex-col justify-between rounded-[14px] border border-line bg-[#f7f5f0] p-7 lg:flex">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          FixItNow
        </p>
        <h2 className="mt-4 font-display text-4xl leading-tight text-ink">
          Less time chasing plumbers. More time at home.
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          One account covers both sides of the job: book trusted help for your
          home, or offer your own skills as a technician.
        </p>
      </div>

      <Image
        src="/illustrations/general.svg"
        alt=""
        width={360}
        height={270}
        className="my-8 h-auto w-full rounded-[10px] border border-line"
      />

      <ul className="space-y-2.5">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-ink/85">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </aside>
  );
}
