import { Link, useNavigate } from "react-router-dom";
import { Upload, ArrowUpRight, Trash2, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LOVEDA_CLASSES } from "@/utils/constants";
import { formatBytes, formatPixelCount, formatTimestamp } from "@/utils/formatters";
import type { AnalysisRecord } from "@/types/segmentation";

interface DashboardPageProps {
  history: AnalysisRecord[];
  onSelectRecord: (id: string) => void;
  onClearHistory: () => void;
}

export function DashboardPage({
  history,
  onSelectRecord,
  onClearHistory,
}: DashboardPageProps) {
  const navigate = useNavigate();
  const latest = history[0] ?? null;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium tracking-[-0.02em] text-[#ededed]">
            Workspace dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#a1a1a6]">
            Overview of images analyzed in this browser and quick access to recent results.
          </p>
        </div>

        <Link to="/analyze">
          <Button variant="primary" size="md">
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            Upload satellite image
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Analyzed images</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {history.length}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            Saved in this browser
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Latest processing time</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {latest ? `${latest.result.inference_time_ms.toFixed(0)} ms` : "—"}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            {latest ? latest.fileName : "Run an analysis to measure"}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Last valid pixels</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {latest ? formatPixelCount(latest.result.original_dimensions.valid_pixels) : "—"}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            {latest
              ? `${latest.result.original_dimensions.width} × ${latest.result.original_dimensions.height}`
              : "Restored to original size"}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Land-use classes</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {LOVEDA_CLASSES.length}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            PNG, JPEG, WEBP, TIFF, BMP
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <h2 className="text-[15px] font-medium text-[#ededed]">Recent analysis history</h2>
            <p className="text-[12px] text-[#85858b]">
              Completed segmentation runs stored locally in your browser
            </p>
          </div>
          {history.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={onClearHistory}>
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Clear
            </Button>
          ) : null}
        </CardHeader>

        {history.length === 0 ? (
          <CardBody>
            <EmptyState
              icon={<Layers className="h-4 w-4" strokeWidth={1.5} />}
              title="No images analyzed yet"
              description="Upload a satellite or aerial image on the Analyze page to see your segmentation history here."
              action={
                <Link to="/analyze">
                  <Button variant="primary" size="md">
                    Analyze first image
                  </Button>
                </Link>
              }
            />
          </CardBody>
        ) : (
          <div className="divide-y divide-[rgba(237,237,237,0.06)]">
            {history.map((record) => (
              <div
                key={record.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#232325]/50 transition-[background-color] duration-150 ease-instrument"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={record.result.overlay_image}
                    alt={record.fileName}
                    className="h-11 w-11 shrink-0 rounded-[6px] border border-[rgba(237,237,237,0.08)] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-[#ededed]">
                      {record.fileName}
                    </p>
                    <p className="font-mono text-[12px] text-[#85858b] tabular-nums">
                      {record.result.original_dimensions.width} × {record.result.original_dimensions.height} ·{" "}
                      {formatBytes(record.fileSizeBytes)} · {formatTimestamp(record.analyzedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-mono text-[12px] text-[#a1a1a6] tabular-nums">
                    {record.result.inference_time_ms.toFixed(0)} ms
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onSelectRecord(record.id);
                      navigate("/results");
                    }}
                  >
                    Open results
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
