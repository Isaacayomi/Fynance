import type { PieTooltipProps } from "@/types";

export function PieTooltip({ active, payload }: PieTooltipProps) {
  const item = payload?.[0]?.payload;

  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="text-xs font-medium text-gray-500">{item.name}</p>
      <p className="font-bold text-gray-900">${item.value}</p>
    </div>
  );
}
