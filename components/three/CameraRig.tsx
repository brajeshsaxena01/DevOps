"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/** One entry per stop: overview, gateway, load balancer, deployment, monitoring. */
const positions: THREE.Vector3Tuple[] = [
  [-13.5, 21.5, 33.5],
  [-18.4, 3, 4.2],
  [-8, 2.9, 0.3],
  [-0.5, 6, 2.6],
  [3.2, 5.8, 0.6],
];
const targets: THREE.Vector3Tuple[] = [
  [2.6, -2.6, -1],
  [-8.5, 1.8, 0],
  [0.5, 0.75, 0],
  [5, 0.9, -8.5],
  [12.5, 2.9, 0],
];

const curve = (list: THREE.Vector3Tuple[]) =>
  new THREE.CatmullRomCurve3(list.map((p) => new THREE.Vector3(...p)), false, "centripetal");

export function CameraRig({ stop }: { stop: RefObject<number> }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const path = useMemo(() => ({ position: curve(positions), target: curve(targets) }), []);
  const state = useRef({ stop: stop.current, x: 0, y: 0, pointerX: 0, pointerY: 0, target: new THREE.Vector3() });

  // Keep the scene clear of the text: to its right on wide screens, above it on narrow ones.
  useEffect(() => {
    const wide = width >= 1024;
    camera.fov = wide ? 38 : 62;
    camera.setViewOffset(width, height, wide ? -width * 0.235 : 0, wide ? 0 : height * 0.16, width, height);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const onMove = (event: PointerEvent) => {
      state.current.pointerX = event.clientX / window.innerWidth - 0.5;
      state.current.pointerY = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, rawDelta) => {
    const s = state.current;
    const delta = Math.min(rawDelta, 0.1);
    const { damp, smoothstep } = THREE.MathUtils;
    s.stop = damp(s.stop, stop.current, 5, delta);
    s.x = damp(s.x, s.pointerX, 3, delta);
    s.y = damp(s.y, s.pointerY, 3, delta);

    // Slow down near each stop, so the view is steady while its caption is read.
    const index = Math.min(Math.floor(s.stop), positions.length - 2);
    const eased = (index + smoothstep(s.stop - index, 0.05, 0.95)) / (positions.length - 1);
    path.position.getPoint(eased, camera.position);
    path.target.getPoint(eased, s.target);

    // Moving the camera around a fixed target shifts near objects more than far ones.
    const reach = camera.position.distanceTo(s.target) * 0.09;
    camera.lookAt(s.target);
    camera.translateX(s.x * reach);
    camera.translateY(-s.y * reach * 0.6);
    camera.lookAt(s.target);
  });

  return null;
}
