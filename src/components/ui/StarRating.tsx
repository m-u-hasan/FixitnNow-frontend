"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type StarRatingProps = {
  value: number;
  // When onChange is passed the stars become a keyboard-accessible picker.
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const STAR_SIZES = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-6 w-6" };

export function StarRating({ value, onChange, size = "md", className }: StarRatingProps) {
  const iconClass = STAR_SIZES[size];
  const roundedValue = Math.round(value);

  if (!onChange) {
    return (
      <span
        className={cn("inline-flex items-center gap-0.5", className)}
        role="img"
        aria-label={`Rated ${value.toFixed(1)} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            aria-hidden="true"
            className={cn(
              iconClass,
              star <= roundedValue
                ? "fill-[#c58a1a] text-[#c58a1a]"
                : "fill-transparent text-[#d6d0c4]",
            )}
          />
        ))}
      </span>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} out of 5 stars`}
          onClick={() => onChange(star)}
          className="rounded p-0.5 transition-transform duration-150 hover:scale-110"
        >
          <Star
            aria-hidden="true"
            className={cn(
              iconClass,
              star <= value
                ? "fill-[#c58a1a] text-[#c58a1a]"
                : "fill-transparent text-[#d6d0c4]",
            )}
          />
        </button>
      ))}
    </div>
  );
}
