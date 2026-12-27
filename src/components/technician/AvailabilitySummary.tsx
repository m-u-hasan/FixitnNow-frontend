import { WEEKDAYS } from "@/lib/format";
import { describeBlocks, groupAvailabilityByDay } from "@/lib/availability";
import type { Availability } from "@/types";

// Weekly hours are recurring (dayOfWeek + start/end time). The public API
// does not say which slots are already booked, so this is a summary only.
export function AvailabilitySummary({
  availabilities,
}: {
  availabilities: Availability[];
}) {
  const weekly = groupAvailabilityByDay(availabilities);
  const hasAny = availabilities.length > 0;

  return (
    <section aria-labelledby="hours-heading">
      <h2 id="hours-heading" className="font-display text-2xl text-ink">
        Weekly hours
      </h2>
      <p className="mt-1 text-sm text-muted">
        Customers pick a start time inside these blocks.
      </p>

      {!hasAny ? (
        <p className="mt-4 rounded-[10px] border border-line bg-surface px-4 py-4 text-sm text-muted">
          This technician hasn&apos;t set working hours yet.
        </p>
      ) : (
        <dl className="mt-4 divide-y divide-line rounded-[10px] border border-line bg-surface">
          {WEEKDAYS.map((day, index) => {
            const blocks = weekly[index] ?? [];
            return (
              <div
                key={day}
                className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
              >
                <dt className={blocks.length > 0 ? "text-ink" : "text-muted"}>
                  {day}
                </dt>
                <dd
                  className={
                    blocks.length > 0 ? "text-right text-ink" : "text-right text-muted"
                  }
                >
                  {blocks.length > 0 ? describeBlocks(blocks) : "Not available"}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
