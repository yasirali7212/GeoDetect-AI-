import type { ReactNode } from "react";
import type { ApiStatus } from "@/hooks/useApiHealth";
import { TopNav } from "./TopNav";

interface AppShellProps {
  apiStatus: ApiStatus;
  onRefreshHealth: () => void;
  children: ReactNode;
}

export function AppShell({ apiStatus, onRefreshHealth, children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#141415] text-[#ededed]">
      <TopNav apiStatus={apiStatus} onRefreshHealth={onRefreshHealth} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[#85858b]">
            GeoDetect AI — ResNet18UNet land-use segmentation trained on LoveDA
          </p>
          <p className="font-mono text-[12px] text-[#85858b] tabular-nums">
            512 × 512 RGB input · 7 classes · ignore_index 7
          </p>
        </div>
      </footer>
    </div>
  );
}
