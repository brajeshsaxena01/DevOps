"use client";

import { RoundedBoxGeometry } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import * as THREE from "three";
import { COLORS, MONITOR_X } from "./layout";
import { useSurfaces } from "./surfaces";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime; uniform float uSeed; uniform vec3 uColor; varying vec2 vUv;
  float wave(float x) {
    return 0.45 + 0.13 * sin(x * 5.0 + uSeed) + 0.08 * sin(x * 13.0 + uSeed * 2.7) + 0.04 * sin(x * 29.0);
  }
  void main() {
    float y = wave(vUv.x * 1.6 + uTime * 0.12);
    float line = smoothstep(0.02, 0.006, abs(vUv.y - y));
    float area = step(vUv.y, y) * vUv.y * 0.3;
    vec2 grid = abs(fract(vUv * vec2(8.0, 5.0)) - 0.5);
    float lines = smoothstep(0.485, 0.5, max(grid.x, grid.y)) * 0.1;
    vec3 color = mix(vec3(0.008, 0.022, 0.055), uColor, clamp(line + area + lines, 0.0, 1.0));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const screens = [
  { z: 0, y: 2.9, x: 0, width: 5, height: 2.8, color: COLORS.network, seed: 1 },
  { z: -4.2, y: 2.4, x: -0.9, width: 2.8, height: 1.7, color: COLORS.cloud, seed: 4 },
  { z: 4.2, y: 2.4, x: -0.9, width: 2.8, height: 1.7, color: COLORS.automation, seed: 7 },
];

function Screen({ x, y, z, width, height, color, seed, paused }: (typeof screens)[number] & { paused: RefObject<boolean> }) {
  const { shell } = useSurfaces();
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSeed: { value: seed }, uColor: { value: new THREE.Color(color) } }),
    [color, seed],
  );
  useFrame((_, delta) => {
    if (material.current && !paused.current) material.current.uniforms.uTime.value += delta;
  });
  const stand = y - height / 2 + 0.45;
  return (
    <group position={[x, y, z]} rotation-y={-Math.PI / 2 - z * 0.09}>
      <mesh position-z={-0.09} castShadow>
        <RoundedBoxGeometry args={[width + 0.18, height + 0.18, 0.16]} radius={0.05} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      <mesh position={[0, -height / 2 - stand / 2, -0.14]} castShadow>
        <boxGeometry args={[0.26, stand, 0.12]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh position={[0, -height / 2 - stand + 0.04, -0.1]}>
        <boxGeometry args={[width * 0.4, 0.08, 0.9]} />
        <meshStandardMaterial {...shell} />
      </mesh>
    </group>
  );
}

export function Screens({ paused }: { paused: RefObject<boolean> }) {
  return (
    <group position-x={MONITOR_X}>
      {screens.map((screen) => (
        <Screen key={screen.seed} {...screen} paused={paused} />
      ))}
    </group>
  );
}
