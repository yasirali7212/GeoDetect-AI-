import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { DropzonePanel } from "@/components/upload/DropzonePanel";
import { ApiError, predictSegmentation } from "@/services/api";
import { validateImageFile } from "@/utils/validation";
import type { AnalysisRecord } from "@/types/segmentation";
import type { ApiStatus } from "@/hooks/useApiHealth";

interface AnalyzePageProps {
  apiStatus: ApiStatus;
  onAnalysisComplete: (record: AnalysisRecord) => void;
}

export function AnalyzePage({ apiStatus, onAnalysisComplete }: AnalyzePageProps) {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [overlayAlpha, setOverlayAlpha] = useState(0.48);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(file: File) {
    setApiError(null);
    const check = validateImageFile(file);
    if (!check.valid) {
      setValidationError(check.error ?? "Invalid image file.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setValidationError(null);
    setImageDimensions(null);

    const probe = new Image();
    probe.onload = () => {
      if (probe.naturalWidth < 16 || probe.naturalHeight < 16) {
        setValidationError("Image dimensions must be at least 16 × 16 pixels.");
      } else {
        setImageDimensions({ width: probe.naturalWidth, height: probe.naturalHeight });
      }
    };
    probe.onerror = () => {
      setValidationError("Unable to render image preview. Choose a valid PNG, JPEG, or WEBP file.");
    };
    probe.src = objectUrl;
  }

  function handleClearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageDimensions(null);
    setValidationError(null);
    setApiError(null);
  }

  async function handleLoadSample(sampleUrl: string, filename: string) {
    setIsLoadingSample(true);
    setApiError(null);
    try {
      const response = await fetch(sampleUrl);
      if (!response.ok) {
        throw new Error("Could not load sample image.");
      }
      const blob = await response.blob();
      const file = new File([blob], filename, { type: "image/png" });
      handleFileSelect(file);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : "Failed to load sample image.");
    } finally {
      setIsLoadingSample(false);
    }
  }

  async function handleAnalyze() {
    if (!selectedFile || validationError) return;
    setIsSubmitting(true);
    setApiError(null);

    try {
      const prediction = await predictSegmentation(selectedFile, overlayAlpha);
      const record: AnalysisRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        fileName: selectedFile.name,
        fileSizeBytes: selectedFile.size,
        analyzedAt: new Date().toISOString(),
        overlayAlpha,
        result: prediction,
      };
      onAnalysisComplete(record);
      navigate("/results");
    } catch (err) {
      if (err instanceof ApiError) {
        setApiError(err.message);
      } else {
        setApiError("Unexpected error while communicating with the Modal segmentation API.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1080px] space-y-6 px-6 py-8 animate-enter">
      <div>
        <h1 className="text-[28px] font-medium tracking-[-0.02em] text-[#ededed]">
          Analyze satellite imagery
        </h1>
        <p className="mt-1 text-[14px] text-[#a1a1a6]">
          Upload an RGB overhead image to send it to the Modal GPU endpoint for ResNet18UNet segmentation.
        </p>
      </div>

      {apiStatus === "unconfigured" ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[rgba(245,166,35,0.3)] bg-[rgba(245,166,35,0.08)] px-4 py-3 text-[13px] text-[#ededed]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f5a623]" strokeWidth={1.5} />
          <span>
            VITE_API_BASE_URL is not configured. Set it in <code className="font-mono">frontend/.env</code> or Netlify environment variables before running inference.
          </span>
        </div>
      ) : null}

      <DropzonePanel
        selectedFile={selectedFile}
        previewUrl={previewUrl}
        imageDimensions={imageDimensions}
        validationError={validationError}
        isLoadingSample={isLoadingSample}
        onFileSelect={handleFileSelect}
        onClearFile={handleClearFile}
        onLoadSample={handleLoadSample}
      />

      <Card>
        <CardHeader>
          <div>
            <h2 className="text-[15px] font-medium text-[#ededed]">Inference parameters</h2>
            <p className="text-[12px] text-[#85858b]">
              Input is automatically converted to RGB and resized to 512 × 512 during inference.
            </p>
          </div>
        </CardHeader>

        <CardBody className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <label htmlFor="overlay-alpha" className="text-[13px] text-[#a1a1a6]">
              Overlay opacity
            </label>
            <input
              id="overlay-alpha"
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={overlayAlpha}
              onChange={(e) => setOverlayAlpha(Number(e.target.value))}
              className="h-1.5 w-40 accent-[#38bdf8]"
            />
            <span className="w-12 font-mono text-[13px] text-[#ededed] tabular-nums">
              {Math.round(overlayAlpha * 100)}%
            </span>
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={!selectedFile || Boolean(validationError) || isSubmitting}
            onClick={handleAnalyze}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                Running Modal GPU inference...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" strokeWidth={1.5} />
                Analyze image
              </>
            )}
          </Button>
        </CardBody>
      </Card>

      {isSubmitting ? (
        <p className="text-[13px] text-[#85858b]">
          Sending image to Modal. If the GPU container scaled to zero after idle time, cold startup typically completes within 15–30 seconds.
        </p>
      ) : null}

      {apiError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[rgba(229,72,77,0.3)] bg-[rgba(229,72,77,0.08)] px-4 py-3 text-[13px] text-[#ededed]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e5484d]" strokeWidth={1.5} />
          <span>{apiError}</span>
        </div>
      ) : null}
    </div>
  );
}
