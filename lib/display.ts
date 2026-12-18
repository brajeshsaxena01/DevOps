import { useSyncExternalStore } from "react";

/**
 * Theme and motion live as data attributes on <html>, so CSS can use them
 * directly. These hooks let components follow the same values.
 */
export type Theme = "dark" | "light";

const CHANGED = "displaychange";
const barColors: Record<Theme, string> = { dark: "#13213c", light: "#eaf3fb" };

const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
};
const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const readPaused = () => document.documentElement.dataset.motion === "paused";

export const useTheme = () => useSyncExternalStore<Theme>(subscribe, readTheme, () => "dark");
export const usePaused = () => useSyncExternalStore(subscribe, readPaused, () => false);

export function setTheme(theme: Theme) {
  const apply = () => {
    document.documentElement.dataset.theme = theme;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", barColors[theme]);
    window.dispatchEvent(new Event(CHANGED));
  };
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private browsing can refuse storage; the theme still changes for this visit.
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !reduced) document.startViewTransition(apply);
  else apply();
}

export function setPaused(paused: boolean) {
  if (paused) document.documentElement.dataset.motion = "paused";
  else delete document.documentElement.dataset.motion;
  window.dispatchEvent(new Event(CHANGED));
}
