import { useRef, useState } from "react";
import { Upload, Image as ImageIcon, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { formatBytes } from "@/utils/formatters";

interface DropzonePanelProps {
  selectedFile: File | null;
  previewUrl: string | null;
  imageDimensions: { width: number; height: number } | null;
  validationError: string | null;
  isLoadingSample: boolean;
  onFileSelect: (file: File) => void;
  onClearFile: () => void;
  onLoadSample: (sampleUrl: string, filename: string) => void;
}

export function DropzonePanel({
  selectedFile,
  previewUrl,
  imageDimensions,
  validationError,
  isLoadingSample,
  onFileSelect,
  onClearFile,
  onLoadSample,
}: DropzonePanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    onFileSelect(files[0]);
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "relative rounded-[14px] border border-dashed p-6 transition-[border-color,background-color] duration-150 ease-instrument",
          isDragging
            ? "border-[#38bdf8] bg-[rgba(56,189,248,0.06)]"
            : "border-[rgba(237,237,237,0.14)] bg-[#19191b]",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.tif,.tiff,.bmp,image/png,image/jpeg,image/webp,image/tiff,image/bmp"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {!selectedFile || !previewUrl ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[rgba(237,237,237,0.08)] bg-[#232325] text-[#a1a1a6]">
              <Upload className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </div>
            <p className="mt-4 text-[15px] font-medium text-[#ededed]">
              Drop a satellite or aerial image here
            </p>
            <p className="mt-1.5 text-[13px] text-[#a1a1a6]">
              PNG, JPEG, WEBP, TIFF, or BMP up to 15 MB. Converted to RGB and resized to 512 × 512 during inference.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button variant="primary" size="md" onClick={() => inputRef.current?.click()}>
                Browse files
              </Button>
              <Button
                variant="secondary"
                size="md"
                disabled={isLoadingSample}
                onClick={() =>
                  onLoadSample("/examples/loveda_urban_sample_original.png", "loveda_urban_sample.png")
                }
              >
                Use LoveDA urban sample
              </Button>
              <Button
                variant="secondary"
                size="md"
                disabled={isLoadingSample}
                onClick={() =>
                  onLoadSample("/examples/loveda_rural_sample_original.png", "loveda_rural_sample.png")
                }
              >
                Use LoveDA rural sample
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_280px] items-start">
            <div className="relative overflow-hidden rounded-[10px] border border-[rgba(237,237,237,0.08)] bg-[#0f0f10]">
              <img
                src={previewUrl}
                alt={`Preview of ${selectedFile.name}`}
                className="max-h-[420px] w-full object-contain"
              />
            </div>

            <div className="space-y-4 rounded-[10px] border border-[rgba(237,237,237,0.08)] bg-[#141415] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ImageIcon className="h-4 w-4 shrink-0 text-[#85858b]" strokeWidth={1.5} />
                  <span className="truncate text-[14px] font-medium text-[#ededed]">
                    {selectedFile.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClearFile}
                  aria-label="Remove selected image"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[#85858b] hover:bg-[#232325] hover:text-[#ededed]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <dl className="space-y-2.5 border-t border-[rgba(237,237,237,0.08)] pt-3 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#85858b]">File size</dt>
                  <dd className="font-mono text-[#ededed] tabular-nums">
                    {formatBytes(selectedFile.size)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#85858b]">Original resolution</dt>
                  <dd className="font-mono text-[#ededed] tabular-nums">
                    {imageDimensions
                      ? `${imageDimensions.width} × ${imageDimensions.height}`
                      : "Reading..."}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#85858b]">Model input</dt>
                  <dd className="font-mono text-[#a1a1a6] tabular-nums">512 × 512 RGB</dd>
                </div>
              </dl>

              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => inputRef.current?.click()}
              >
                Choose another file
              </Button>
            </div>
          </div>
        )}
      </div>

      {validationError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-[rgba(229,72,77,0.28)] bg-[rgba(229,72,77,0.08)] px-4 py-3 text-[13px] text-[#ededed]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e5484d]" strokeWidth={1.5} />
          <span>{validationError}</span>
        </div>
      ) : null}
    </div>
  );
}
