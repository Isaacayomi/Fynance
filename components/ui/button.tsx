import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "secondary";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-primary-dark)] disabled:pointer-events-none disabled:opacity-50 h-12 px-6 py-2",
          variant === "default" && "bg-[var(--color-primary-dark)] text-white hover:bg-gray-800",
          variant === "outline" && "border border-gray-200 bg-transparent hover:bg-gray-100 text-gray-900",
          variant === "ghost" && "hover:bg-gray-100 hover:text-gray-900",
          variant === "secondary" && "bg-gray-100 text-gray-900 hover:bg-gray-200",
          variant === "link" && "text-gray-900 underline-offset-4 hover:underline",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
