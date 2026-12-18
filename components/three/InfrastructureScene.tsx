"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Theme } from "@/lib/display";
import { CameraRig } from "./CameraRig";
import { Gateway, Ground, LoadBalancer, Pipeline, Servers } from "./Hardware";
import { ALB_X, COLORS, GATE_X, MONITOR_X, PIPELINE_X } from "./layout";
import { Packets } from "./Packets";
import { Screens } from "./Screens";
import { SurfaceContext, surfaces } from "./surfaces";
import { Water } from "./Water";

/** Key light with shadows. Nothing that casts one moves, so they are drawn once. */
function Sun({ intensity }: { intensity: number }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl]);
  return (
    <directionalLight
      position={[-12, 19, 9]}
      intensity={intensity}
      color="#dfeaff"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0006}
      shadow-normalBias={0.03}
    >
      <orthographicCamera attach="shadow-camera" args={[-20, 20, 16, -16, 1, 60]} />
    </directionalLight>
  );
}

const labels: { text: string; at: THREE.Vector3Tuple }[] = [
  { text: "API Gateway + WAF", at: [GATE_X, 5.3, 0] },
  { text: "Load balancer", at: [ALB_X, 2, -4.6] },
  { text: "EC2 servers", at: [5.2, 3.3, 3.1] },
  { text: "CI/CD", at: [PIPELINE_X, 3.1, -12] },
  { text: "Monitoring", at: [MONITOR_X, 5.1, 0] },
];

type LabelElements = RefObject<(HTMLSpanElement | null)[]>;

/** Places the HTML labels over the scene. They belong to the overview and fade as the flight begins. */
function LabelTracker({ stop, elements }: { stop: RefObject<number>; elements: LabelElements }) {
  const point = useMemo(() => new THREE.Vector3(), []);
  const hidden = useRef(false);
  useFrame(({ camera, size }) => {
    const opacity = THREE.MathUtils.clamp(1 - stop.current * 3.5, 0, 1);
    if (opacity === 0 && hidden.current) return;
    hidden.current = opacity === 0;
    elements.current.forEach((element, i) => {
      if (!element) return;
      point.set(...labels[i].at).project(camera);
      const x = (point.x * 0.5 + 0.5) * size.width;
      const y = (0.5 - point.y * 0.5) * size.height;
      // A label that would be cut off by the edge of the screen is left out.
      const half = element.offsetWidth / 2;
      element.style.opacity = x - half < 4 || x + half > size.width - 4 ? "0" : String(opacity);
      element.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  });
  return null;
}

/** Compiles the materials in the background before the first frame, so starting the scene doesn't freeze the page. */
function Warmup({ onCompiled }: { onCompiled: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let active = true;
    const finish = () => {
      if (active) onCompiled();
    };
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    gl.compileAsync(scene, camera).then(finish, finish);
    return () => {
      active = false;
    };
  }, [gl, scene, camera, onCompiled]);
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

function ContextLoss({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

type Props = {
  theme: Theme;
  /** Position on the tour: 0 is the overview, 1 to 4 are the caption stops. */
  stop: RefObject<number>;
  paused: RefObject<boolean>;
  visible: boolean;
  onReady: () => void;
  onLost: () => void;
};

export default function InfrastructureScene({ theme, stop, paused, visible, onReady, onLost }: Props) {
  const [dpr, setDpr] = useState(1.25);
  const [compiled, setCompiled] = useState(false);
  const [onCompiled] = useState(() => () => setCompiled(true));
  const labelElements: LabelElements = useRef([]);
  const { fog, sky, sun } = surfaces[theme];

  return (
    <>
      <Canvas
        shadows="percentage"
        dpr={[1, dpr]}
        frameloop={visible && compiled ? "always" : "never"}
        camera={{ fov: 38, near: 0.1, far: 110 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} flipflops={2} onFallback={() => setDpr(1)} />
        <fog attach="fog" args={[fog, 40, 84]} />
        <hemisphereLight args={[sky.top, sky.ground, sky.intensity]} />
        <Sun intensity={sun} />
        <pointLight position={[GATE_X - 3.5, 3.2, 0]} intensity={8} distance={16} color={COLORS.network} />
        <pointLight position={[-0.4, 3.4, 0]} intensity={34} distance={13} color={COLORS.cloud} />
        <pointLight position={[PIPELINE_X, 5, -10]} intensity={60} distance={15} color={COLORS.automation} />
        <pointLight position={[MONITOR_X - 2.5, 3, 0]} intensity={14} distance={10} color={COLORS.network} />

        <SurfaceContext value={theme}>
          <Water paused={paused} />
          <Ground />
          <Gateway />
          <LoadBalancer />
          <Servers />
          <Pipeline />
          <Screens paused={paused} />
          <Packets paused={paused} />
        </SurfaceContext>
        <CameraRig stop={stop} />
        <LabelTracker stop={stop} elements={labelElements} />
        <Warmup onCompiled={onCompiled} />
        <Ready onReady={onReady} />
        <ContextLoss onLost={onLost} />
      </Canvas>
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        {labels.map(({ text }, i) => (
          <span
            key={text}
            ref={(element) => {
              labelElements.current[i] = element;
            }}
            className="absolute left-0 top-0 whitespace-nowrap rounded bg-graphite/85 px-2 py-0.5 font-mono text-[11px] text-ink opacity-0 sm:text-xs"
          >
            {text}
          </span>
        ))}
      </div>
    </>
  );
}
