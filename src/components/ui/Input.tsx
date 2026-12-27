import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid = false, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/70",
        "transition-colors duration-150 hover:border-[#d6d0c4] focus:border-accent focus:outline-none",
        "aria-[invalid=true]:border-[#c4584d] disabled:cursor-not-allowed disabled:bg-[#f4f2ee]",
        className,
      )}
      {...rest}
    />
  );
});
