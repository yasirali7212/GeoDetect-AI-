import type { HealthResponse, PredictionResponse } from "@/types/segmentation";

const HEALTH_TIMEOUT_MS = 20_000;
const PREDICT_TIMEOUT_MS = 120_000;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return (raw ?? "").trim().replace(/\/+$/, "");
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(
        "Request timed out while waiting for the Modal GPU container. If the container was scaled to zero, retry in a few seconds.",
        408,
      );
    }
    throw new ApiError(
      "Could not reach the segmentation API. Verify VITE_API_BASE_URL and confirm the Modal endpoint is deployed and allowing this origin.",
    );
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { detail?: string; message?: string };
    if (typeof payload.detail === "string" && payload.detail.trim()) {
      return payload.detail;
    }
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message;
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return `API request failed with status ${response.status}.`;
}

export async function checkApiHealth(): Promise<HealthResponse> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError("VITE_API_BASE_URL is not configured.");
  }

  const response = await fetchWithTimeout(
    `${baseUrl}/health`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
    },
    HEALTH_TIMEOUT_MS,
  );

  if (!response.ok) {
    const detail = await parseErrorDetail(response);
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as HealthResponse;
}

export async function predictSegmentation(
  file: File,
  overlayAlpha = 0.48,
): Promise<PredictionResponse> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiError(
      "VITE_API_BASE_URL is not set. Add your Modal API URL to frontend/.env and restart the dev server.",
    );
  }

  const formData = new FormData();
  formData.append("file", file);

  const clampedAlpha = Math.max(0, Math.min(1, overlayAlpha));
  const response = await fetchWithTimeout(
    `${baseUrl}/predict?overlay_alpha=${clampedAlpha.toFixed(2)}`,
    {
      method: "POST",
      body: formData,
    },
    PREDICT_TIMEOUT_MS,
  );

  if (!response.ok) {
    const detail = await parseErrorDetail(response);
    throw new ApiError(detail, response.status);
  }

  const data = (await response.json()) as PredictionResponse;
  if (!data.success || !data.segmentation_image || !data.overlay_image) {
    throw new ApiError("Received an incomplete prediction payload from the API.");
  }

  return data;
}
