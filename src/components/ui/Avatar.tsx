import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

const PALETTES = [
  { bg: "#e0f2fe", ink: "#075985", border: "#bae6fd" },
  { bg: "#fef3c7", ink: "#92400e", border: "#fde68a" },
  { bg: "#ffedd5", ink: "#9a3412", border: "#fed7aa" },
  { bg: "#ede9fe", ink: "#5b21b6", border: "#ddd6fe" },
  { bg: "#ffe4e6", ink: "#9f1239", border: "#fecdd3" },
  { bg: "#dcfce7", ink: "#166534", border: "#bbf7d0" },
  { bg: "#e0e7ff", ink: "#3730a3", border: "#c7d2fe" },
  { bg: "#e9f2ef", ink: "#0f5b4c", border: "#a8cfc4" },
];

function getPalette(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

// The backend has no image fields, so people are shown with initials.
export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-lg",
  };
  const palette = getPalette(name);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-medium tracking-wide",
        sizeClasses[size],
        className,
      )}
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.ink,
      }}
    >
      {getInitials(name)}
    </span>
  );
}
