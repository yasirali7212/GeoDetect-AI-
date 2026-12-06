import { useState } from "react";
import { cn } from "@/utils/cn";

type ViewMode = "comparison" | "split" | "overlay" | "segmentation" | "original";

interface SegmentationViewerProps {
  originalSrc: string;
  segmentationSrc: string;
  overlaySrc: string;
  altLabel: string;
}

const TABS: { id: ViewMode; label: string }[] = [
  { id: "comparison", label: "3-up view" },
  { id: "split", label: "Split compare" },
  { id: "overlay", label: "Overlay" },
  { id: "segmentation", label: "Segmentation" },
  { id: "original", label: "Original" },
];

export function SegmentationViewer({
  originalSrc,
  segmentationSrc,
  overlaySrc,
  altLabel,
}: SegmentationViewerProps) {
  const [mode, setMode] = useState<ViewMode>("comparison");
  const [splitPercent, setSplitPercent] = useState(50);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Segmentation view mode"
          className="inline-flex flex-wrap gap-1 rounded-[10px] border border-[rgba(237,237,237,0.08)] bg-[#141415] p-1"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={cn(
                "h-7 rounded-[6px] px-3 text-[13px] transition-[background-color,color] duration-150 ease-instrument",
                mode === tab.id
                  ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(237,237,237,0.08)]"
                  : "text-[#a1a1a6] hover:text-[#ededed]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === "split" ? (
          <div className="flex items-center gap-3">
            <label htmlFor="split-slider" className="text-[12px] text-[#a1a1a6]">
              Split
            </label>
            <input
              id="split-slider"
              type="range"
              min={5}
              max={95}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              className="h-1.5 w-32 accent-[#38bdf8]"
            />
            <span className="w-10 text-right font-mono text-[12px] text-[#a1a1a6] tabular-nums">
              {splitPercent}%
            </span>
          </div>
        ) : null}
      </div>

      {mode === "comparison" ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Original image", src: originalSrc },
            { title: "Segmentation map", src: segmentationSrc },
            { title: "Blended overlay", src: overlaySrc },
          ].map((panel) => (
            <figure
              key={panel.title}
              className="overflow-hidden rounded-[12px] border border-[rgba(237,237,237,0.08)] bg-[#0f0f10]"
            >
              <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.06)] px-3.5 py-2">
                <figcaption className="text-[13px] text-[#a1a1a6]">{panel.title}</figcaption>
              </div>
              <div className="aspect-square bg-[#0f0f10]">
                <img
                  src={panel.src}
                  alt={`${panel.title} for ${altLabel}`}
                  className="h-full w-full object-contain"
                />
              </div>
            </figure>
          ))}
        </div>
      ) : null}

      {mode === "split" ? (
        <div className="relative mx-auto max-w-[680px] overflow-hidden rounded-[12px] border border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
          <div className="relative aspect-square w-full select-none">
            <img
              src={segmentationSrc}
              alt={`Segmentation map for ${altLabel}`}
              className="h-full w-full object-contain"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={originalSrc}
                alt={`Original satellite image for ${altLabel}`}
                className="h-full w-full object-contain"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 w-px bg-[#ededed]/80"
              style={{ left: `${splitPercent}%` }}
            />
            <span className="pointer-events-none absolute left-3 top-3 rounded-[6px] bg-[#0f0f10]/85 px-2 py-1 font-mono text-[11px] text-[#ededed] border border-[rgba(237,237,237,0.1)]">
              Original
            </span>
            <span className="pointer-events-none absolute right-3 top-3 rounded-[6px] bg-[#0f0f10]/85 px-2 py-1 font-mono text-[11px] text-[#ededed] border border-[rgba(237,237,237,0.1)]">
              Predicted mask
            </span>
          </div>
        </div>
      ) : null}

      {mode === "overlay" || mode === "segmentation" || mode === "original" ? (
        <div className="mx-auto max-w-[680px] overflow-hidden rounded-[12px] border border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
          <div className="aspect-square">
            <img
              src={
                mode === "overlay"
                  ? overlaySrc
                  : mode === "segmentation"
                    ? segmentationSrc
                    : originalSrc
              }
              alt={`${mode} view for ${altLabel}`}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
