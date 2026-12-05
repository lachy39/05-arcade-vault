import type { SavedScore } from "./scores";

export interface User {
  name: string;
}

export const USER_KEY = "av:v1:user";
export const SCORES_KEY = "av:v1:scores";

// Evento propio para avisar a esta pestaña; el evento nativo "storage" solo llega a las demás.
export const CHANGE_EVENT = "av:storage";

function getStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Devuelve el JSON crudo de una clave, o null si no existe o el almacenamiento falla. */
export function readRaw(key: string): string | null {
  try {
    return getStore()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return v && typeof v.name === "string" ? { name: v.name } : null;
  } catch {
    return null;
  }
}

export function parseScores(raw: string | null): SavedScore[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v.filter(
      (s): s is SavedScore =>
        s &&
        typeof s.game === "string" &&
        typeof s.name === "string" &&
        typeof s.score === "number" &&
        typeof s.at === "number",
    );
  } catch {
    return [];
  }
}

export function writeUser(user: User | null): void {
  try {
    const store = getStore();
    if (!store) return;
    if (user) store.setItem(USER_KEY, JSON.stringify(user));
    else store.removeItem(USER_KEY);
  } catch {
    // almacenamiento bloqueado: la sesión solo vive en memoria
  }
}

export function appendScore(score: SavedScore): void {
  try {
    const store = getStore();
    if (!store) return;
    const all = parseScores(store.getItem(SCORES_KEY));
    all.push(score);
    store.setItem(SCORES_KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // almacenamiento bloqueado: la puntuación no se persiste
  }
}
