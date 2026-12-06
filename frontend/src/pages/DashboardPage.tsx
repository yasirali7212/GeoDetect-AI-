import { Link, useNavigate } from "react-router-dom";
import { Upload, ArrowUpRight, Trash2, Activity, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { MODEL_SPECS } from "@/utils/constants";
import { formatBytes, formatPixelCount, formatTimestamp } from "@/utils/formatters";
import type { AnalysisRecord } from "@/types/segmentation";
import type { ApiStatus } from "@/hooks/useApiHealth";

interface DashboardPageProps {
  history: AnalysisRecord[];
  apiStatus: ApiStatus;
  onSelectRecord: (id: string) => void;
  onClearHistory: () => void;
}

export function DashboardPage({
  history,
  apiStatus,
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
            Session telemetry from locally stored inference runs and active model health.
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
            Stored in this browser session
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Latest inference time</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {latest ? `${latest.result.inference_time_ms.toFixed(0)} ms` : "—"}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            {latest ? latest.fileName : "Run an analysis to measure"}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Validation mIoU (LoveDA)</p>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {MODEL_SPECS.bestValMiouPct}%
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            Checkpoint epoch {MODEL_SPECS.bestEpoch}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[12px] text-[#85858b]">Modal API status</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone={apiStatus === "online" ? "ok" : apiStatus === "offline" ? "err" : "neutral"}>
              {apiStatus === "online"
                ? "Model ready"
                : apiStatus === "checking"
                  ? "Checking"
                  : apiStatus === "unconfigured"
                    ? "Not configured"
                    : "Offline"}
            </Badge>
          </div>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">
            Scale-to-zero T4 GPU endpoint
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <Card>
          <CardHeader>
            <div>
              <h2 className="text-[15px] font-medium text-[#ededed]">Recent analysis history</h2>
              <p className="text-[12px] text-[#85858b]">
                Real predictions returned by the Modal API in this browser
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
                description="Upload a satellite or aerial image on the Analyze page to record real segmentation outputs here."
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

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#85858b]" strokeWidth={1.5} />
              <h2 className="text-[15px] font-medium text-[#ededed]">Model profile</h2>
            </div>
            <Link to="/model" className="text-[12px] text-[#38bdf8] hover:underline">
              Full specs
            </Link>
          </CardHeader>

          <CardBody className="space-y-3 text-[13px]">
            <dl className="space-y-2.5">
              <div className="flex items-center justify-between">
                <dt className="text-[#85858b]">Architecture</dt>
                <dd className="font-mono text-[#ededed]">{MODEL_SPECS.architecture}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#85858b]">Dataset</dt>
                <dd className="text-[#ededed]">{MODEL_SPECS.dataset}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#85858b]">Input resolution</dt>
                <dd className="font-mono text-[#ededed] tabular-nums">{MODEL_SPECS.inputSize}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#85858b]">Val pixel accuracy</dt>
                <dd className="font-mono text-[#ededed] tabular-nums">
                  {MODEL_SPECS.valPixelAccuracyPct}%
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#85858b]">Ignore index</dt>
                <dd className="font-mono text-[#a1a1a6] tabular-nums">{MODEL_SPECS.ignoreIndex}</dd>
              </div>
              {latest ? (
                <div className="flex items-center justify-between border-t border-[rgba(237,237,237,0.08)] pt-2.5">
                  <dt className="text-[#85858b]">Last valid pixels</dt>
                  <dd className="font-mono text-[#ededed] tabular-nums">
                    {formatPixelCount(latest.result.original_dimensions.valid_pixels)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
