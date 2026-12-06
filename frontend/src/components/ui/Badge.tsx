import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type BadgeTone = "neutral" | "accent" | "ok" | "err";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#232325] text-[#a1a1a6] border-[rgba(237,237,237,0.08)]",
  accent: "bg-[rgba(56,189,248,0.12)] text-[#38bdf8] border-[rgba(56,189,248,0.22)]",
  ok: "bg-[rgba(76,195,138,0.12)] text-[#4cc38a] border-[rgba(76,195,138,0.22)]",
  err: "bg-[rgba(229,72,77,0.12)] text-[#e5484d] border-[rgba(229,72,77,0.22)]",
};

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 text-[12px] font-normal leading-4",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
