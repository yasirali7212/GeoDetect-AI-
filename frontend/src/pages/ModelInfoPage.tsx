import { ExternalLink, AlertTriangle } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ClassLegend } from "@/components/segmentation/ClassLegend";
import { TrainingHistoryChart } from "@/components/charts/TrainingHistoryChart";
import { MODEL_SPECS } from "@/utils/constants";

export function ModelInfoPage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-8 animate-enter">
      <div>
        <h1 className="text-[28px] font-medium tracking-[-0.02em] text-[#ededed]">
          Model architecture & validation
        </h1>
        <p className="mt-1 text-[14px] text-[#a1a1a6]">
          Technical specification for the deployed {MODEL_SPECS.architecture} checkpoint trained on LoveDA.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-[#85858b]">Best validation mIoU</span>
            <Badge tone="accent">Validation result</Badge>
          </div>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {MODEL_SPECS.bestValMiouPct}%
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">Recorded on LoveDA val split</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-[#85858b]">Validation pixel accuracy</span>
            <Badge tone="accent">Validation result</Badge>
          </div>
          <p className="mt-2 font-mono text-[28px] font-medium leading-none text-[#ededed] tabular-nums">
            {MODEL_SPECS.valPixelAccuracyPct}%
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">Best checkpoint at epoch {MODEL_SPECS.bestEpoch}</p>
        </Card>

        <Card className="p-5">
          <span className="text-[12px] text-[#85858b]">Network architecture</span>
          <p className="mt-2 font-mono text-[24px] font-medium leading-none text-[#ededed]">
            {MODEL_SPECS.architecture}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">ResNet-18 encoder · U-Net decoder</p>
        </Card>

        <Card className="p-5">
          <span className="text-[12px] text-[#85858b]">Model input tensor</span>
          <p className="mt-2 font-mono text-[24px] font-medium leading-none text-[#ededed] tabular-nums">
            {MODEL_SPECS.inputSize}
          </p>
          <p className="mt-2 text-[12px] text-[#a1a1a6]">ImageNet mean/std normalized</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
        <Card>
          <CardHeader>
            <div>
              <h2 className="text-[15px] font-medium text-[#ededed]">
                Validation curve across 20 epochs
              </h2>
              <p className="text-[12px] text-[#85858b]">
                Logged validation mIoU (blue) and validation pixel accuracy (neutral) from training_history.csv
              </p>
            </div>
          </CardHeader>
          <CardBody>
            <TrainingHistoryChart />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <h2 className="text-[15px] font-medium text-[#ededed]">Seven segmentation classes</h2>
              <p className="text-[12px] text-[#85858b]">
                Ignore index {MODEL_SPECS.ignoreIndex} is never displayed or counted
              </p>
            </div>
          </CardHeader>
          <CardBody className="pt-2">
            <ClassLegend />
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-[15px] font-medium text-[#ededed]">Architecture & preprocessing</h2>
          </CardHeader>
          <CardBody className="space-y-3 text-[13px] leading-6 text-[#a1a1a6]">
            <dl className="space-y-2.5">
              <div className="flex items-center justify-between gap-4 border-b border-[rgba(237,237,237,0.06)] pb-2">
                <dt className="text-[#85858b]">Checkpoint file</dt>
                <dd className="font-mono text-[#ededed]">{MODEL_SPECS.checkpointName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[rgba(237,237,237,0.06)] pb-2">
                <dt className="text-[#85858b]">Encoder backbone</dt>
                <dd className="text-[#ededed]">ResNet-18 (stem + layer1–layer4)</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[rgba(237,237,237,0.06)] pb-2">
                <dt className="text-[#85858b]">Decoder stages</dt>
                <dd className="text-[#ededed]">Bottleneck (256) + 4 bilinear skip blocks (128, 96, 64, 48)</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[rgba(237,237,237,0.06)] pb-2">
                <dt className="text-[#85858b]">RGB mean</dt>
                <dd className="font-mono text-[#ededed] tabular-nums">[0.485, 0.456, 0.406]</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[rgba(237,237,237,0.06)] pb-2">
                <dt className="text-[#85858b]">RGB standard deviation</dt>
                <dd className="font-mono text-[#ededed] tabular-nums">[0.229, 0.224, 0.225]</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#85858b]">Dataset source</dt>
                <dd>
                  <a
                    href={MODEL_SPECS.datasetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#38bdf8] hover:underline"
                  >
                    LoveDA on Kaggle
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                </dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#f5a623]" strokeWidth={1.5} />
              <h2 className="text-[15px] font-medium text-[#ededed]">Intended use & limitations</h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-3 text-[13px] leading-6 text-[#a1a1a6]">
            <p>
              The reported 60.21% mIoU and 76.28% pixel accuracy are offline validation metrics on the LoveDA validation set and do not guarantee equivalent accuracy on arbitrary uploaded imagery.
            </p>
            <p>
              Performance depends on spatial resolution and domain similarity to LoveDA (0.3 m/pixel RGB urban and rural aerial scenes). Oblique drone photos, SAR/multispectral bands, heavy cloud cover, or night imagery will degrade segmentation quality.
            </p>
            <p>
              Because the checkpoint was trained with <code className="font-mono text-[#ededed]">ignore_index=7</code> on raw LoveDA mask IDs, raw class 7 (Agriculture) was masked out during training; agricultural parcels are typically assigned to Background or Forest by this checkpoint.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
