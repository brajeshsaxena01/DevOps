import { createContext, useContext } from "react";
import type { Theme } from "@/lib/display";

/** Materials and light for each theme: a bright evening and full daylight. */
export const surfaces = {
  dark: {
    cabinet: { color: "#56647f", metalness: 0.3, roughness: 0.46 },
    frame: { color: "#8c9ab2", metalness: 0.4, roughness: 0.34 },
    platform: "#3d4c69",
    shell: { color: "#3a4762", metalness: 0.6, roughness: 0.34 },
    traffic: "#22d3ff",
    rejected: "#ff7a90",
    fog: "#13213c",
    sky: { top: "#d5e4ff", ground: "#2b4a70", intensity: 3.4 },
    sun: 5.2,
    water: { deep: "#0b3557", shallow: "#1a6d94", sky: "#5f93c4", glint: "#bdeeff", glow: 1 },
  },
  light: {
    cabinet: { color: "#8fa0b8", metalness: 0.25, roughness: 0.48 },
    frame: { color: "#e6edf6", metalness: 0.2, roughness: 0.36 },
    platform: "#c3d2e4",
    shell: { color: "#56657f", metalness: 0.5, roughness: 0.36 },
    traffic: "#0074c8",
    rejected: "#e11d48",
    fog: "#eaf3fb",
    sky: { top: "#ffffff", ground: "#b9dcf2", intensity: 3.2 },
    sun: 4.2,
    water: { deep: "#3f9fcf", shallow: "#8fd3ee", sky: "#eef8ff", glint: "#ffffff", glow: 0.35 },
  },
} satisfies Record<Theme, object>;

export const SurfaceContext = createContext<Theme>("dark");
export const useSurfaces = () => surfaces[useContext(SurfaceContext)];
