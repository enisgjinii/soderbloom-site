"use client";

import { Component, Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { resolveLayout } from "@/lib/dock/layout";
import type { ResolvedLayout } from "@/lib/dock/types";
import { useConfigurator } from "@/store/configurator";
import { preloadDockPanels } from "./DeckSurface";
import { CameraRig } from "./CameraRig";
import { AccessoryModel, DeckedSection, RampPart, WedgePart } from "./DockParts";
import { DockHardwareVisuals, DockLegs, collectLegs } from "./DockHardware";
import { Lake, SkyAndLight } from "./Environment";
import { ScaleCanoe } from "./LakeAssets";
import { Dimensions, PlacementMarkers, Selection } from "./Overlays";

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function useLowQuality(): boolean {
  const q = useConfigurator((s) => s.quality);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    setAuto(coarse || window.innerWidth < 768 || mem <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4);
  }, []);
  return q === "low" || (q === "auto" && auto);
}

class SceneBoundary extends Component<{ fallback: (err: Error) => ReactNode; children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  render() {
    return this.state.err ? this.props.fallback(this.state.err) : this.props.children;
  }
}

function Interactive({ id, children }: { id: string; children: ReactNode }) {
  const select = useConfigurator((s) => s.select);
  const hover = useConfigurator((s) => s.hover);
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        select(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hover(null);
        document.body.style.cursor = "";
      }}
    >
      {children}
    </group>
  );
}

function DockModel({ layout, series, color, caps, bumpers, cleats, shoreWheels }: { layout: ResolvedLayout; series: "wood" | "s45" | "snap"; color: string; caps: number; bumpers: number; cleats: number; shoreWheels: number }) {
  const legs = useMemo(() => collectLegs(layout.parts), [layout.parts]);
  const kit = layout.byId.get("kit")!;
  return (
    <group>
      {layout.parts.map((p) => (
        <Interactive key={p.id} id={p.id}>
          {p.kind === "ramp" ? <RampPart part={p} series={series} color={color} /> : p.kind === "wedge" ? <WedgePart part={p} series={series} color={color} /> : <DeckedSection part={p} series={series} color={color} />}
        </Interactive>
      ))}
      {layout.accessories.map((a) => (
        <Interactive key={a.acc.id} id={a.acc.id}>
          <AccessoryModel a={a} series={series} color={color} />
        </Interactive>
      ))}
      <DockLegs legs={legs} caps={caps} bumpers={bumpers} />
      <DockHardwareVisuals kitLen={kit.len} kitWidth={kit.wid} cleats={cleats} shoreWheels={shoreWheels} />
    </group>
  );
}

export default function Scene({ onFailure }: { onFailure: (reason: string) => void }) {
  const config = useConfigurator((s) => s.config);
  const showDims = useConfigurator((s) => s.showDimensions);
  const showLake = useConfigurator((s) => s.showLake);
  const showScaleCanoe = useConfigurator((s) => s.showScaleCanoe);
  const select = useConfigurator((s) => s.select);
  const low = useLowQuality();
  const [lost, setLost] = useState(false);
  useEffect(preloadDockPanels, []);
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const layout = useMemo(() => resolveLayout(config), [config]);
  const b = layout.bounds;
  const center: [number, number] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
  const radius = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 14;

  const focusCenter = useCallback(
    (id: string) => {
      const p = layout.byId.get(id);
      if (p) return { c: [(p.bbox.x0 + p.bbox.x1) / 2, (p.bbox.z0 + p.bbox.z1) / 2] as [number, number], r: Math.max(p.len, p.wid) };
      const a = layout.accessories.find((x) => x.acc.id === id);
      if (a) return { c: a.center, r: 4 };
      return null;
    },
    [layout],
  );

  const created = useCallback(
    ({ gl, invalidate }: { gl: { domElement: HTMLCanvasElement }; invalidate: () => void }) => {
      const el = gl.domElement;
      el.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        setLost(true);
      });
      el.addEventListener("webglcontextrestored", () => {
        setLost(false);
        invalidate();
      });
    },
    [],
  );

  const hw = config.hardware;
  return (
    <SceneBoundary fallback={(err) => <FailureNotice reason={err.message} onFailure={onFailure} />}>
      <div
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        data-testid="scene"
        data-ready="true"
        data-parts={layout.parts.map((p) => p.id).join(",")}
        data-accessories={layout.accessories.map((a) => a.acc.id).join(",")}
        data-length={config.length}
      >
        <Canvas
          frameloop="demand"
          shadows="percentage"
          dpr={low ? [1, 1.5] : [1, 2]}
          camera={{ fov: 38, near: 0.3, far: 2000, position: [-20, 28, -34] }}
          gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
          onCreated={created}
          onPointerMissed={() => select(null)}
        >
          <SkyAndLight center={center} radius={radius} shadowSize={low ? 1024 : 2048} low={low} showLake={showLake} />
          {showLake && <Lake low={low} animate={!low && !reduceMotion} />}
          {showLake && showScaleCanoe && <Suspense fallback={null}><ScaleCanoe layout={layout} /></Suspense>}
          <Suspense fallback={null}>
            <DockModel
              layout={layout}
              series={config.series}
              color={config.color}
              caps={hw["POLE-CAP"] ?? 0}
              bumpers={hw.BUMPER ?? 0}
              cleats={hw.CLEAT ?? 0}
              shoreWheels={hw["SHORE-WHEEL"] ?? 0}
            />
          </Suspense>
          <Selection layout={layout} />
          <PlacementMarkers config={config} layout={layout} />
          {showDims && <Dimensions layout={layout} />}
          <CameraRig bounds={layout.bounds} focusCenter={focusCenter} />
        </Canvas>
        {lost && (
          <div role="status" className="absolute inset-0 grid place-items-center bg-black/40 text-white text-sm">
            Graphics context lost. Restoring…
          </div>
        )}
      </div>
    </SceneBoundary>
  );
}

function FailureNotice({ reason, onFailure }: { reason: string; onFailure: (r: string) => void }) {
  useEffect(() => onFailure(reason), [reason, onFailure]);
  return null;
}
