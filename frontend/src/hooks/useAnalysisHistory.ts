import { useCallback, useEffect, useState } from "react";
import type { AnalysisRecord } from "@/types/segmentation";

const STORAGE_KEY = "geodetect_ai_analysis_history_v1";
const MAX_STORED_RECORDS = 6;

function readStoredHistory(): AnalysisRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

function writeStoredHistory(records: AnalysisRecord[]): void {
  let candidate = records.slice(0, MAX_STORED_RECORDS);
  while (candidate.length > 0) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(candidate));
      return;
    } catch {
      // Trim oldest record if base64 PNG payloads exceed browser quota
      candidate = candidate.slice(0, candidate.length - 1);
    }
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}

export function useAnalysisHistory() {
  const [history, setHistory] = useState<AnalysisRecord[]>(() => readStoredHistory());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const initial = readStoredHistory();
    return initial[0]?.id ?? null;
  });

  useEffect(() => {
    writeStoredHistory(history);
  }, [history]);

  const addRecord = useCallback((record: AnalysisRecord) => {
    setHistory((prev) => [record, ...prev.filter((item) => item.id !== record.id)].slice(0, MAX_STORED_RECORDS));
    setActiveId(record.id);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setActiveId(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const activeRecord = history.find((item) => item.id === activeId) ?? history[0] ?? null;

  return {
    history,
    activeRecord,
    setActiveId,
    addRecord,
    clearHistory,
  };
}
