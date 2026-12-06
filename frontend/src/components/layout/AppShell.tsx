import type { ReactNode } from "react";
import { TopNav } from "./TopNav";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#141415] text-[#ededed]">
      <TopNav />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[#85858b]">
            GeoDetect AI — Satellite and aerial land-cover segmentation
          </p>
          <p className="font-mono text-[12px] text-[#85858b] tabular-nums">
            7 land-use classes · PNG / JPEG / WEBP / TIFF
          </p>
        </div>
      </footer>
    </div>
  );
}
