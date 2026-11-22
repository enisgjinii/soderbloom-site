"use client";

import { useEffect, useRef } from "react";
import { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type CameraControlsImpl from "camera-controls";
import { Vector3 } from "three";
import type { Rect } from "@/lib/dock/types";
import { useConfigurator } from "@/store/configurator";

const DEG = Math.PI / 180;

interface Pose {
  pos: [number, number, number];
  target: [number, number, number];
}

export function framePose(view: string, b: Rect, aspect: number, focus?: { c: [number, number]; r: number } | null): Pose {
  const cx = (b.x0 + b.x1) / 2;
  const cz = (b.z0 + b.z1) / 2;
  const w = b.x1 - b.x0;
  const d = b.z1 - b.z0;
  // Distance at which the layout's half-extent fits the narrower of the horizontal / vertical field of view.
  const vHalf = (38 * DEG) / 2;
  const hHalf = Math.atan(Math.tan(vHalf) * Math.max(aspect, 0.3));
  const fitDist = (half: number, k = 1.4) => (half / Math.tan(Math.min(vHalf, hHalf))) * k;
  const t: [number, number, number] = [cx, 0.9, cz];
  if (focus) {
    const [fx, fz] = focus.c;
    const D = Math.max(10, focus.r * 3.2);
    return { pos: [fx - D * 0.4, D * 0.5 + 2, fz + D * 0.8], target: [fx, 1, fz] };
  }
  switch (view) {
    case "top":
      return { pos: [cx, fitDist(Math.max(w, d * 1.2) / 2, 1.15) + 6, cz + 0.001], target: [cx, 0, cz] };
    case "front":
      return { pos: [b.x1 + fitDist(Math.max(d, 8) / 2, 1.5) + 6, 3.2, cz], target: [cx, 1.2, cz] };
    case "side":
      return { pos: [cx, 3.2, b.z1 + fitDist(Math.max(w, 8) / 2, 1.3) + 6], target: [cx, 1.2, cz] };
    case "close": {
      const ex = b.x1;
      return { pos: [ex + 5, 4.3, cz + 9], target: [ex - 1.8, 0.8, cz] };
    }
    default: {
      const direction = new Vector3(0.54, 0.39, 0.8).normalize();
      const right = new Vector3().crossVectors(new Vector3(0, 1, 0), direction).normalize();
      const up = new Vector3().crossVectors(direction, right);
      const corner = new Vector3();
      let distance = 13;
      for (const x of [b.x0 - 0.55, b.x1 + 0.55]) {
        for (const z of [b.z0 - 0.64, b.z1 + 0.64]) {
          for (const y of [0, 2.85]) {
            corner.set(x - t[0], y - t[1], z - t[2]);
            const frame = Math.max(Math.abs(corner.dot(right)) / Math.tan(hHalf), Math.abs(corner.dot(up)) / Math.tan(vHalf));
            distance = Math.max(distance, corner.dot(direction) + frame * 1.13);
          }
        }
      }
      const pos = direction.multiplyScalar(distance).add(new Vector3(...t));
      return { pos: [pos.x, pos.y, pos.z], target: t };
    }
  }
}

export function CameraRig({ bounds, focusCenter }: { bounds: Rect; focusCenter: ((id: string) => { c: [number, number]; r: number } | null) }) {
  const controls = useRef<CameraControlsImpl>(null);
  const { size, invalidate } = useThree();
  const view = useConfigurator((s) => s.view);
  const frameNonce = useConfigurator((s) => s.frameNonce);
  const focusReq = useConfigurator((s) => s.focus);
  const boundsRef = useRef(bounds);
  const aspectRef = useRef(size.width / size.height);
  useEffect(() => {
    boundsRef.current = bounds;
    aspectRef.current = size.width / size.height;
  });
  const first = useRef(true);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const p = framePose(view, boundsRef.current, aspectRef.current);
    c.setLookAt(...p.pos, ...p.target, !first.current && !reduce.current);
    first.current = false;
    invalidate();
  }, [view, frameNonce, invalidate]);

  useEffect(() => {
    const c = controls.current;
    if (!c || !focusReq) return;
    const f = focusCenter(focusReq.id);
    if (!f) return;
    const p = framePose("perspective", boundsRef.current, aspectRef.current, f);
    c.setLookAt(...p.pos, ...p.target, !reduce.current);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusReq]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={4}
      maxDistance={320}
      maxPolarAngle={88 * DEG}
      minPolarAngle={0}
      smoothTime={0.22}
      draggingSmoothTime={0.08}
      dollySpeed={0.8}
      truckSpeed={1.1}
    />
  );
}
