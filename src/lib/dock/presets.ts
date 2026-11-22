import type { DockAction, DockConfig } from "./types";
import { applyAction, defaultConfig } from "./actions";

export interface Preset {
  id: string;
  name: string;
  blurb: string;
  build: () => DockConfig;
}

/** Presets are built with the same validated actions as user edits. */
function run(steps: ((ctx: { ids: string[] }) => DockAction)[]): DockConfig {
  let cfg = defaultConfig();
  const ctx = { ids: [] as string[] };
  for (const step of steps) {
    const r = applyAction(cfg, step(ctx));
    if (!r.ok) throw new Error(`Preset step failed: ${r.reason}`);
    cfg = r.config;
    if (r.createdId) ctx.ids.push(r.createdId);
  }
  return cfg;
}

export const PRESETS: Preset[] = [
  {
    id: "straight-16",
    name: "16 ft straight",
    blurb: "A compact straight run for a small cabin or fishing spot.",
    build: () => run([() => ({ type: "setLength", length: 16 })]),
  },
  {
    id: "straight-32",
    name: "32 ft straight",
    blurb: "A long straight dock reaching out to deeper water.",
    build: () => run([() => ({ type: "setLength", length: 32 })]),
  },
  {
    id: "l-shaped",
    name: "L-shaped",
    blurb: "A 32 ft run with a 16 ft L section on the right for a boat slip.",
    build: () =>
      run([
        () => ({ type: "setLength", length: 32 }),
        () => ({ type: "addSection", sku: "L16", parent: "kit", socket: "side-right" }),
      ]),
  },
  {
    id: "sundeck",
    name: "With sundeck",
    blurb: "A 32 ft dock ending in an 8 × 8 ft sundeck, with a bench and ladder.",
    build: () =>
      run([
        () => ({ type: "setLength", length: 32 }),
        () => ({ type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }),
        (c) => ({ type: "addAccessory", sku: "BENCH-AL", host: c.ids[0]!, edge: "end", t: 4 }),
        () => ({ type: "addAccessory", sku: "LADDER", host: "kit", edge: "left", t: 20, rungs: 4 }),
      ]),
  },
  {
    id: "ramp-accessories",
    name: "Ramp & accessories",
    blurb: "A 24 ft dock with a 4 × 8 ft shore ramp, bench, ladder, steps and mooring hardware.",
    build: () =>
      run([
        () => ({ type: "setLength", length: 24 }),
        () => ({ type: "addSection", sku: "RAMP8", parent: "kit", socket: "shore" }),
        () => ({ type: "addAccessory", sku: "BENCH-VINYL", host: "kit", edge: "left", t: 12 }),
        () => ({ type: "addAccessory", sku: "LADDER", host: "kit", edge: "right", t: 20, rungs: 4 }),
        () => ({ type: "addAccessory", sku: "STEPS", host: "kit", edge: "end", t: 2 }),
        () => ({ type: "setHardware", sku: "BUMPER", qty: 2 }),
        () => ({ type: "setHardware", sku: "CLEAT", qty: 4 }),
        () => ({ type: "setHardware", sku: "SHORE-WHEEL", qty: 1 }),
      ]),
  },
];

export const presetById = (id: string) => PRESETS.find((p) => p.id === id);
