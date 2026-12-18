"use client";

import { RoundedBoxGeometry } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ALB_X, COLORS, GATE_X, PIPELINE_X, rackPositions, ZONES } from "./layout";
import { useSurfaces } from "./surfaces";
import { rackFront, switchFront } from "./textures";

/** A thin strip of light set into a surface. */
function Strip({ at, size, color }: { at: THREE.Vector3Tuple; size: THREE.Vector3Tuple; color: string }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

const RACK: THREE.Vector3Tuple = [1.5, 2.3, 1.2];

function Racks({ variant }: { variant: number }) {
  const { cabinet } = useSurfaces();
  const positions = useMemo(() => rackPositions.filter((_, i) => i % 2 === variant), [variant]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const [front, glow] = useMemo(() => [rackFront(variant), rackFront(variant, true)], [variant]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    positions.forEach((at, i) => mesh.setMatrixAt(i, matrix.makeTranslation(...at)));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions]);

  // Face order of a box is +x, -x, +y, -y, +z, -z. Traffic arrives at -x.
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]} castShadow receiveShadow>
      <boxGeometry args={RACK} />
      {[0, 2, 3, 4, 5].map((face) => (
        <meshStandardMaterial key={face} attach={`material-${face}`} {...cabinet} />
      ))}
      <meshStandardMaterial
        attach="material-1"
        map={front}
        metalness={0.5}
        roughness={0.45}
        emissive="#ffffff"
        emissiveMap={glow}
        emissiveIntensity={3.4}
      />
    </instancedMesh>
  );
}

export function Servers() {
  return (
    <>
      <Racks variant={0} />
      <Racks variant={1} />
    </>
  );
}

/** A platform with a lit edge. */
function Platform({ at, size, color }: { at: THREE.Vector3Tuple; size: THREE.Vector3Tuple; color: string }) {
  const { platform } = useSurfaces();
  const [w, h, d] = size;
  return (
    <group position={at}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={platform} metalness={0.3} roughness={0.4} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Strip at={[0, h / 2 - 0.02, (side * d) / 2]} size={[w, 0.03, 0.03]} color={color} />
          <Strip at={[(side * w) / 2, h / 2 - 0.02, 0]} size={[0.03, 0.03, d]} color={color} />
        </group>
      ))}
    </group>
  );
}

/** The platforms that carry the servers above the water. */
export function Ground() {
  return (
    <>
      <Platform at={[2.8, -0.28, 0]} size={[15, 0.32, 14.5]} color={COLORS.network} />
      {ZONES.map((z) => (
        <Platform key={z} at={[5, 0, z]} size={[9.2, 0.24, 5.6]} color={COLORS.automation} />
      ))}
    </>
  );
}

/** A scanner arch in the traffic's path: the API gateway with its WAF rules. */
export function Gateway() {
  const { cabinet, frame } = useSurfaces();
  return (
    <group position={[GATE_X, 0, 0]}>
      {[-2.15, 2.15].map((z) => (
        <group key={z} position-z={z}>
          <mesh position-y={1.75} castShadow>
            <RoundedBoxGeometry args={[1, 4.4, 0.7]} radius={0.09} />
            <meshStandardMaterial {...frame} />
          </mesh>
          <mesh position={[-0.51, 1.75, 0]}>
            <boxGeometry args={[0.02, 3.6, 0.36]} />
            <meshStandardMaterial color="#080b12" metalness={0.2} roughness={0.15} />
          </mesh>
          {[0.4, 0.9, 1.4, 1.9, 2.4, 2.9].map((y) => (
            <Strip key={y} at={[-0.525, y, 0]} size={[0.01, 0.07, 0.2]} color={COLORS.network} />
          ))}
        </group>
      ))}
      <mesh position-y={3.98} castShadow>
        <RoundedBoxGeometry args={[1.15, 0.65, 5.1]} radius={0.1} />
        <meshStandardMaterial {...frame} />
      </mesh>
      <mesh position-y={-0.32} receiveShadow>
        <boxGeometry args={[1.8, 0.26, 5.4]} />
        <meshStandardMaterial {...cabinet} />
      </mesh>
      <Strip at={[-0.3, 3.63, 0]} size={[0.06, 0.03, 3.5]} color={COLORS.network} />
      {[-1.78, 1.78].map((z) => (
        <Strip key={z} at={[-0.3, 1.75, z]} size={[0.06, 3.7, 0.03]} color={COLORS.network} />
      ))}
      <mesh position-y={1.75} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[3.55, 3.75]} />
        <meshBasicMaterial color={COLORS.network} transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function LoadBalancer() {
  const { frame } = useSurfaces();
  const [front, glow] = useMemo(() => [switchFront(), switchFront(true)], []);
  return (
    <group position={[ALB_X, 0.42, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.05, 11.4]} />
        {[0, 2, 3, 4, 5].map((face) => (
          <meshStandardMaterial key={face} attach={`material-${face}`} {...frame} />
        ))}
        <meshStandardMaterial
          attach="material-1"
          map={front}
          metalness={0.5}
          roughness={0.4}
          emissive="#ffffff"
          emissiveMap={glow}
          emissiveIntensity={2.4}
        />
      </mesh>
      <Strip at={[-0.7, 0.535, 0]} size={[0.04, 0.02, 11.2]} color={COLORS.network} />
      <Strip at={[0.7, 0.535, 0]} size={[0.04, 0.02, 11.2]} color={COLORS.network} />
    </group>
  );
}

/** Deployment path: three checkpoints above a rail that carries the containers. */
export function Pipeline() {
  const { cabinet, frame } = useSurfaces();
  return (
    <group position={[PIPELINE_X, 1.2, 0]}>
      {[-9.4, -12, -14.6].map((z) => (
        <group key={z} position-z={z}>
          <mesh castShadow>
            <torusGeometry args={[1.12, 0.13, 14, 56]} />
            <meshStandardMaterial {...frame} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.98, 0.022, 8, 56]} />
            <meshBasicMaterial color={COLORS.automation} toneMapped={false} />
          </mesh>
          <mesh position-y={-1.4}>
            <boxGeometry args={[0.5, 0.5, 0.4]} />
            <meshStandardMaterial {...cabinet} />
          </mesh>
        </group>
      ))}
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, -0.42, -13]}>
          <boxGeometry args={[0.06, 0.06, 11]} />
          <meshStandardMaterial {...frame} />
        </mesh>
      ))}
    </group>
  );
}
