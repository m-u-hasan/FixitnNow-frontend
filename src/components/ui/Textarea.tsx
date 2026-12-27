import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, invalid = false, rows = 4, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70",
          "transition-colors duration-150 hover:border-[#d6d0c4] focus:border-accent focus:outline-none",
          "aria-[invalid=true]:border-[#c4584d] disabled:cursor-not-allowed disabled:bg-[#f4f2ee]",
          className,
        )}
        {...rest}
      />
    );
  },
);
