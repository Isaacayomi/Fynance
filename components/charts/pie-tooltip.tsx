import type { PieTooltipProps } from "@/types";

export function PieTooltip({ active, payload }: PieTooltipProps) {
  const item = payload?.[0]?.payload;

  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-(--color-border) bg-(--color-surface) px-3 py-2 text-sm shadow-lg">
      <p className="text-xs font-medium text-(--color-text-muted)">{item.name}</p>
      <p className="font-bold text-(--color-text-primary)">${item.value}</p>
    </div>
  );
}
