"use client";

import { memo, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { SeriesId } from "@/data/catalog";
import type { Part, ResolvedAccessory, Vec2 } from "@/lib/dock/types";
import { aluminum, useDeckMaterial } from "./materials";
import { DECK_T, DECK_Y, groundY, yawOf } from "./terrain";
import { DeckSurface, deckGeometry } from "./DeckSurface";
import { RAIL_H, RAIL_W, Tubes, useFrameSegments, type TubeSeg } from "./Tubes";

export const DeckedSection = memo(function DeckedSection({ part, series, color }: { part: Part; series: SeriesId; color: string }) {
  const frame = useFrameSegments(part.len, part.wid, DECK_Y);
  return (
    <group position={[part.origin[0], 0, part.origin[1]]} rotation-y={yawOf(part.dir)}>
      <Tubes segments={frame} material={aluminum()} />
      <group position-y={DECK_Y}>
        <DeckSurface len={part.len} wid={part.wid} series={series} color={color} />
      </group>
    </group>
  );
});

export const RampPart = memo(function RampPart({ part, series, color }: { part: Part; series: SeriesId; color: string }) {
  const endX = part.origin[0] + part.dir[0] * part.len;
  const endY = Math.max(groundY(endX), 0) + 0.1;
  const drop = Math.max(0.25, DECK_Y - endY);
  const slope = Math.hypot(part.len, drop);
  const angle = Math.atan2(drop, part.len);
  const frame = useMemo<TubeSeg[]>(() => {
    const z = (part.wid - RAIL_W) / 2;
    const y = -DECK_T - RAIL_H / 2;
    const segments = [-z, z].map((side): TubeSeg => ({ a: [0, y, side], b: [slope, y, side], w: RAIL_W, h: RAIL_H }));
    for (let x = RAIL_W / 2; x < slope - 0.15; x += 4 / 3) {
      segments.push({ a: [x, y, -z], b: [x, y, z], w: RAIL_W, h: RAIL_H });
    }
    segments.push({ a: [slope - RAIL_W / 2, y, -z], b: [slope - RAIL_W / 2, y, z], w: RAIL_W, h: RAIL_H });
    return segments;
  }, [part.wid, slope]);
  return (
    <group position={[part.origin[0], DECK_Y, part.origin[1]]} rotation-y={yawOf(part.dir)}>
      <group rotation-z={-angle}>
        <Tubes segments={frame} material={aluminum()} />
        <DeckSurface len={slope} wid={part.wid} series={series} color={color} />
      </group>
    </group>
  );
});

export const WedgePart = memo(function WedgePart({ part, series, color }: { part: Part; series: SeriesId; color: string }) {
  const material = useDeckMaterial(series, color);
  const geometry = useMemo(() => deckGeometry(part.poly, series), [part.poly, series]);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  const edges = useMemo(() => part.poly.map((p, i): TubeSeg => {
    const q = part.poly[(i + 1) % part.poly.length]!;
    const y = DECK_Y - DECK_T - RAIL_H / 2;
    return { a: [p[0], y, p[1]], b: [q[0], y, q[1]], w: RAIL_W, h: RAIL_H };
  }), [part.poly]);
  return (
    <group>
      <Tubes segments={edges} material={aluminum()} />
      <mesh geometry={geometry} material={material} position-y={DECK_Y} castShadow receiveShadow dispose={null} />
    </group>
  );
});

/* -------------------------------- accessories ------------------------------- */

function basisQuat(along: Vec2, out: Vec2): THREE.Quaternion {
  let xa = new THREE.Vector3(along[0], 0, along[1]);
  const za = new THREE.Vector3(out[0], 0, out[1]);
  const ya = new THREE.Vector3(0, 1, 0);
  if (new THREE.Vector3().crossVectors(xa, ya).dot(za) < 0) xa = xa.clone().negate();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa, ya, za));
}

const bar = (a: [number, number, number], b: [number, number, number], w = 0.09, h = 0.09): TubeSeg => ({ a, b, w, h });

const SEAT_SLAT = new RoundedBoxGeometry(4, 0.078, 0.287, 1, 0.02);
const BACK_SLAT = new RoundedBoxGeometry(4, 0.25, 0.065, 1, 0.02);
const MOUNT_FOOT = new RoundedBoxGeometry(0.27, 0.045, 0.33, 1, 0.018);

