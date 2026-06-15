import * as React from "react";

import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "secondary";
  loading?: boolean;
  loadingLabel?: React.ReactNode;
}

const buttonVariants = {
  default: "bg-[var(--color-primary-dark)] text-white hover:bg-gray-800",
  outline:
    "border border-gray-200 bg-transparent text-gray-900 hover:bg-gray-100",
  ghost: "hover:bg-gray-100 hover:text-gray-900",
  secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
  link: "text-gray-900 underline-offset-4 hover:underline",
} as const;

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", loading = false, loadingLabel, disabled, children, ...props }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <button
        className={cn(
          "inline-flex h-13.25 cursor-pointer items-center justify-center rounded-lg px-6 py-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--color-primary-dark) disabled:pointer-events-none disabled:cursor-default disabled:opacity-50",
          buttonVariants[variant],
          className,
        )}
        disabled={isDisabled}
        ref={ref}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
            {loadingLabel ?? children}
          </span>
        ) : (
          children
        )}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button };
