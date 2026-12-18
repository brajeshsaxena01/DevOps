"use client";

import { useEffect, useRef } from "react";
import { usePaused, useTheme } from "@/lib/display";
import { whenIdle } from "@/lib/idle";
import { canRender3D } from "@/lib/webgl";
import { fragmentShader, vertexShader } from "./shader";

const palettes = {
  dark: { base: [0.075, 0.129, 0.235], deep: [0.06, 0.2, 0.325], light: [0.31, 0.74, 0.92], strength: 0.27 },
  light: { base: [0.918, 0.953, 0.984], deep: [0.79, 0.895, 0.97], light: [1, 1, 1], strength: 0.95 },
};

/** Half resolution is enough for soft light, and costs a quarter of the work. */
const SCALE = 0.5;
const FRAME_MS = 1000 / 30;
const RIPPLES = 8;
const UNIFORMS = ["uSize", "uTime", "uScroll", "uBase", "uDeep", "uLight", "uStrength", "uRipples"] as const;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

type Settings = { theme: keyof typeof palettes; paused: boolean; dirty: boolean };

/** Starts drawing into the canvas. Returns a function that stops it, or null when the device can't. */
function runWater(canvas: HTMLCanvasElement, settings: { current: Settings }) {
  if (!canRender3D()) return null;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  const program = gl && createProgram(gl);
  if (!gl || !program) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const home = document.getElementById("home");
  const ripples = new Float32Array(RIPPLES * 3).fill(-100);
  let nextRipple = 0;
  let lastRipple = { x: 0, y: 0 };
  let time = 20;
  let previous = 0;
  let frame = 0;

  const markDirty = () => {
    settings.current.dirty = true;
  };
  const resize = () => {
    canvas.width = Math.ceil(window.innerWidth * SCALE);
    canvas.height = Math.ceil(window.innerHeight * SCALE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    markDirty();
  };
  const onPointer = ({ clientX: x, clientY: y, type }: PointerEvent) => {
    if (type === "pointermove" && Math.hypot(x - lastRipple.x, y - lastRipple.y) < 90) return;
    lastRipple = { x, y };
    ripples.set([x * SCALE, y * SCALE, time], nextRipple * 3);
    nextRipple = (nextRipple + 1) % RIPPLES;
  };
  /** The 3D scene has its own water, so this one rests while that fills the screen. */
  const covered = () => Boolean(home?.querySelector("canvas")) && (home?.getBoundingClientRect().bottom ?? 0) > window.innerHeight;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - previous < FRAME_MS - 2) return;
    const still = settings.current.paused || reduced.matches;
    const elapsed = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    if (!settings.current.dirty && (still || covered())) return;
    settings.current.dirty = false;
    if (!still) time += elapsed;
    const palette = palettes[settings.current.theme];
    gl.uniform2f(at.uSize, canvas.width, canvas.height);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uScroll, reduced.matches ? 0 : (window.scrollY * SCALE) / 420);
    gl.uniform3fv(at.uBase, palette.base);
    gl.uniform3fv(at.uDeep, palette.deep);
    gl.uniform3fv(at.uLight, palette.light);
    gl.uniform1f(at.uStrength, palette.strength);
    gl.uniform3fv(at.uRipples, ripples);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.style.opacity = "0";
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", markDirty);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("pointerdown", onPointer);
    canvas.removeEventListener("webglcontextlost", stop);
  };
  resize();
  canvas.style.opacity = "1";
  frame = requestAnimationFrame(draw);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", markDirty, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", stop);
  return stop;
}

/** Flowing water behind the whole page. The pointer leaves ripples. Without WebGL the plain background stays. */
export function WaterBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const paused = usePaused();
  const settings = useRef<Settings>({ theme, paused, dirty: true });

  useEffect(() => {
    settings.current = { theme, paused, dirty: true };
  }, [theme, paused]);

  useEffect(() => {
    let stop: (() => void) | null = null;
    const cancel = whenIdle(() => {
      if (ref.current) stop = runWater(ref.current, settings);
    });
    return () => {
      cancel();
      stop?.();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-1000"
    />
  );
}
