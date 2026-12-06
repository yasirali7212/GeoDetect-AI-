import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="p-8 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[10px] border border-[rgba(237,237,237,0.08)] bg-[#232325] text-[#a1a1a6]">
        {icon}
      </div>
      <h2 className="mt-4 text-[16px] font-medium text-[#ededed]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-[14px] leading-6 text-[#a1a1a6]">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </Card>
  );
}
