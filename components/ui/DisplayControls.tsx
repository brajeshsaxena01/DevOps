"use client";

import { Moon, Pause, Play, Sun } from "lucide-react";
import { setPaused, setTheme, usePaused, useTheme } from "@/lib/display";

const button =
  "grid size-11 place-items-center rounded-full border border-line bg-graphite/50 text-ink transition-colors hover:border-network hover:text-network";

/** Theme switch, and one control that stops all the moving water and traffic. */
export function DisplayControls() {
  const theme = useTheme();
  const paused = usePaused();
  const next = theme === "dark" ? "light" : "dark";
  const motionLabel = paused ? "Play animation" : "Pause animation";
  const MotionIcon = paused ? Play : Pause;
  const ThemeIcon = theme === "dark" ? Sun : Moon;
  return (
    <>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={motionLabel}
        title={motionLabel}
        className={`${button} motion-reduce:hidden`}
      >
        <MotionIcon aria-hidden className="size-[18px]" />
      </button>
      <button type="button" onClick={() => setTheme(next)} aria-label={`Use ${next} theme`} title={`Use ${next} theme`} className={button}>
        <ThemeIcon aria-hidden className="size-[18px]" />
      </button>
    </>
  );
}
