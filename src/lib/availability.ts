import { formatClockTime, SHORT_WEEKDAYS } from "@/lib/format";
import type { Availability, AvailabilitySlotInput } from "@/types";

// The backend stores weekly recurring availability blocks as
// { dayOfWeek: 0-6, startTime: "HH:mm", endTime: "HH:mm" }.
// Customers then pick a 1-hour start time inside one of those blocks.

export type SlotOption = {
  // ISO string sent to the backend as `scheduledAt`
  value: string;
  label: string;
  disabled: boolean;
};

export type DayOption = {
  dateKey: string; // YYYY-MM-DD (local date)
  dayOfWeek: number;
  weekdayShort: string;
  dayNumber: number;
  monthShort: string;
  hasAvailability: boolean;
};

export type EditableBlock = {
  startTime: string;
  endTime: string;
};

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseTimeToMinutes(time: string) {
  const match = TIME_PATTERN.exec(time);
  if (!match) return Number.NaN;
  return Number(match[1]) * 60 + Number(match[2]);
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function minutesToHHmm(minutes: number) {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

// Builds the next `count` days starting today (local time). The caller
// should pass `from` after mount so server and browser agree.
export function getNextDays(
  count: number,
  from: Date,
  availabilities: Availability[],
): DayOption[] {
  const availableDays = new Set(availabilities.map((slot) => slot.dayOfWeek));
  const days: DayOption[] = [];

  for (let offset = 0; offset < count; offset += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    const dateKey = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    days.push({
      dateKey,
      dayOfWeek: date.getDay(),
      weekdayShort: SHORT_WEEKDAYS[date.getDay()],
      dayNumber: date.getDate(),
      monthShort: date.toLocaleDateString("en-GB", { month: "short" }),
      hasAvailability: availableDays.has(date.getDay()),
    });
  }

  return days;
}

// Turns weekly blocks into 1-hour chips for one calendar date. Past times
// on today's date are returned disabled instead of hidden so the grid
// stays stable while the page is open.
export function getSlotsForDate(
  dateKey: string,
  availabilities: Availability[],
  now: Date,
): SlotOption[] {
  const parts = dateKey.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return [];
  const [year, month, day] = parts;

  const dayOfWeek = new Date(year, month - 1, day).getDay();
  const blocks = availabilities
    .filter((slot) => slot.dayOfWeek === dayOfWeek)
    .map((slot) => ({
      start: parseTimeToMinutes(slot.startTime),
      end: parseTimeToMinutes(slot.endTime),
    }))
    .filter((block) => !Number.isNaN(block.start) && !Number.isNaN(block.end))
    .sort((a, b) => a.start - b.start);

  const slots: SlotOption[] = [];

  for (const block of blocks) {
    for (let start = block.start; start + 60 <= block.end; start += 60) {
      const slotDate = new Date(year, month - 1, day, 0, start, 0, 0);
      slots.push({
        value: slotDate.toISOString(),
        label: formatClockTime(minutesToHHmm(start)),
        disabled: slotDate.getTime() <= now.getTime(),
      });
    }
  }

  return slots;
}

// Checks one day's editable blocks and returns an error message or null.
export function validateDayBlocks(blocks: EditableBlock[]) {
  for (const block of blocks) {
    if (!block.startTime || !block.endTime) {
      return "Both start and end time are required.";
    }
    const start = parseTimeToMinutes(block.startTime);
    const end = parseTimeToMinutes(block.endTime);
    if (Number.isNaN(start) || Number.isNaN(end)) {
      return "Use a valid time like 09:00.";
    }
    if (end <= start) {
      return "End time must be after the start time.";
    }
  }

  const sorted = [...blocks].sort(
    (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime),
  );
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    if (parseTimeToMinutes(current.startTime) < parseTimeToMinutes(previous.endTime)) {
      return "Time blocks can't overlap.";
    }
  }

  return null;
}

// Flattens the UI state ({ [dayOfWeek]: blocks }) into the payload shape.
export function flattenWeeklyBlocks(
  weekly: Record<number, EditableBlock[]>,
): AvailabilitySlotInput[] {
  const slots: AvailabilitySlotInput[] = [];

  for (const dayKey of Object.keys(weekly)) {
    const dayOfWeek = Number(dayKey);
    for (const block of weekly[dayOfWeek] ?? []) {
      slots.push({
        dayOfWeek,
        startTime: block.startTime,
        endTime: block.endTime,
      });
    }
  }

  return slots.sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime),
  );
}

// Groups the backend availability list back into the editable UI shape.
export function groupAvailabilityByDay(
  availabilities: Availability[],
): Record<number, EditableBlock[]> {
  const weekly: Record<number, EditableBlock[]> = {};
  for (let day = 0; day < 7; day += 1) weekly[day] = [];

  for (const slot of availabilities) {
    if (!weekly[slot.dayOfWeek]) weekly[slot.dayOfWeek] = [];
    weekly[slot.dayOfWeek].push({
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
  }

  for (const day of Object.keys(weekly)) {
    weekly[Number(day)].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  return weekly;
}

// Human summary like "9:00 AM – 5:00 PM" used on the profile page.
export function describeBlocks(blocks: EditableBlock[]) {
  return blocks
    .map((block) => `${formatClockTime(block.startTime)} – ${formatClockTime(block.endTime)}`)
    .join(", ");
}
