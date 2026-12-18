"use client";

import { Component, lazy, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePaused, useTheme } from "@/lib/display";
import { whenIdle } from "@/lib/idle";
import { canRender3D } from "@/lib/webgl";

const InfrastructureScene = lazy(() => import("./InfrastructureScene"));

/** If the 3D code fails to load or crashes, the drawing stays on screen. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Like whenIdle, but first waits until the element is close to the screen. */
function whenNear(element: Element | null, run: () => void) {
  if (!element) return () => {};
  let cancelIdle = () => {};
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      cancelIdle = whenIdle(run);
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelIdle();
  };
}

/**
 * Pinned backdrop of the hero. Elements marked data-tour-stop drive the camera:
 * each stop is reached when the top of that element meets the top of the screen.
 */
export function HeroStage({ still }: { still: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef(0);
  const paused = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const theme = useTheme();
  const isPaused = usePaused();

  useEffect(() => {
    paused.current = isPaused;
  }, [isPaused]);

  const onReady = useCallback(() => setReady(true), []);
  const turnOff = useCallback(() => {
    setEnabled(false);
    setReady(false);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancel = () => {};
    const decide = () => {
      cancel();
      if (reduced.matches) turnOff();
      else cancel = whenNear(root.current, () => setEnabled(canRender3D()));
    };
    decide();
    reduced.addEventListener("change", decide);
    return () => {
      cancel();
      reduced.removeEventListener("change", decide);
    };
  }, [turnOff]);

  useEffect(() => {
    const element = root.current;
    if (!enabled || !element) return;
    const marks = [...document.querySelectorAll<HTMLElement>("[data-tour-stop]")];
    const measure = () => {
      const tops = marks.map((mark) => mark.getBoundingClientRect().top);
      const next = tops.findIndex((top) => top > 0);
      if (next === 0) stop.current = 0;
      else if (next === -1) stop.current = marks.length - 1;
      else stop.current = next - 1 - tops[next - 1] / (tops[next] - tops[next - 1]);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, [enabled]);

  return (
    <div ref={root} className="relative h-full w-full">
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : ""}`} aria-hidden={ready}>
        {still}
      </div>
      {enabled && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "" : "opacity-0"}`}>
          <SceneBoundary onError={turnOff}>
            <Suspense>
              <InfrastructureScene theme={theme} stop={stop} paused={paused} visible={visible} onReady={onReady} onLost={turnOff} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