function BenchModel({ vinyl, series, color }: { vinyl: boolean; series: SeriesId; color: string }) {
  const deck = useDeckMaterial(series, color);
  const seat = vinyl ? deck : aluminum();
  const frame = useMemo<TubeSeg[]>(() => {
    const ys = DECK_Y + 1.37;
    const segments: TubeSeg[] = [];
    for (const x of [-1.72, 1.72]) {
      segments.push(bar([x, DECK_Y, -0.44], [x, ys, -0.37]));
      segments.push(bar([x, DECK_Y, 0.42], [x, ys + 0.85, 0.57]));
      segments.push(bar([x, ys, -0.56], [x, ys, 0.54]));
    }
    segments.push(bar([-1.72, ys - 0.18, 0.41], [1.72, ys - 0.18, 0.41]));
    return segments;
  }, []);
  return (
    <group dispose={null}>
      <Tubes segments={frame} material={aluminum()} />
      {[-0.45, -0.15, 0.15, 0.45].map((z) => (
        <mesh key={z} geometry={SEAT_SLAT} material={seat} position={[0, DECK_Y + 1.445, z]} castShadow receiveShadow />
      ))}
      {[0, 1].map((i) => (
        <mesh key={i} geometry={BACK_SLAT} material={seat} position={[0, DECK_Y + 1.83 + i * 0.27, 0.539 + i * 0.024]} rotation-x={0.08} castShadow />
      ))}
      {[-1.72, 1.72].flatMap((x) => [-0.44, 0.42].map((z) => (
        <mesh key={`${x}:${z}`} geometry={MOUNT_FOOT} material={aluminum()} position={[x, DECK_Y + 0.021, z]} castShadow />
      )))}
    </group>
  );
}

function makeLadderRail(rungs: number) {
  const vector = (y: number, z: number) => new THREE.Vector3(0, DECK_Y + y, z);
  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.LineCurve3(vector(0, -0.23), vector(1.19, -0.23)));
  path.add(new THREE.QuadraticBezierCurve3(vector(1.19, -0.23), vector(1.58, -0.23), vector(1.58, 0.15)));
  path.add(new THREE.QuadraticBezierCurve3(vector(1.58, 0.15), vector(1.58, 0.53), vector(1.19, 0.53)));
  path.add(new THREE.LineCurve3(vector(1.19, 0.53), vector(-0.58 - (rungs - 1) * 0.75, 0.53)));
  return new THREE.TubeGeometry(path, 44, 0.069, 10);
}

function LadderModel({ rungs }: { rungs: number }) {
  const rail = useMemo(() => makeLadderRail(rungs), [rungs]);
  useLayoutEffect(() => () => rail.dispose(), [rail]);
  const treads = useMemo<TubeSeg[]>(() => Array.from({ length: rungs }, (_, i) => {
    const y = DECK_Y - 0.43 - i * 0.75;
    return bar([-0.68, y, 0.53], [0.68, y, 0.53], 0.27, 0.075);
  }), [rungs]);
  return (
    <group dispose={null}>
      <Tubes segments={treads} material={aluminum()} />
      {[-0.68, 0.68].map((x) => (
        <group key={x} position-x={x}>
          <mesh geometry={rail} material={aluminum()} castShadow receiveShadow />
          <mesh geometry={MOUNT_FOOT} material={aluminum()} position={[0, DECK_Y + 0.021, -0.23]} castShadow />
        </group>
      ))}
    </group>
  );
}

function StepsModel() {
  const segments = useMemo<TubeSeg[]>(() => {
    const out: TubeSeg[] = [];
    for (let i = 0; i < 3; i++) {
      const y = DECK_Y - (i + 1) * 0.65;
      const z = 0.43 + i * 0.68;
      out.push(bar([-1.32, y, z], [1.32, y, z], 0.64, 0.075));
      for (const rib of [-0.2, 0, 0.2]) {
        out.push(bar([-1.27, y + 0.044, z + rib], [1.27, y + 0.044, z + rib], 0.02, 0.013));
      }
    }
    for (const x of [-1.35, 1.35]) {
      out.push(bar([x, DECK_Y - 0.05, -0.08], [x, DECK_Y - 2.07, 2.14], 0.13, 0.17));
      out.push(bar([x, DECK_Y, 0.02], [x, DECK_Y + 1.41, 0.02]));
      out.push(bar([x, DECK_Y - 1.9, 1.78], [x, DECK_Y - 0.16, 1.78]));
      out.push(bar([x, DECK_Y + 1.41, 0.02], [x, DECK_Y - 0.16, 1.78]));
    }
    return out;
  }, []);
  return <Tubes segments={segments} material={aluminum()} />;
}

export const AccessoryModel = memo(function AccessoryModel({ a, series, color }: { a: ResolvedAccessory; series: SeriesId; color: string }) {
  const q = useMemo(() => basisQuat(a.along, a.out), [a.along, a.out]);
  const pos: Vec2 = a.inside ? a.center : a.pos;
  const sku = a.acc.sku;
  return (
    <group position={[pos[0], 0, pos[1]]} quaternion={q}>
      {sku === "BENCH-AL" && <BenchModel vinyl={false} series={series} color={color} />}
      {sku === "BENCH-VINYL" && <BenchModel vinyl series={series} color={color} />}
      {sku === "LADDER" && <LadderModel rungs={a.acc.rungs ?? 4} />}
      {sku === "STEPS" && <StepsModel />}
    </group>
  );
});

