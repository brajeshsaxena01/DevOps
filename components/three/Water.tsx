"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ALB_X, COLORS, GATE_X, MONITOR_X, PIPELINE_X } from "./layout";
import { useSurfaces } from "./surfaces";

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.y += 0.05 * sin(world.x * 0.5 - uTime * 0.9) + 0.035 * sin(world.z * 0.7 + world.x * 0.2 - uTime * 0.7);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * A wide stream flowing in the direction of the traffic. The surface is a sum of
 * small waves; it reflects the sky, the sun and the coloured lights of the
 * hardware, and foams where it meets the platforms.
 */
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uSky;
  uniform vec3 uGlint;
  uniform float uGlow;
  uniform vec3 uSun;
  uniform vec3 uLampAt[4];
  uniform vec3 uLampColor[4];
  varying vec3 vWorld;

  float box(vec2 p, vec2 center, vec2 halfSize) {
    vec2 d = abs(p - center) - halfSize;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  }

  vec2 slope(vec2 p, float distanceToEye) {
    vec2 total = vec2(0.0);
    p += 0.4 * sin(p.yx * 0.55 + uTime * 0.35);
    float frequency = 0.8;
    float steepness = 0.085;
    for (int i = 0; i < 7; i++) {
      float angle = sin(float(i) * 2.4) * 1.15;
      vec2 direction = vec2(cos(angle), sin(angle));
      // Waves too fine to see from here would only shimmer.
      float visible = 1.0 / (1.0 + distanceToEye * frequency * 0.012);
      total += direction * steepness * visible * cos(dot(direction, p) * frequency - uTime * (0.9 + frequency * 0.42));
      frequency *= 1.62;
      steepness *= 0.93;
    }
    return total;
  }

  void main() {
    vec2 p = vWorld.xz;
    vec3 toEye = cameraPosition - vWorld;
    float eyeDistance = length(toEye);
    vec3 view = toEye / eyeDistance;

    float shore = min(box(p, vec2(2.8, 0.0), vec2(7.5, 7.25)), box(p, vec2(${GATE_X.toFixed(1)}, 0.0), vec2(0.9, 2.7)));
    float ring = sin(shore * 7.0 - uTime * 2.6) * exp(-max(shore, 0.0) * 1.1);

    vec2 tilt = slope(p, eyeDistance) + ring * 0.05;
    vec3 normal = normalize(vec3(-tilt.x, 1.0, -tilt.y));
    float facing = max(dot(normal, view), 0.0);
    float fresnel = 0.05 + 0.95 * pow(1.0 - facing, 4.0);
    vec3 bounce = reflect(-view, normal);

    float crest = smoothstep(-0.25, 0.3, tilt.x + tilt.y * 0.4);
    vec3 color = mix(uDeep, uShallow, crest * 0.75);
    color = mix(color, uSky, fresnel * (0.55 + 0.45 * clamp(bounce.y, 0.0, 1.0)));

    // Long streaks of light carried along by the current.
    float bend = sin(p.x * 0.31 - uTime * 0.4) * 1.9 + sin(p.x * 0.83 + p.y * 0.7 - uTime * 0.8) * 1.1;
    float streak = pow(max(sin(p.y * 1.9 + bend + tilt.x * 7.0), 0.0), 14.0);
    float patches = smoothstep(0.1, 0.9, sin(p.x * 0.42 - uTime * 0.5 + sin(p.y * 0.53) * 2.0) * sin(p.y * 0.61 + p.x * 0.17) + 0.35);
    color += uGlint * streak * patches * 0.2 / (1.0 + eyeDistance * 0.03);

    for (int i = 0; i < 4; i++) {
      vec3 toLamp = uLampAt[i] - vWorld;
      float lampDistance = length(toLamp);
      float mirror = pow(max(dot(bounce, toLamp / lampDistance), 0.0), 26.0);
      color += uLampColor[i] * uGlow * (mirror * 0.9 + 0.5 / (1.0 + lampDistance * lampDistance * 0.35));
    }
    color += uGlint * pow(max(dot(bounce, uSun), 0.0), 260.0) * 1.6;

    float foam = smoothstep(0.34, 0.0, abs(shore - 0.16 - 0.07 * sin(p.x * 2.3 + p.y * 1.9 - uTime * 1.5)));
    color = mix(color, uGlint, foam * 0.42 + max(ring, 0.0) * 0.08);

    // Fade out at a distance, so the scene has no hard edge.
    float alpha = 1.0 - smoothstep(20.0, 46.0, length(p - vec2(1.0, 0.0)));
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

const lamps: { at: THREE.Vector3Tuple; color: string }[] = [
  { at: [GATE_X, 2, 0], color: COLORS.network },
  { at: [ALB_X - 1.5, 1.6, 6], color: COLORS.cloud },
  { at: [PIPELINE_X, 2, -12], color: COLORS.automation },
  { at: [MONITOR_X, 2.9, 0], color: COLORS.network },
];

export function Water({ paused }: { paused: RefObject<boolean> }) {
  const { water } = useSurfaces();
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color() },
      uShallow: { value: new THREE.Color() },
      uSky: { value: new THREE.Color() },
      uGlint: { value: new THREE.Color() },
      uGlow: { value: 1 },
      uSun: { value: new THREE.Vector3(-12, 19, 9).normalize() },
      uLampAt: { value: lamps.map(({ at }) => new THREE.Vector3(...at)) },
      uLampColor: { value: lamps.map(({ color }) => new THREE.Color(color)) },
    }),
    [],
  );

  useEffect(() => {
    const current = material.current?.uniforms;
    if (!current) return;
    current.uDeep.value.set(water.deep);
    current.uShallow.value.set(water.shallow);
    current.uSky.value.set(water.sky);
    current.uGlint.value.set(water.glint);
    current.uGlow.value = water.glow;
  }, [water]);

  useFrame((_, delta) => {
    if (material.current && !paused.current) material.current.uniforms.uTime.value += Math.min(delta, 0.1);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.4}>
      <planeGeometry args={[100, 100, 90, 90]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} />
    </mesh>
  );
}
