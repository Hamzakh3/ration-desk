/**
 * The only place that saves and loads data (localStorage).
 * Every function checks `typeof window` first, so it is safe on the server.
 */
import type { DeskData } from "@/lib/ration-desk";

const KEY = "ration-desk";

/** Loads the saved desk data, or undefined if there is none or it cannot be read. */
export function loadDesk(): DeskData | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const text = window.localStorage.getItem(KEY);
    return text === null ? undefined : (JSON.parse(text) as DeskData);
  } catch {
    return undefined;
  }
}

/** Saves the desk data. */
export function saveDesk(data: DeskData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
}
