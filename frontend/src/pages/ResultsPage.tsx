import { Link } from "react-router-dom";
import { Download, RotateCcw, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { SegmentationViewer } from "@/components/segmentation/SegmentationViewer";
import { ClassLegend } from "@/components/segmentation/ClassLegend";
import { ClassDistributionChart } from "@/components/charts/ClassDistributionChart";
import { downloadDataUri, formatPixelCount } from "@/utils/formatters";
import type { AnalysisRecord } from "@/types/segmentation";

interface ResultsPageProps {
  record: AnalysisRecord | null;
}

export function ResultsPage({ record }: ResultsPageProps) {
  if (!record) {
    return (
      <div className="mx-auto max-w-[1080px] px-6 py-12 animate-enter">
        <EmptyState
          icon={<ImageIcon className="h-4 w-4" strokeWidth={1.5} />}
          title="No segmentation result selected"
          description="Upload and analyze a satellite image first to view the colored segmentation map, overlay, and class percentages."
          action={
            <Link to="/analyze">
              <Button variant="primary" size="md">
                Analyze an image
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { result, fileName } = record;
  const stem = fileName.replace(/\.[^.]+$/, "");
  const dominant = [...result.class_breakdown].sort((a, b) => b.percentage - a.percentage)[0];
  const pctTotal = result.class_breakdown.reduce((acc, item) => acc + item.percentage, 0);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[12px] text-[#85858b]">
            {result.model_info.architecture} · {result.model_info.device}
          </p>
          <h1 className="mt-1 text-[28px] font-medium tracking-[-0.02em] text-[#ededed]">
            {fileName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={() => downloadDataUri(result.segmentation_image, `${stem}_segmentation.png`)}
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            Segmentation map
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => downloadDataUri(result.overlay_image, `${stem}_overlay.png`)}
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            Blended overlay
          </Button>
          <Link to="/analyze">
            <Button variant="primary" size="md">
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Analyze another
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-[12px] text-[#85858b]">Original dimensions</p>
          <p className="mt-1.5 font-mono text-[22px] font-medium text-[#ededed] tabular-nums">
            {result.original_dimensions.width} × {result.original_dimensions.height}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-[#85858b]">Valid predicted pixels</p>
          <p className="mt-1.5 font-mono text-[22px] font-medium text-[#ededed] tabular-nums">
            {formatPixelCount(result.original_dimensions.valid_pixels)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-[#85858b]">Inference time</p>
          <p className="mt-1.5 font-mono text-[22px] font-medium text-[#ededed] tabular-nums">
            {result.inference_time_ms.toFixed(1)} ms
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-[#85858b]">Dominant class</p>
          <p className="mt-1.5 flex items-center gap-2 text-[22px] font-medium text-[#ededed]">
            <span
              className="h-3 w-3 rounded-[3px]"
              style={{ backgroundColor: dominant?.color ?? "#333333" }}
            />
            <span>{dominant?.name ?? "—"}</span>
            <span className="font-mono text-[15px] text-[#a1a1a6] tabular-nums">
              {dominant ? `${dominant.percentage.toFixed(1)}%` : ""}
            </span>
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <SegmentationViewer
          originalSrc={result.original_image}
          segmentationSrc={result.segmentation_image}
          overlaySrc={result.overlay_image}
          altLabel={fileName}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
        <Card>
          <CardHeader>
            <div>
              <h2 className="text-[15px] font-medium text-[#ededed]">
                Class-wise area distribution
              </h2>
              <p className="text-[12px] text-[#85858b]">
                Percentage of valid predicted pixels per LoveDA land-use class
              </p>
            </div>
            <span className="font-mono text-[12px] text-[#85858b] tabular-nums">
              Sum {pctTotal.toFixed(2)}%
            </span>
          </CardHeader>
          <CardBody>
            <ClassDistributionChart data={result.class_breakdown} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <h2 className="text-[15px] font-medium text-[#ededed]">Class breakdown</h2>
              <p className="text-[12px] text-[#85858b]">
                Exact palette colors, percentages, and pixel counts
              </p>
            </div>
          </CardHeader>
          <CardBody className="pt-2">
            <ClassLegend breakdown={result.class_breakdown} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
