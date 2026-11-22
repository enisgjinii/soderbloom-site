/** localStorage helpers that never throw (private mode, blocked storage, SSR). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function readString(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function writeString(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const KEYS = {
  current: "aluma:current",
  saved: "aluma:saved",
  requests: "aluma:requests",
  theme: "aluma:theme",
} as const;

export interface SavedDesign {
  ref: string;
  name: string;
  code: string;
  savedAt: string;
  subtotal: number;
}
