import { useCallback, useEffect, useState } from "react";
import { checkApiHealth, getApiBaseUrl } from "@/services/api";
import type { HealthResponse } from "@/types/segmentation";

export type ApiStatus = "checking" | "online" | "offline" | "unconfigured";

export interface UseApiHealthResult {
  status: ApiStatus;
  health: HealthResponse | null;
  error: string | null;
  apiBaseUrl: string;
  refresh: () => Promise<void>;
}

export function useApiHealth(): UseApiHealthResult {
  const apiBaseUrl = getApiBaseUrl();
  const [status, setStatus] = useState<ApiStatus>(apiBaseUrl ? "checking" : "unconfigured");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!apiBaseUrl) {
      setStatus("unconfigured");
      setHealth(null);
      setError("VITE_API_BASE_URL is not configured.");
      return;
    }

    setStatus("checking");
    setError(null);
    try {
      const data = await checkApiHealth();
      setHealth(data);
      setStatus(data.model_loaded ? "online" : "offline");
    } catch (err) {
      setHealth(null);
      setStatus("offline");
      setError(err instanceof Error ? err.message : "Health check failed.");
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, health, error, apiBaseUrl, refresh };
}
