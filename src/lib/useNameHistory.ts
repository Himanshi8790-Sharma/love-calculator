"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "LoveMatch_name_history";
const MAX_HISTORY_ITEMS = 10;

function readStoredHistory(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function writeStoredHistory(items: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}

/** Persist and manage previously entered names in browser localStorage. */
export function useNameHistory() {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    setHistory(readStoredHistory());
  }, []);

  const saveNames = useCallback((...rawNames: string[]) => {
    setHistory((prev) => {
      const base = prev.length > 0 ? prev : readStoredHistory();
      const next = [...base];

      for (const raw of rawNames) {
        const cleaned = raw.trim().replace(/\s+/g, " ");
        if (cleaned.length < 2) continue;

        const existingIndex = next.findIndex(
          (entry) => entry.toLowerCase() === cleaned.toLowerCase(),
        );
        if (existingIndex !== -1) {
          next.splice(existingIndex, 1);
        }
        next.unshift(cleaned);
      }

      const trimmed = next.slice(0, MAX_HISTORY_ITEMS);
      writeStoredHistory(trimmed);
      return trimmed;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  return {
    history,
    saveNames,
    clearHistory,
  };
}
