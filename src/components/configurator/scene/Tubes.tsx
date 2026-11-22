"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { DECK_T } from "./terrain";

export interface TubeSeg {
  a: [number, number, number];
  b: [number, number, number];
  /** cross-section size along local z and y */
  w: number;
  h: number;
}

const UNIT_BOX = new RoundedBoxGeometry(1, 1, 1, 1, 0.035);
const X = new THREE.Vector3(1, 0, 0);

/** Many aluminum tubes as ONE instanced draw call. */
export function Tubes({ segments, material, castShadow = true }: { segments: TubeSeg[]; material: THREE.Material; castShadow?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = segments.length;

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const d = new THREE.Vector3();
    segments.forEach((s, i) => {
      a.set(...s.a);
      b.set(...s.b);
      d.subVectors(b, a);
      const len = d.length();
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(X, d.normalize());
      o.scale.set(Math.max(len, 0.001), s.h, s.w);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();
  }, [segments]);

  if (count === 0) return null;
  return <instancedMesh key={count} ref={ref} args={[UNIT_BOX, material, count]} castShadow={castShadow} receiveShadow dispose={null} />;
}

// The manufacturer's welded rail is 1 × 1.5 inches. Other dimensions are visual estimates.
export const RAIL_W = 1 / 12;
export const RAIL_H = 1.5 / 12;
export const TRUSS_DEPTH = 0.79;

export function useFrameSegments(len: number, wid: number, deckY: number): TubeSeg[] {
  return useMemo(() => {
    const segments: TubeSeg[] = [];
    const add = (a: TubeSeg["a"], b: TubeSeg["b"], w = RAIL_W, h = RAIL_H) => segments.push({ a, b, w, h });
    const top = deckY - DECK_T - RAIL_H / 2;
    const bottom = top - TRUSS_DEPTH;
    const side = wid / 2 - RAIL_W / 2;
    const joint = 0.018;

    for (let start = 0; start < len; start += 8) {
      const a = start + joint / 2;
      const b = Math.min(start + 8, len) - joint / 2;
      for (const z of [-side, side]) {
        add([a, top, z], [b, top, z]);
        add([a, bottom, z], [b, bottom, z]);
        add([a + RAIL_W / 2, bottom, z], [a + RAIL_W / 2, top, z]);
        add([b - RAIL_W / 2, bottom, z], [b - RAIL_W / 2, top, z]);
        const cells = Math.max(1, Math.round((b - a) / 1.3));
        for (let i = 0; i < cells; i++) {
          const x0 = a + i * (b - a) / cells;
          const x1 = a + (i + 1) * (b - a) / cells;
          const rising = i % 2 === 0;
          add([x0, rising ? bottom : top, z], [x1, rising ? top : bottom, z], 0.052, 0.06);
        }
      }
      if (start > 0) {
        for (const z of [-side - 0.037, side + 0.037]) {
          for (const y of [top, bottom]) {
            add([start - 0.16, y, z], [start + 0.16, y, z], 0.042, 0.15);
          }
        }
      }
      for (const x of [a + RAIL_W / 2, b - RAIL_W / 2]) {
        add([x, top, -side], [x, top, side]);
        add([x, bottom, -side], [x, bottom, side]);
      }
      for (let x = start + 4 / 3; x < b - 0.15; x += 4 / 3) add([x, top, -side], [x, top, side]);
      // Wider platforms have a center bearer below the panel joint.
      if (wid > 4) add([a, top, 0], [b, top, 0]);
    }
    return segments;
  }, [len, wid, deckY]);
}
