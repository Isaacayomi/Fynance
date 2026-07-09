"use client";

import { useEffect, useId, useRef } from "react";

import { X } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ModalProps } from "@/types";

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
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      panelRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6",
        className,
      )}
      onMouseDown={() => onOpenChange(false)}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "relative w-full max-w-140 overflow-hidden rounded-3xl bg-(--color-surface) shadow-[0_24px_80px_rgba(0,0,0,0.22)]",
          panelClassName,
        )}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onOpenChange(false);
          }
        }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-(--color-border-light) px-6 py-5 sm:px-8">
          <div className="space-y-1">
            <h2
              id={titleId}
              className="text-[24px] font-bold leading-none tracking-[-0.04em] text-(--color-text-primary)"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="max-w-lg text-sm leading-6 text-(--color-text-secondary)"
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-(--color-text-muted) transition-colors hover:bg-(--color-surface-muted) hover:text-(--color-text-primary)"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6 sm:px-8">{children}</div>

        {footer ? (
          <div className="border-t border-(--color-border-light) px-6 py-5 sm:px-8">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
