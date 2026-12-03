import type { Draft } from "./types";

/** Client-only helpers: keeps the wizard state while the visitor moves between pages. */
const KEY = "mvt:draft:v2";

export function loadDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Draft) : {};
  } catch {
    return {};
  }
}

export function saveDraft(patch: Draft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...loadDraft(), ...patch }));
  } catch {
    /* storage unavailable (private mode): the wizard still works within the page */
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
