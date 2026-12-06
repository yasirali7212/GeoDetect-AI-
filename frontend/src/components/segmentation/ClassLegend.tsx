import { LOVEDA_CLASSES } from "@/utils/constants";
import type { ClassBreakdownItem } from "@/types/segmentation";
import { formatPixelCount } from "@/utils/formatters";

interface ClassLegendProps {
  breakdown?: ClassBreakdownItem[];
}

export function ClassLegend({ breakdown }: ClassLegendProps) {
  const rows = breakdown
    ? breakdown
    : LOVEDA_CLASSES.map((cls) => ({
        ...cls,
        pixel_count: undefined as number | undefined,
        percentage: undefined as number | undefined,
      }));

  return (
    <div className="divide-y divide-[rgba(237,237,237,0.06)]">
      {rows.map((item) => (
        <div key={item.id} className="flex h-10 items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-3 w-3 shrink-0 rounded-[3px] border border-[rgba(255,255,255,0.16)]"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="truncate text-[14px] text-[#ededed]">{item.name}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-[12px] text-[#85858b]">{item.color}</span>
            {item.percentage !== undefined ? (
              <span className="w-16 text-right font-mono text-[13px] font-medium text-[#ededed] tabular-nums">
                {item.percentage.toFixed(2)}%
              </span>
            ) : null}
            {item.pixel_count !== undefined ? (
              <span className="hidden sm:inline-block w-24 text-right font-mono text-[12px] text-[#a1a1a6] tabular-nums">
                {formatPixelCount(item.pixel_count)} px
              </span>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
