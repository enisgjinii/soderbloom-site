"use client";

import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useDockMeshGeometry } from "./DockMeshes";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { rightOf } from "@/lib/dock/layout";
import type { Part, Vec2 } from "@/lib/dock/types";
import { aluminum, aluminumDark, capMat, hub, rubber } from "./materials";
import { DECK_T, DECK_Y, POLE_TOP, terrainY, yawOf } from "./terrain";
import { RAIL_H, Tubes, type TubeSeg } from "./Tubes";

type Point3 = [number, number, number];
type Stamp = { position: Point3; yaw?: number; axle?: boolean; scale?: Point3 };

function Instances({ geometry, material, stamps }: { geometry: THREE.BufferGeometry; material: THREE.Material; stamps: Stamp[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const object = new THREE.Object3D();
    const horizontal = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
    stamps.forEach(({ position, yaw, axle, scale }, i) => {
      object.position.set(...position);
      object.rotation.set(0, yaw ?? 0, 0);
      if (axle) object.quaternion.multiply(horizontal);
      object.scale.set(...(scale ?? [1, 1, 1]));
      object.updateMatrix();
      mesh.setMatrixAt(i, object.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [geometry, stamps]);
  if (!stamps.length) return null;
  return <instancedMesh key={stamps.length} ref={ref} args={[geometry, material, stamps.length]} castShadow receiveShadow dispose={null} />;
}

const HARDWARE_PATH = "/models/dock/hardware";
const WHEEL_RADIUS = 292.5 / 304.8;
const AXLE = new THREE.CylinderGeometry(0.087, 0.087, 0.68, 20);

function alignBolt(geometry: THREE.BufferGeometry) {
  // Set the origin at the bearing face, local +Y pointing out of the mount.
  geometry.translate(-0.03625, -0.009, 0);
  geometry.rotateZ(Math.PI / 2);
  geometry.scale(1 / 0.3048, 1 / 0.3048, 1 / 0.3048);
}

function useHardwareGeometry(name: string) {
  return useDockMeshGeometry(`${HARDWARE_PATH}/${name}.glb`, name === "hex-bolt" ? alignBolt : undefined);
}

const WASHER = new THREE.CylinderGeometry(0.16, 0.16, 0.048, 24);
const NUT = new THREE.CylinderGeometry(0.077, 0.077, 0.063, 6);
const POST = new THREE.CylinderGeometry(0.081, 0.081, 1, 16);
const COLLAR = new THREE.CylinderGeometry(0.116, 0.116, 0.29, 18);
const PLUG = new THREE.CylinderGeometry(0.087, 0.093, 0.032, 18);
const PAD = new RoundedBoxGeometry(0.9, 0.08, 0.65, 1, 0.036);
const BUMPER = new RoundedBoxGeometry(0.29, 1.14, 0.2, 2, 0.06);


interface Leg {
  x: number;
  z: number;
  yaw: number;
  out: Vec2;
  side: number;
  wheeled: boolean;
}

export function collectLegs(parts: Part[]): Leg[] {
  const legs: Leg[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const normal = rightOf(part.dir);
    for (const [x, z] of part.legs) {
      const lateral = (x - part.origin[0]) * normal[0] + (z - part.origin[1]) * normal[1];
      const sign = lateral >= 0 ? 1 : -1;
      const key = [x.toFixed(3), z.toFixed(3)].join(":");
      if (seen.has(key)) continue;
      seen.add(key);
      legs.push({ x, z, yaw: yawOf(part.dir), out: [normal[0] * sign, normal[1] * sign], side: sign, wheeled: part.kind !== "kit" || x > 2 });
    }
  }
  return legs;
}

function legPoint({ x, z, out }: Leg, distance: number, y: number): Point3 {
  return [x + out[0] * distance, y, z + out[1] * distance];
}

function stampWheel(leg: Leg, y: number, wheels: Stamp[], axles: Stamp[], washers: Stamp[], nuts: Stamp[]) {
  const transform = { yaw: leg.yaw, axle: true };
  wheels.push({ ...transform, position: legPoint(leg, 0.39, y) });
  axles.push({ ...transform, position: legPoint(leg, 0.34, y) });
  for (const [washer, nut] of [[0.116, 0.07], [0.668, 0.717]]) {
    washers.push({ ...transform, position: legPoint(leg, washer, y) });
    nuts.push({ ...transform, position: legPoint(leg, nut, y) });
  }
}

export const DockLegs = memo(function DockLegs({ legs, caps, bumpers }: { legs: Leg[]; caps: number; bumpers: number }) {
  const wheel = useHardwareGeometry("roll-in-wheel");
  const bracket = useHardwareGeometry("post-saddle");
  const bolt = useHardwareGeometry("hex-bolt");
  const parts = useMemo(() => {
    const posts: Stamp[] = [];
    const collars: Stamp[] = [];
    const clamps: Stamp[] = [];
    const setScrews: Stamp[] = [];
    const pads: Stamp[] = [];
    const wheels: Stamp[] = [];
    const axles: Stamp[] = [];
    const washers: Stamp[] = [];
    const nuts: Stamp[] = [];
    const plugs: Stamp[] = [];
    const bump: Stamp[] = [];
    const railY = DECK_Y - DECK_T - RAIL_H / 2;

    legs.forEach((leg, index) => {
      const bed = terrainY(leg.x, leg.z);
      const axleY = Math.min(bed + WHEEL_RADIUS, railY - 0.27);
      const bottom = leg.wheeled ? axleY - 0.11 : bed + 0.04;
      posts.push({ position: [leg.x, (POLE_TOP + bottom) / 2, leg.z], scale: [1, POLE_TOP - bottom, 1] });
      const yaw = leg.yaw + (leg.side < 0 ? Math.PI : 0);
      clamps.push({ position: [leg.x, railY, leg.z], yaw });
      setScrews.push({ position: legPoint(leg, 0.119, railY), yaw, axle: true, scale: [1, 0.48, 1] });
      if (leg.wheeled) {
        stampWheel(leg, axleY, wheels, axles, washers, nuts);
        collars.push({ position: [leg.x, axleY, leg.z], scale: [1, 0.8, 1] });
      } else {
        pads.push({ position: [leg.x, bottom, leg.z], yaw: leg.yaw });
      }
      if (index < caps) plugs.push({ position: [leg.x, POLE_TOP + 0.01, leg.z] });
      if (index < bumpers) bump.push({ position: legPoint(leg, 0.15, DECK_Y - 0.12), yaw: leg.yaw });
    });
    return { posts, collars, clamps, setScrews, pads, wheels, axles, washers, nuts, plugs, bump };
  }, [legs, caps, bumpers]);

  return (
    <group>
      <Instances geometry={POST} material={aluminum()} stamps={parts.posts} />
      <Instances geometry={COLLAR} material={aluminumDark()} stamps={parts.collars} />
      <Instances geometry={bracket} material={aluminumDark()} stamps={parts.clamps} />
      <Instances geometry={bolt} material={hub()} stamps={parts.setScrews} />
      <Instances geometry={PAD} material={aluminumDark()} stamps={parts.pads} />
      <Instances geometry={wheel} material={rubber()} stamps={parts.wheels} />
      <Instances geometry={AXLE} material={hub()} stamps={parts.axles} />
      <Instances geometry={WASHER} material={hub()} stamps={parts.washers} />
      <Instances geometry={NUT} material={aluminum()} stamps={parts.nuts} />
      <Instances geometry={PLUG} material={capMat()} stamps={parts.plugs} />
      <Instances geometry={BUMPER} material={rubber()} stamps={parts.bump} />
    </group>
  );
});

export const DockHardwareVisuals = memo(function DockHardwareVisuals({ kitLen, kitWidth, cleats, shoreWheels }: { kitLen: number; kitWidth: number; cleats: number; shoreWheels: number }) {
  const wheel = useHardwareGeometry("roll-in-wheel");
  const cleat = useHardwareGeometry("cast-cleat");
  const bolt = useHardwareGeometry("hex-bolt");
  const parts = useMemo(() => {
    const fittings: Stamp[] = [];
    const boltHeads: Stamp[] = [];
    const wheels: Stamp[] = [];
    const axles: Stamp[] = [];
    const washers: Stamp[] = [];
    const nuts: Stamp[] = [];
    const hangers: TubeSeg[] = [];
    for (let i = 0; i < cleats; i++) {
      const x = 0.5 + (i + 0.5) * (kitLen - 1) / cleats;
      const z = (i % 2 === 0 ? -1 : 1) * (kitWidth / 2 - 0.19);
      fittings.push({ position: [x, DECK_Y, z] });
      for (const offset of [-0.169, 0.169]) boltHeads.push({ position: [x + offset, DECK_Y + 0.036, z], scale: [0.67, 0.32, 0.67] });
    }
    for (let i = 0; i < shoreWheels; i++) {
      const x = 0.44 + i * 1.95;
      const y = Math.min(terrainY(x, 0) + WHEEL_RADIUS, DECK_Y - 0.35);
      for (const side of [-1, 1]) {
        const z = side * (kitWidth / 2 + 0.075);
        const leg: Leg = { x, z, out: [0, side], yaw: 0, side, wheeled: true };
        stampWheel(leg, y, wheels, axles, washers, nuts);
        hangers.push({ a: [x, y, z], b: [x, DECK_Y - DECK_T, z], w: 0.16, h: 0.16 });
      }
      hangers.push({ a: [x, y, -kitWidth / 2], b: [x, y, kitWidth / 2], w: 0.12, h: 0.12 });
    }
    return { fittings, boltHeads, wheels, axles, washers, nuts, hangers };
  }, [kitLen, kitWidth, cleats, shoreWheels]);

  return (
    <group>
      <Instances geometry={cleat} material={aluminum()} stamps={parts.fittings} />
      <Instances geometry={bolt} material={hub()} stamps={parts.boltHeads} />
      <Tubes segments={parts.hangers} material={aluminumDark()} />
      <Instances geometry={wheel} material={rubber()} stamps={parts.wheels} />
      <Instances geometry={AXLE} material={hub()} stamps={parts.axles} />
      <Instances geometry={WASHER} material={hub()} stamps={parts.washers} />
      <Instances geometry={NUT} material={aluminum()} stamps={parts.nuts} />
    </group>
  );
});
