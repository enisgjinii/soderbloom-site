"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { SeriesId } from "@/data/catalog";
import type { Vec2 } from "@/lib/dock/types";
import { useDeckMaterial } from "./materials";
import { DECK_T } from "./terrain";
import { useDockMeshGeometry } from "./DockMeshes";

const PANEL_LENGTH = 2;
const PANEL_WIDTH = 4;
const PANEL_MODELS: Record<SeriesId, string> = {
  wood: "/models/dock/panels/wood.glb",
  s45: "/models/dock/panels/s45.glb",
  snap: "/models/dock/panels/snap.glb",
};

export function preloadDockPanels() {
  for (const model of Object.values(PANEL_MODELS)) useGLTF.preload(model, false);
}

const SEAM = 0.022;
const EDGE = 0.055;

function rectangle(x0: number, z0: number, x1: number, z1: number): Vec2[] {
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

function slot(x: number, z: number, w: number, h: number) {
  const r = Math.min(w, h) * 0.26;
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const y0 = -z - h / 2;
  const y1 = -z + h / 2;
  const path = new THREE.Path();
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
  path.closePath();
  return path;
}

export function deckGeometry(poly: Vec2[], series: SeriesId) {
  const minX = Math.min(...poly.map(([x]) => x));
  const maxX = Math.max(...poly.map(([x]) => x));
  const minZ = Math.min(...poly.map(([, z]) => z));
  const maxZ = Math.max(...poly.map(([, z]) => z));
  const shape = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
  const winding = Math.sign(poly.reduce((sum, [x, z], i) => {
    const [nx, nz] = poly[(i + 1) % poly.length]!;
    return sum + x * nz - z * nx;
  }, 0));
  const addOpening = (x: number, z: number, w: number, h: number) => {
    const corners = rectangle(x - w / 2 - EDGE, z - h / 2 - EDGE, x + w / 2 + EDGE, z + h / 2 + EDGE);
    const inside = corners.every(([cx, cz]) => poly.every(([ax, az], i) => {
      const [bx, bz] = poly[(i + 1) % poly.length]!;
      return winding * ((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) > 0;
    }));
    if (inside) shape.holes.push(slot(x, z, w, h));
  };

  if (series === "s45") {
    const tile = 0.5;
    for (let i = 0; i < (maxX - minX) / tile; i++) {
      for (let j = 0; j < (maxZ - minZ) / tile; j++) {
        const x = minX + (i + 0.5) * tile;
        const z = minZ + (j + 0.5) * tile;
        for (const offset of [-0.11, 0, 0.11]) {
          if ((i + j) % 2) addOpening(x + offset, z, 0.065, 0.35);
          else addOpening(x, z + offset, 0.35, 0.065);
        }
      }
    }
  } else if (series === "snap") {
    for (let i = 0; i < (maxX - minX) / 0.17; i++) {
      const x = minX + 0.15 + i * 0.17;
      for (let z = minZ + 0.39 - (i % 2) * 0.08; z < maxZ; z += 0.64) {
        addOpening(x, z, 0.095, 0.48);
      }
    }
  }

  const geometry = new THREE.ExtrudeGeometry(shape, { depth: DECK_T, bevelEnabled: false, curveSegments: 2 });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -DECK_T, 0);
  const positions = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) {
    // The molded plank pattern runs across the walkway.
    uv.setXY(i, (positions.getZ(i) - minZ) / 4, (positions.getX(i) - minX) / 4);
  }
  return geometry;
}

type PanelStyle = { series: SeriesId; color: string; positions: Vec2[] };
type PanelSize = { length: number; width: number };

function PanelInstances({ geometry, series, color, positions }: PanelStyle & { geometry: THREE.BufferGeometry }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const material = useDeckMaterial(series, color);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    positions.forEach(([x, z], i) => mesh.current!.setMatrixAt(i, matrix.makeTranslation(x, 0, z)));
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [positions, geometry]);

  return <instancedMesh key={positions.length} ref={mesh} args={[geometry, material, positions.length]} castShadow receiveShadow dispose={null} />;
}

function TrimmedPanels({ length, width, ...style }: PanelStyle & PanelSize) {
  const { series } = style;
  const geometry = useMemo(() => deckGeometry(rectangle(
    SEAM / 2, SEAM / 2, length - SEAM / 2, width - SEAM / 2,
  ), series), [length, width, series]);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  return <PanelInstances geometry={geometry} {...style} />;
}

function panelUVs(geometry: THREE.BufferGeometry) {
  const position = geometry.getAttribute("position");
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    uv[i * 2] = position.getZ(i) / 4;
    uv[i * 2 + 1] = position.getX(i) / 4;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

function MoldedPanels(style: PanelStyle) {
  const geometry = useDockMeshGeometry(PANEL_MODELS[style.series], panelUVs);
  return <PanelInstances geometry={geometry} {...style} />;
}

/** One instanced mesh per distinct panel size, including trimmed panels on sloped approaches. */
export function DeckSurface({ len, wid, series, color }: { len: number; wid: number; series: SeriesId; color: string }) {
  const runs = useMemo(() => {
    const sizes = new Map<string, { length: number; width: number; positions: Vec2[] }>();
    for (let x = 0; x < len - 0.001; x += PANEL_LENGTH) {
      for (let z = 0; z < wid - 0.001; z += PANEL_WIDTH) {
        const length = Math.min(PANEL_LENGTH, len - x);
        const width = Math.min(PANEL_WIDTH, wid - z);
        if (length <= SEAM || width <= SEAM) continue;
        const key = [length, width].join(":");
        const run = sizes.get(key) ?? { length, width, positions: [] };
        run.positions.push([x, z - wid / 2]);
        sizes.set(key, run);
      }
    }
    return [...sizes];
  }, [len, wid]);
  return <>{runs.map(([key, run]) =>
    run.length === PANEL_LENGTH && run.width === PANEL_WIDTH
      ? <MoldedPanels key={key} series={series} color={color} positions={run.positions} />
      : <TrimmedPanels key={key} {...run} series={series} color={color} />,
  )}</>;
}
