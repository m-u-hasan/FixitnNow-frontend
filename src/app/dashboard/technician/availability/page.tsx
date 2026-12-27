"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  flattenWeeklyBlocks,
  groupAvailabilityByDay,
  parseTimeToMinutes,
  validateDayBlocks,
  type EditableBlock,
} from "@/lib/availability";
import { getTechnician } from "@/lib/api/technicians";
import { updateTechnicianAvailability } from "@/lib/api/technician";
import { WEEKDAYS } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import type { AvailabilitySlotInput } from "@/types";

function minutesToHHmm(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

// Editable weekly schedule. The public API has no availability endpoint for
// technicians, so current blocks are read from the technician detail and
// saved with PUT /api/technician/availability (which replaces all blocks).
export default function TechnicianAvailabilityPage() {
  const queryClient = useQueryClient();
  const profileId = useAuthStore(
    (state) => state.user?.technicianProfile?.id ?? null,
  );

  const detailQuery = useQuery({
    queryKey: queryKeys.technician(profileId ?? "unknown"),
    queryFn: () => getTechnician(profileId as string),
    enabled: Boolean(profileId),
  });

  const [weekly, setWeekly] = useState<Record<number, EditableBlock[]> | null>(
    null,
  );
  const [initialized, setInitialized] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Initialise the editable copy once the saved blocks arrive.
  if (!initialized && detailQuery.data) {
    setInitialized(true);
    setWeekly(groupAvailabilityByDay(detailQuery.data.availabilities));
  }

  const mutation = useMutation({
    mutationFn: (slots: AvailabilitySlotInput[]) =>
      updateTechnicianAvailability(slots),
    onSuccess: () => {
      if (profileId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.technician(profileId),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
      toast.success("Weekly hours saved.");
      setDirty(false);
      setSaveError(null);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't save your availability. Please try again.",
      );
      setSaveError(message);
      toast.error(message);
    },
  });

  function updateDay(day: number, blocks: EditableBlock[]) {
    setWeekly((previous) => ({ ...(previous ?? {}), [day]: blocks }));
    setDirty(true);
    setSaveError(null);
  }

  function toggleDay(day: number, enabled: boolean) {
    updateDay(day, enabled ? [{ startTime: "09:00", endTime: "17:00" }] : []);
  }

  function updateBlock(
    day: number,
    index: number,
    field: "startTime" | "endTime",
    value: string,
  ) {
    const current = weekly?.[day] ?? [];
    updateDay(
      day,
      current.map((block, blockIndex) =>
        blockIndex === index ? { ...block, [field]: value } : block,
      ),
    );
  }

  function addBlock(day: number) {
    const current = weekly?.[day] ?? [];
    if (current.length === 0) {
      toggleDay(day, true);
      return;
    }

    const lastEnd = parseTimeToMinutes(
      current[current.length - 1]?.endTime ?? "",
    );
    if (Number.isNaN(lastEnd) || lastEnd + 60 > 1439) {
      toast.error("There's no room for another block on this day.");
      return;
    }

    const end = Math.min(lastEnd + 120, 1439);
    updateDay(day, [
      ...current,
      { startTime: minutesToHHmm(lastEnd), endTime: minutesToHHmm(end) },
    ]);
  }

  function removeBlock(day: number, index: number) {
    const current = weekly?.[day] ?? [];
    updateDay(
      day,
      current.filter((_, blockIndex) => blockIndex !== index),
    );
  }

  function resetChanges() {
    if (!detailQuery.data) return;
    setWeekly(groupAvailabilityByDay(detailQuery.data.availabilities));
    setDirty(false);
    setSaveError(null);
  }

  function handleSave() {
    if (!weekly) return;

    for (let day = 0; day < 7; day += 1) {
      const blocks = weekly[day] ?? [];
      if (blocks.length === 0) continue;
      const error = validateDayBlocks(blocks);
      if (error) {
        const message = `${WEEKDAYS[day]}: ${error}`;
        setSaveError(message);
        toast.error(message);
        return;
      }
    }

    setSaveError(null);
    mutation.mutate(flattenWeeklyBlocks(weekly));
  }

  const hasAnyBlock = weekly
    ? Object.values(weekly).some((blocks) => blocks.length > 0)
    : false;

  return (
    <div>
      <PageHeader
        title="Weekly availability"
        description="Set the hours customers can book you. Each block is turned into 1-hour start times, so a 9:00–17:00 block offers 9:00, 10:00 and so on."
      />

      {!profileId ? (
        <div className="mt-5">
          <ErrorState
            title="We couldn't find your technician profile"
            message="Your account doesn't have a technician profile yet. Sign out and sign back in, then try again."
          />
        </div>
      ) : null}

      {profileId && detailQuery.isError ? (
        <div className="mt-5">
          <ErrorState
            title="We couldn't load your current hours"
            message={getErrorMessage(
              detailQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => detailQuery.refetch()}
          />
        </div>
      ) : null}

      {profileId && (detailQuery.isPending || !initialized || weekly === null) ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-[10px]" />
          ))}
        </div>
      ) : null}

      {profileId && initialized && weekly !== null ? (
        <>
          <div className="mt-5 space-y-3">
            {WEEKDAYS.map((dayName, day) => {
              const blocks = weekly[day] ?? [];
              const enabled = blocks.length > 0;

              return (
                <Card key={dayName} className="p-4">
                  <div className="grid gap-3 md:grid-cols-[230px_1fr] md:items-start md:gap-5">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`${dayName} availability`}
                        onClick={() => toggleDay(day, !enabled)}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                          enabled
                            ? "border-accent bg-accent"
                            : "border-line bg-[#e7e3da]",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block h-4 w-4 rounded-full bg-white transition-transform",
                            enabled
                              ? "translate-x-[22px]"
                              : "translate-x-[3px]",
                          )}
                        />
                      </button>
                      <div>
                        <p className="text-sm font-medium text-ink">{dayName}</p>
                        <p className="text-xs text-muted">
                          {enabled ? "Available" : "Closed"}
                        </p>
                      </div>
                    </div>

                    <div>
                      {!enabled ? (
                        <p className="text-sm text-muted md:pt-1.5">
                          Not available on {dayName}. Switch it on to add hours.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {blocks.map((block, index) => (
                            <div
                              key={index}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <label htmlFor={`day-${day}-start-${index}`} className="sr-only">
                                {dayName} block {index + 1} start time
                              </label>
                              <input
                                id={`day-${day}-start-${index}`}
                                type="time"
                                value={block.startTime}
                                onChange={(event) =>
                                  updateBlock(day, index, "startTime", event.target.value)
                                }
                                className="h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                              />
                              <span className="text-xs text-muted">to</span>
                              <label htmlFor={`day-${day}-end-${index}`} className="sr-only">
                                {dayName} block {index + 1} end time
                              </label>
                              <input
                                id={`day-${day}-end-${index}`}
                                type="time"
                                value={block.endTime}
                                onChange={(event) =>
                                  updateBlock(day, index, "endTime", event.target.value)
                                }
                                className="h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-[#9a2b21] hover:bg-[#fbeae8]"
                                onClick={() => removeBlock(day, index)}
                                aria-label={`Remove ${dayName} block ${index + 1}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => addBlock(day)}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Add time block
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="mt-4 p-4">
            {!hasAnyBlock ? (
              <p className="mb-3 rounded-lg border border-[#f0dfc0] bg-[#fbf8ef] px-3.5 py-2.5 text-xs leading-relaxed text-[#7a4a08]">
                You&apos;re currently closed every day. Customers won&apos;t be
                able to pick a time until you switch on at least one day.
              </p>
            ) : null}

            {saveError ? (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
              >
                {saveError}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                {dirty
                  ? "You have unsaved changes."
                  : "Your saved hours are up to date."}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={resetChanges}
                  disabled={!dirty || mutation.isPending}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset changes
                </Button>
                <Button
                  onClick={handleSave}
                  loading={mutation.isPending}
                  disabled={!dirty}
                >
                  Save weekly hours
                </Button>
              </div>
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
