"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { corrugation } from "./textures";
import { useSurfaces } from "./surfaces";
import { ALB_X, COLORS, GATE_X, PIPELINE_X, rackPositions, ZONES } from "./layout";

const REQUESTS = 72;
const CONTAINERS = 7;

type Traveller = { curve: THREE.CurvePath<THREE.Vector3>; offset: number; speed: number; color: string };

function route(points: THREE.Vector3Tuple[]) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const list = points.map((p) => new THREE.Vector3(...p));
  list.slice(1).forEach((point, i) => path.add(new THREE.LineCurve3(list[i], point)));
  return path;
}

function requests(traffic: string, refused: string): Traveller[] {
  return Array.from({ length: REQUESTS }, (_, i) => {
    const lane = (((i * 0.618034) % 1) - 0.5) * 2.4;
    const height = 0.7 + ((i * 0.754878) % 1) * 1.7;
    const rejected = i % 6 === 0;
    const start: THREE.Vector3Tuple = [-24, height, lane];
    const [x, , z] = rackPositions[i % rackPositions.length];
    const curve = rejected
      ? route([start, [GATE_X - 0.6, height, lane], [GATE_X - 2.6, height + 1.6, lane * 2]])
      : route([start, [GATE_X, height, lane], [ALB_X, 1.35, lane], [ALB_X, 1.35, z], [x - 0.8, 1.35, z]]);
    return {
      curve,
      offset: (i * 0.7548) % 1,
      speed: 4.6 / curve.getLength(),
      color: rejected ? refused : traffic,
    };
  });
}

function containers(): Traveller[] {
  return Array.from({ length: CONTAINERS }, (_, i) => {
    const zone = ZONES[i % 2];
    const curve = route([
      [PIPELINE_X, 1.2, -19],
      [PIPELINE_X, 1.2, -8],
      [PIPELINE_X, 3.4, -6.5],
      [PIPELINE_X, 3.4, zone],
      [PIPELINE_X, 2.4, zone],
    ]);
    return { curve, offset: i / CONTAINERS, speed: 1.5 / curve.getLength(), color: COLORS.automation };
  });
}

const FORWARD = new THREE.Vector3(1, 0, 0);

type TravellersProps = { solid?: boolean; list: Traveller[]; size: THREE.Vector3Tuple; paused: RefObject<boolean> };

function Travellers({ list, size, paused, solid }: TravellersProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const time = useRef(0);
  const scratch = useMemo(() => ({ object: new THREE.Object3D(), tangent: new THREE.Vector3() }), []);

  const ridges = useMemo(() => (solid ? corrugation() : null), [solid]);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    list.forEach((item, i) => mesh.current?.setColorAt(i, color.set(item.color)));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [list]);

  useFrame(({ camera }, delta) => {
    if (!mesh.current) return;
    if (!paused.current) time.current += Math.min(delta, 0.1);
    const { object, tangent } = scratch;
    list.forEach(({ curve, offset, speed }, i) => {
      const t = (offset + time.current * speed) % 1;
      curve.getPointAt(t, object.position);
      object.quaternion.setFromUnitVectors(FORWARD, curve.getTangentAt(t, tangent));
      // Grow in at the start and shrink away at the end instead of popping.
      const size = Math.min(1, t * 20, (1 - t) * 14);
      // Streaks get finer as the camera approaches; solid containers keep their size.
      const width = solid ? size : size * Math.min(1, 0.2 + camera.position.distanceTo(object.position) / 34);
      object.scale.set(size, width, width);
      object.updateMatrix();
      mesh.current?.setMatrixAt(i, object.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, list.length]} frustumCulled={false}>
      <boxGeometry args={size} />
      {solid ? (
        <meshStandardMaterial bumpMap={ridges} bumpScale={4} roughness={0.5} metalness={0.35} emissive={COLORS.automation} emissiveIntensity={0.12} />
      ) : (
        <meshBasicMaterial toneMapped={false} />
      )}
    </instancedMesh>
  );
}

const REQUEST_SIZE: THREE.Vector3Tuple = [0.55, 0.055, 0.055];
const CONTAINER_SIZE: THREE.Vector3Tuple = [1.25, 0.52, 0.5];

/** Requests pass the gateway or are turned away; containers arrive from the pipeline. */
export function Packets({ paused }: { paused: RefObject<boolean> }) {
  const surfaces = useSurfaces();
  const traffic = useMemo(() => requests(surfaces.traffic, surfaces.rejected), [surfaces]);
  const deploys = useMemo(containers, []);
  return (
    <>
      <Travellers list={traffic} size={REQUEST_SIZE} paused={paused} />
      <Travellers list={deploys} solid size={CONTAINER_SIZE} paused={paused} />
    </>
  );
}
