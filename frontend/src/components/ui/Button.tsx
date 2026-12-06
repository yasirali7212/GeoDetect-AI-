import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#ededed] text-[#0f0f10] hover:bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] disabled:bg-[#232325] disabled:text-[#85858b]",
  secondary:
    "bg-[#232325] text-[#ededed] border border-[rgba(237,237,237,0.1)] hover:bg-[#2a2a2d] hover:border-[rgba(237,237,237,0.16)] disabled:opacity-50",
  ghost:
    "bg-transparent text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] disabled:opacity-50",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] rounded-[8px]",
  md: "h-9 px-4 text-[14px] rounded-[8px]",
  lg: "h-11 px-5 text-[14px] rounded-[10px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap",
        "transition-[background-color,border-color,color,transform,opacity] duration-150 ease-instrument",
        "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]/60",
        "disabled:pointer-events-none",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
