import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, invalid = false, children, ...rest }, ref) {
    return (
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink",
          "transition-colors duration-150 hover:border-[#d6d0c4] focus:border-accent focus:outline-none",
          "aria-[invalid=true]:border-[#c4584d] disabled:cursor-not-allowed disabled:bg-[#f4f2ee]",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
    );
  },
);
