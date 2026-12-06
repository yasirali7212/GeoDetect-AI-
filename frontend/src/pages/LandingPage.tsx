import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Layers, Cpu, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LOVEDA_CLASSES, MODEL_SPECS } from "@/utils/constants";
import type { ExampleShowcase } from "@/types/segmentation";
import { cn } from "@/utils/cn";

type ShowcaseLayer = "overlay" | "segmentation" | "original";

export function LandingPage() {
  const [examples, setExamples] = useState<ExampleShowcase[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [layer, setLayer] = useState<ShowcaseLayer>("overlay");

  useEffect(() => {
    let active = true;
    fetch("/examples/examples_meta.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: ExampleShowcase[]) => {
        if (active && Array.isArray(data)) {
          setExamples(data);
        }
      })
      .catch(() => {
        // Ignore missing static showcase metadata
      });
    return () => {
      active = false;
    };
  }, []);

  const currentExample = examples[selectedIdx] ?? null;
  const currentImgSrc = currentExample
    ? layer === "overlay"
      ? currentExample.overlay_url
      : layer === "segmentation"
        ? currentExample.segmentation_url
        : currentExample.original_url
    : null;

  const topClasses = currentExample
    ? [...currentExample.class_breakdown]
        .filter((item) => item.percentage > 0)
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 5)
    : [];

  return (
    <div className="animate-enter">
      <section className="border-b border-[rgba(237,237,237,0.08)] reticle-grid">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:py-24">
          <div>
            <p className="font-mono text-[12px] text-[#85858b] tabular-nums">
              LoveDA semantic segmentation · ResNet18UNet · 512 × 512 RGB
            </p>
            <h1 className="mt-4 text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[#ededed] sm:text-[52px]">
              Satellite land-cover segmentation, measured to the pixel
            </h1>
            <p className="mt-5 max-w-[36rem] text-[17px] leading-[1.6] text-[#a1a1a6]">
              Upload overhead RGB imagery to generate a seven-class land-use map, inspect a blended terrain overlay, and quantify area coverage percentages through our GPU inference endpoint.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/analyze">
                <Button variant="primary" size="lg">
                  Get started
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </Link>
              <Link to="/model">
                <Button variant="secondary" size="lg">
                  Model specifications
                </Button>
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-[rgba(237,237,237,0.08)] pt-6 max-w-[460px]">
              <div>
                <dt className="text-[12px] text-[#85858b]">Val mIoU</dt>
                <dd className="mt-1 font-mono text-[20px] font-medium text-[#ededed] tabular-nums">
                  {MODEL_SPECS.bestValMiouPct}%
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#85858b]">Val pixel acc</dt>
                <dd className="mt-1 font-mono text-[20px] font-medium text-[#ededed] tabular-nums">
                  {MODEL_SPECS.valPixelAccuracyPct}%
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[#85858b]">Classes</dt>
                <dd className="mt-1 font-mono text-[20px] font-medium text-[#ededed] tabular-nums">
                  {MODEL_SPECS.numClasses}
                </dd>
              </div>
            </dl>
          </div>

          <Card className="overflow-hidden bg-[#19191b]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(237,237,237,0.08)] px-4 py-3">
              <div className="flex items-center gap-1.5">
                {examples.map((ex, idx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={cn(
                      "h-7 rounded-[6px] px-2.5 text-[12px] transition-[background-color,color] duration-150 ease-instrument",
                      idx === selectedIdx
                        ? "bg-[#232325] text-[#ededed]"
                        : "text-[#85858b] hover:text-[#ededed]",
                    )}
                  >
                    {idx === 0 ? "Urban #3514" : "Rural #2522"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-[8px] border border-[rgba(237,237,237,0.08)] bg-[#141415] p-0.5">
                {(["overlay", "segmentation", "original"] as ShowcaseLayer[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLayer(item)}
                    className={cn(
                      "h-6 rounded-[6px] px-2.5 text-[12px] capitalize transition-[background-color,color] duration-150 ease-instrument",
                      layer === item
                        ? "bg-[#232325] text-[#ededed]"
                        : "text-[#85858b] hover:text-[#ededed]",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-[minmax(0,1fr)_220px]">
              <div className="aspect-square bg-[#0f0f10] border-b sm:border-b-0 sm:border-r border-[rgba(237,237,237,0.08)]">
                {currentImgSrc ? (
                  <img
                    src={currentImgSrc}
                    alt={`${currentExample?.label ?? "Sample"} ${layer} output`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[13px] text-[#85858b]">
                    Loading sample output
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between p-4">
                <div>
                  <p className="text-[12px] text-[#85858b]">Checkpoint preview</p>
                  <p className="mt-1 text-[13px] font-medium text-[#ededed]">
                    {currentExample?.label ?? "LoveDA validation tile"}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {topClasses.map((cls) => (
                      <div key={cls.id} className="space-y-1">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="flex items-center gap-1.5 text-[#a1a1a6]">
                            <span
                              className="h-2 w-2 rounded-[2px]"
                              style={{ backgroundColor: cls.color }}
                            />
                            {cls.name}
                          </span>
                          <span className="font-mono text-[#ededed] tabular-nums">
                            {cls.percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#232325]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(cls.percentage, 2)}%`,
                              backgroundColor: cls.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-4 border-t border-[rgba(237,237,237,0.08)] pt-3 font-mono text-[11px] text-[#85858b] tabular-nums">
                  {currentExample
                    ? `${currentExample.dimensions.width} × ${currentExample.dimensions.height} px · Real checkpoint output`
                    : "1024 × 1024 px"}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-16">
        <div className="max-w-xl">
          <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[#ededed]">
            How the segmentation pipeline runs
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-[#a1a1a6]">
            Each uploaded scene passes through deterministic preprocessing, GPU inference on Modal, and pixel-level post-processing.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Layers,
              title: "RGB preprocessing",
              body: "Uploaded images are converted to RGB, resized to 512 × 512, and normalized with ImageNet channel statistics.",
            },
            {
              icon: Cpu,
              title: "ResNet18UNet inference",
              body: "A scale-to-zero Modal GPU container loads the trained checkpoint once on boot and predicts logits across seven classes.",
            },
            {
              icon: BarChart3,
              title: "Area distribution",
              body: "Logits are upsampled back to original resolution, colored with the LoveDA palette, and summed over valid pixels.",
            },
          ].map((item) => (
            <Card key={item.title} className="p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[rgba(237,237,237,0.08)] bg-[#232325] text-[#a1a1a6]">
                <item.icon className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <h3 className="mt-4 text-[15px] font-medium text-[#ededed]">{item.title}</h3>
              <p className="mt-1.5 text-[14px] leading-6 text-[#a1a1a6]">{item.body}</p>
            </Card>
          ))}
        </div>

        <Card className="mt-10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-medium text-[#ededed]">LoveDA land-use palette</h3>
              <p className="mt-1 text-[13px] text-[#a1a1a6]">
                Seven semantic classes returned by the API; ignore index 7 is excluded from percentages.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {LOVEDA_CLASSES.map((cls) => (
                <div
                  key={cls.id}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[rgba(237,237,237,0.08)] bg-[#141415] px-3 py-1.5"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-[2px]"
                    style={{ backgroundColor: cls.color }}
                  />
                  <span className="text-[13px] text-[#ededed]">{cls.name}</span>
                  <span className="font-mono text-[11px] text-[#85858b]">{cls.color}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
