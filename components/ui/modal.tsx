"use client";

import type { ReactNode } from "react";
import * as React from "react";
import { createPortal } from "react-dom";

import { X } from "@/components/icons";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
};

export function Modal({
  open,
  title,
  description,
  onOpenChange,
  children,
  footer,
  className,
  panelClassName,
}: ModalProps) {
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center bg-[color:rgba(0,0,0,0.5)] px-4 py-6",
          className,
        )}
      onMouseDown={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          "relative w-full max-w-[560px] overflow-hidden rounded-[24px] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.22)]",
          panelClassName,
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(32,31,36,0.08)] px-6 py-5 sm:px-8">
          <div className="space-y-1">
            <h2
              id={titleId}
              className="text-[24px] font-bold leading-none tracking-[-0.04em] text-[var(--color-primary-dark)]"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="max-w-[32rem] text-sm leading-6 text-[#696868]"
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#6b6b6b] transition-colors hover:bg-[var(--color-beige-bg)] hover:text-[var(--color-primary-dark)]"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6 sm:px-8">{children}</div>

        {footer ? (
          <div className="border-t border-[rgba(32,31,36,0.08)] px-6 py-5 sm:px-8">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
