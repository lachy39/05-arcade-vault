"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CHANGE_EVENT, SCORES_KEY, parseScores, readRaw } from "@/lib/storage";
import type { SavedScore } from "@/lib/scores";

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SCORES_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const getSnapshot = () => readRaw(SCORES_KEY);
const getServerSnapshot = () => null;

/** Puntuaciones guardadas en localStorage. En servidor y en la primera hidratación: []. */
export function useSavedScores(): SavedScore[] {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseScores(raw), [raw]);
}
