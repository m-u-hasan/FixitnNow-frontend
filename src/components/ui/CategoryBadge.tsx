import { getCategoryVisual } from "@/lib/category-visuals";
import { cn } from "@/lib/utils";

export function CategoryBadge({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const visual = getCategoryVisual(name);
  const Icon = visual.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
        className,
      )}
      style={{
        backgroundColor: visual.bg,
        borderColor: visual.border,
        color: visual.ink,
      }}
    >
      <Icon
        className="h-3 w-3 shrink-0"
        style={{ color: visual.accent }}
        aria-hidden="true"
      />
      {name}
    </span>
  );
}
