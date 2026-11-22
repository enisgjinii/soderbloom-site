"use client";

import { memo, useMemo, useState } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { ADD_ON_SPECS, type AddOnSku, type PlacedAccessorySku } from "@/data/catalog";
import { accessoryTargets, sectionTargets } from "@/lib/dock/actions";
import { slotWorld } from "@/lib/dock/layout";
import type { DockConfig, Part, ResolvedAccessory, ResolvedLayout } from "@/lib/dock/types";
import { useConfigurator } from "@/store/configurator";
import { DECK_Y } from "./terrain";

const ACCENT = "#35b5eb";
const BAD = "#d65a4f";
const BOX = new THREE.BoxGeometry(1, 1, 1);

/** Screen-constant text label as a sprite (no network fonts, no DOM overlay). */
const labelCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
function labelTexture(text: string, variant: "dim" | "ok" | "bad") {
  const key = `${variant}:${text}`;
  let hit = labelCache.get(key);
  if (hit) return hit;
  const dpr = 2;
  const font = `700 ${13 * dpr}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d")!;
  g.font = font;
  const padX = 9 * dpr;
  const w = Math.ceil(g.measureText(text).width + padX * 2);
  const h = 24 * dpr;
  cv.width = w;
  cv.height = h;
  g.font = font;
  g.fillStyle = variant === "bad" ? "rgba(250,205,200,0.96)" : variant === "ok" ? "rgba(166,216,244,0.97)" : "rgba(255,255,255,0.95)";
  g.beginPath();
  g.roundRect(0, 0, w, h, h / 2);
  g.fill();
  g.fillStyle = variant === "bad" ? "#5a1510" : "#0b2c3b";
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.fillText(text, w / 2, h / 2 + dpr * 0.5);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  hit = { tex, aspect: w / h };
  labelCache.set(key, hit);
  return hit;
}

export function Label3D({ text, position, variant = "dim" }: { text: string; position: [number, number, number]; variant?: "dim" | "ok" | "bad" }) {
  const { tex, aspect } = useMemo(() => labelTexture(text, variant), [text, variant]);
  const H = 0.024;
  return (
    <sprite position={position} scale={[H * aspect, H, 1]} renderOrder={10}>
      <spriteMaterial map={tex} sizeAttenuation={false} depthTest={false} transparent toneMapped={false} />
    </sprite>
  );
}

/** Outline + faint fill around the selected / hovered component. */
export function PartHighlight({ part, color, strength }: { part: Part; color: string; strength: number }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(BOX), []);
  const [cx, cz] = [(part.bbox.x0 + part.bbox.x1) / 2, (part.bbox.z0 + part.bbox.z1) / 2];
  const sx = part.bbox.x1 - part.bbox.x0 + 0.2;
  const sz = part.bbox.z1 - part.bbox.z0 + 0.2;
  return (
    <group position={[cx, DECK_Y - 0.3, cz]} scale={[sx, 1.1, sz]}>
      <lineSegments geometry={edges} renderOrder={5}>
        <lineBasicMaterial color={color} depthTest={false} transparent opacity={strength} />
      </lineSegments>
      <mesh geometry={BOX} renderOrder={4}>
        <meshBasicMaterial color={color} transparent opacity={0.1 * strength} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function AccessoryHighlight({ a, color, strength }: { a: ResolvedAccessory; color: string; strength: number }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(BOX), []);
  const cx = (a.bbox.x0 + a.bbox.x1) / 2;
  const cz = (a.bbox.z0 + a.bbox.z1) / 2;
  const h = a.inside ? 3.2 : 4.6;
  const y = a.inside ? DECK_Y + 1.5 : DECK_Y - 1.2;
  return (
    <group position={[cx, y, cz]} scale={[a.bbox.x1 - a.bbox.x0 + 0.2, h, a.bbox.z1 - a.bbox.z0 + 0.2]}>
      <lineSegments geometry={edges} renderOrder={5}>
        <lineBasicMaterial color={color} depthTest={false} transparent opacity={strength} />
      </lineSegments>
      <mesh geometry={BOX} renderOrder={4}>
        <meshBasicMaterial color={color} transparent opacity={0.1 * strength} depthWrite={false} />
      </mesh>
    </group>
  );
}

export const Selection = memo(function Selection({ layout }: { layout: ResolvedLayout }) {
  const selectedId = useConfigurator((s) => s.selectedId);
  const hoveredId = useConfigurator((s) => s.hoveredId);
  const draw = (id: string | null, color: string, strength: number) => {
    if (!id) return null;
    const p = layout.byId.get(id);
    if (p) return <PartHighlight key={`${id}-${color}`} part={p} color={color} strength={strength} />;
    const a = layout.accessories.find((x) => x.acc.id === id);
    if (a) return <AccessoryHighlight key={`${id}-${color}`} a={a} color={color} strength={strength} />;
    return null;
  };
  return (
    <>
      {hoveredId && hoveredId !== selectedId && draw(hoveredId, "#ffffff", 0.7)}
      {draw(selectedId, ACCENT, 1)}
    </>
  );
});

/** Connection-point and slot markers while a placement tool is active. */
export function PlacementMarkers({ config, layout }: { config: DockConfig; layout: ResolvedLayout }) {
  const tool = useConfigurator((s) => s.tool);
  const dispatch = useConfigurator((s) => s.dispatch);
  const [hover, setHover] = useState<string | null>(null);

  const sections = useMemo(() => (tool?.kind === "section" ? sectionTargets(config, tool.sku, tool.moveId) : []), [tool, config]);
  const slots = useMemo(() => (tool?.kind === "accessory" ? accessoryTargets(config, tool.sku, tool.moveId) : []), [tool, config]);
  if (!tool) return null;

  return (
    <group>
      {sections.map((t) => {
        const id = t.socket.id;
        const [x, z] = t.socket.at;
        const ang = Math.atan2(-t.socket.dir[1], t.socket.dir[0]);
        const color = t.ok ? ACCENT : BAD;
        const on = hover === id;
        return (
          <group
            key={id}
            position={[x, DECK_Y + 0.35, z]}
            rotation-y={ang}
            scale={on ? 1.25 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHover(id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHover(null);
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (tool.moveId) dispatch({ type: "moveSection", id: tool.moveId, parent: t.socket.part, socket: t.socket.name });
              else dispatch({ type: "addSection", sku: tool.sku as AddOnSku, parent: t.socket.part, socket: t.socket.name });
            }}
          >
            <mesh rotation-x={-Math.PI / 2}>
              <ringGeometry args={[0.55, 0.85, 32]} />
              <meshBasicMaterial color={color} transparent opacity={t.ok ? 0.95 : 0.55} depthTest={false} />
            </mesh>
            <mesh rotation-z={-Math.PI / 2} position={[1.4, 0, 0]}>
              <coneGeometry args={[0.38, 0.9, 16]} />
              <meshBasicMaterial color={color} transparent opacity={t.ok ? 0.95 : 0.5} depthTest={false} />
            </mesh>
            <mesh rotation-x={-Math.PI / 2}>
              <circleGeometry args={[0.55, 24]} />
              <meshBasicMaterial color={color} transparent opacity={0.28} depthTest={false} />
            </mesh>
            <Label3D text={t.ok ? t.socket.label : `✕ ${t.socket.label}`} position={[0, 1.4, 0]} variant={t.ok ? "ok" : "bad"} />
          </group>
        );
      })}
      {slots.map((c, i) => {
        const w = slotWorld(layout, c.slot);
        if (!w) return null;
        const id = `slot-${i}`;
        const on = hover === id;
        const color = c.ok ? ACCENT : BAD;
        return (
          <mesh
            key={id}
            position={[w.pos[0] + w.out[0] * 0.05, DECK_Y + 0.2, w.pos[1] + w.out[1] * 0.05]}
            rotation-x={-Math.PI / 2}
            scale={on ? 1.5 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHover(id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHover(null);
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (tool.moveId) dispatch({ type: "moveAccessory", id: tool.moveId, host: c.slot.host, edge: c.slot.edge, t: c.slot.t });
              else dispatch({ type: "addAccessory", sku: tool.sku as PlacedAccessorySku, host: c.slot.host, edge: c.slot.edge, t: c.slot.t });
            }}
          >
            <circleGeometry args={[c.ok ? 0.34 : 0.2, 20]} />
            <meshBasicMaterial color={color} transparent opacity={c.ok ? 0.95 : 0.45} depthTest={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Dimension lines laid on the deck centreline of each section. */
export const Dimensions = memo(function Dimensions({ layout }: { layout: ResolvedLayout }) {
  return (
    <group>
      {layout.parts.map((p) => {
        if (p.kind === "wedge") return null;
        const y = DECK_Y + 0.06;
        const a: [number, number, number] = [p.origin[0], y, p.origin[1]];
        const b: [number, number, number] = [p.origin[0] + p.dir[0] * p.len, y, p.origin[1] + p.dir[1] * p.len];
        const mid: [number, number, number] = [(a[0] + b[0]) / 2, y + 0.5, (a[2] + b[2]) / 2];
        const label = p.kind === "kit" ? `${p.len} ft` : p.kind === "sundeck" ? "8 × 8 ft" : `${p.len} ft`;
        const perp: [number, number] = [-p.dir[1], p.dir[0]];
        const tick = (pt: [number, number, number]): [THREE.Vector3, THREE.Vector3] => [
          new THREE.Vector3(pt[0] - perp[0] * 0.7, y, pt[2] - perp[1] * 0.7),
          new THREE.Vector3(pt[0] + perp[0] * 0.7, y, pt[2] + perp[1] * 0.7),
        ];
        return (
          <group key={p.id}>
            <Line points={[a, b]} color="#0d3a4e" lineWidth={1.6} transparent opacity={0.9} />
            <Line points={tick(a)} color="#0d3a4e" lineWidth={1.6} transparent opacity={0.9} />
            <Line points={tick(b)} color="#0d3a4e" lineWidth={1.6} transparent opacity={0.9} />
            <Label3D text={label} position={mid} />
          </group>
        );
      })}
    </group>
  );
});

export { ADD_ON_SPECS };
