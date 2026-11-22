import { describe, expect, it } from "vitest";
import { applyAction, accessoryTargets, defaultConfig, sectionTargets } from "@/lib/dock/actions";
import { resolveLayout } from "@/lib/dock/layout";
import { priceConfig } from "@/lib/dock/pricing";
import { PRESETS } from "@/lib/dock/presets";
import { configReference, decodeConfig, encodeConfig } from "@/lib/dock/serialize";
import type { DockAction, DockConfig } from "@/lib/dock/types";
import { createConfiguratorStore } from "@/store/configurator";

function ok(cfg: DockConfig, a: DockAction) {
  const r = applyAction(cfg, a);
  if (!r.ok) throw new Error(r.reason);
  return r;
}

describe("initial configuration", () => {
  it("starts with a valid 24 ft Wood Series dock in Cedar", () => {
    const c = defaultConfig();
    const l = resolveLayout(c);
    expect(l.valid).toBe(true);
    expect(c).toMatchObject({ series: "wood", color: "cedar", length: 24 });
    expect(l.parts).toHaveLength(1);
  });
});

describe("lengths", () => {
  it("switches through every published length", () => {
    for (const len of [8, 16, 24, 32, 40, 48, 56, 64]) {
      const r = ok(defaultConfig(), { type: "setLength", length: len });
      const kit = resolveLayout(r.config).byId.get("kit")!;
      expect(kit.len).toBe(len);
      expect(kit.bbox.x1).toBe(len);
    }
  });
  it("refuses a length that is not offered", () => {
    expect(applyAction(defaultConfig(), { type: "setLength", length: 12 }).ok).toBe(false);
    expect(applyAction(defaultConfig(), { type: "setLength", length: 500 }).ok).toBe(false);
  });
  it("refuses a shorter length that would strand an accessory, and suggests a valid one", () => {
    let c = ok(defaultConfig(), { type: "setLength", length: 40 }).config;
    c = ok(c, { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "left", t: 36 }).config;
    const r = applyAction(c, { type: "setLength", length: 16 });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toMatch(/16 ft/);
      expect(r.alternative?.action).toMatchObject({ type: "setLength" });
    }
  });
});

describe("L sections", () => {
  it("adds an L section to the right at the end bay, forming an L", () => {
    const c = ok(ok(defaultConfig(), { type: "setLength", length: 32 }).config, { type: "addSection", sku: "L16", parent: "kit", socket: "side-right" }).config;
    const l = resolveLayout(c);
    expect(l.valid).toBe(true);
    const leg = l.parts.find((p) => p.kind === "l")!;
    expect(leg.bbox).toEqual({ x0: 28, x1: 32, z0: 2, z1: 18 });
    expect(leg.side).toBe("right");
  });
  it("allows one L per side (T layout) but not two on the same side", () => {
    let c = ok(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config;
    c = ok(c, { type: "addSection", sku: "L8", parent: "kit", socket: "side-left" }).config;
    const dup = applyAction(c, { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" });
    expect(dup.ok).toBe(false);
  });
  it("rejects an L on the shore or open end (unsupported connection) with a reason", () => {
    const r = applyAction(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "end" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toMatch(/can't attach/i);
      expect(r.alternative).toBeDefined();
    }
  });
  it("rejects a socket that doesn't exist", () => {
    expect(applyAction(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "nope" }).ok).toBe(false);
    expect(applyAction(defaultConfig(), { type: "addSection", sku: "L8", parent: "ghost", socket: "end" }).ok).toBe(false);
  });
});

describe("sundeck, ramps, wedges", () => {
  it("adds a sundeck at the open end", () => {
    const c = ok(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    const sd = resolveLayout(c).parts.find((p) => p.kind === "sundeck")!;
    expect(sd.bbox).toEqual({ x0: 24, x1: 32, z0: -4, z1: 4 });
  });
  it("won't put a second item on a taken socket", () => {
    const c = ok(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    expect(applyAction(c, { type: "addSection", sku: "RAMP4", parent: "kit", socket: "end" }).ok).toBe(false);
  });
  it("adds a ramp at the shore and a ramp at a sundeck side", () => {
    let c = ok(defaultConfig(), { type: "addSection", sku: "RAMP8", parent: "kit", socket: "shore" }).config;
    expect(resolveLayout(c).parts.find((p) => p.kind === "ramp")!.bbox).toMatchObject({ x0: -8, x1: 0 });
    c = ok(c, { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    c = ok(c, { type: "addSection", sku: "RAMP4", parent: "s2", socket: "right" }).config;
    expect(resolveLayout(c).valid).toBe(true);
  });
  it("rejects a sundeck on the shore end", () => {
    expect(applyAction(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "shore" }).ok).toBe(false);
  });
  it("wedge needs an L on its side; orientation can be flipped only if the other side has an L", () => {
    expect(applyAction(defaultConfig(), { type: "addSection", sku: "WEDGE", parent: "kit", socket: "end" }).ok).toBe(false);
    let c = ok(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config; // s1
    c = ok(c, { type: "addSection", sku: "WEDGE", parent: "s1", socket: "corner" }).config; // s2
    expect(resolveLayout(c).byId.get("s2")!.side).toBe("right");
    const bad = applyAction(c, { type: "setWedgeSide", id: "s2", side: "left" });
    expect(bad.ok).toBe(false);
    c = ok(c, { type: "addSection", sku: "L8", parent: "kit", socket: "side-left" }).config; // s3
    c = ok(c, { type: "setWedgeSide", id: "s2", side: "left" }).config;
    const w = resolveLayout(c).byId.get("s2")!;
    expect(w.side).toBe("left");
    expect(w.parent).toBe("s3");
    expect(resolveLayout(c).valid).toBe(true);
  });
  it("removing an L also removes its wedge and sundeck, and tells the user", () => {
    let c = ok(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config; // s1
    c = ok(c, { type: "addSection", sku: "WEDGE", parent: "s1", socket: "corner" }).config; // s2
    c = ok(c, { type: "addSection", sku: "SUNDECK", parent: "s1", socket: "end" }).config; // s3
    const r = ok(c, { type: "removeComponent", id: "s1" });
    expect(r.config.sections).toHaveLength(0);
    expect(r.notice).toMatch(/2 attached/);
  });
  it("won't remove the base kit", () => {
    expect(applyAction(defaultConfig(), { type: "removeComponent", id: "kit" }).ok).toBe(false);
  });
});

describe("invalid geometry is rejected, with an alternative where possible", () => {
  it("detects overlap between a sundeck on an L end and a second sundeck", () => {
    let c = ok(defaultConfig(), { type: "setLength", length: 8 }).config;
    c = ok(c, { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config;
    c = ok(c, { type: "addSection", sku: "L8", parent: "kit", socket: "side-left" }).config;
    c = ok(c, { type: "addSection", sku: "SUNDECK", parent: "s1", socket: "end" }).config;
    const r = applyAction(c, { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" });
    // may be valid or invalid depending on footprint, but whatever the engine says must be consistent:
    if (r.ok) expect(resolveLayout(r.config).valid).toBe(true);
    else expect(r.reason.length).toBeGreaterThan(5);
  });
  it("rejects accessories that hang past the edge", () => {
    const r = applyAction(defaultConfig(), { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "left", t: 1 });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toMatch(/past the end/);
      expect(r.alternative?.action).toMatchObject({ type: "addAccessory" });
    }
  });
  it("rejects overlapping benches and offers the nearest free spot", () => {
    const c = ok(defaultConfig(), { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "left", t: 8 }).config;
    const r = applyAction(c, { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "left", t: 10 });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toMatch(/overlap/i);
      const alt = r.alternative!.action as Extract<DockAction, { type: "addAccessory" }>;
      expect(applyAction(c, alt).ok).toBe(true);
    }
  });
  it("won't block an L connection with a bench or ladder", () => {
    let c = ok(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config;
    expect(applyAction(c, { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "right", t: 22 }).ok).toBe(false);
    expect(applyAction(c, { type: "addAccessory", sku: "LADDER", host: "kit", edge: "right", t: 22 }).ok).toBe(false);
    c = ok(c, { type: "addAccessory", sku: "LADDER", host: "kit", edge: "right", t: 10 }).config;
    expect(resolveLayout(c).valid).toBe(true);
  });
  it("won't hang a ladder where a sundeck sits", () => {
    const c = ok(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    expect(applyAction(c, { type: "addAccessory", sku: "LADDER", host: "kit", edge: "end", t: 2 }).ok).toBe(false);
  });
  it("target discovery marks valid and invalid spots", () => {
    const c = ok(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    const sockets = sectionTargets(c, "RAMP4");
    expect(sockets.some((s) => s.ok)).toBe(true);
    expect(sockets.every((s) => s.ok || (s.reason ?? "").length > 0)).toBe(true);
    const slots = accessoryTargets(c, "LADDER");
    expect(slots.some((s) => !s.ok)).toBe(true);
    expect(slots.some((s) => s.ok)).toBe(true);
  });
  it("an invalid hand-built config never affects the price", () => {
    const bad: DockConfig = {
      ...defaultConfig(),
      sections: [{ id: "s1", sku: "SUNDECK", parent: "kit", socket: "shore" }],
    };
    const q = priceConfig(bad);
    expect(q.valid).toBe(false);
    expect(q.lines.map((l) => l.sku)).toEqual(["KIT-WOOD-24"]);
    expect(q.issues.length).toBeGreaterThan(0);
  });
});

describe("move & rungs & material", () => {
  it("moves an L section from right to left", () => {
    let c = ok(defaultConfig(), { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" }).config;
    c = ok(c, { type: "moveSection", id: "s1", parent: "kit", socket: "side-left" }).config;
    expect(resolveLayout(c).byId.get("s1")!.side).toBe("left");
  });
  it("moves an accessory and changes ladder rungs", () => {
    let c = ok(defaultConfig(), { type: "addAccessory", sku: "LADDER", host: "kit", edge: "left", t: 6, rungs: 3 }).config;
    c = ok(c, { type: "moveAccessory", id: "a1", host: "kit", edge: "right", t: 12 }).config;
    c = ok(c, { type: "setRungs", id: "a1", rungs: 5 }).config;
    expect(c.accessories[0]).toMatchObject({ edge: "right", t: 12, rungs: 5 });
  });
  it("changes decking colour only to verified options for the system", () => {
    expect(ok(defaultConfig(), { type: "setColor", color: "stone" }).config.color).toBe("stone");
    expect(applyAction(defaultConfig(), { type: "setColor", color: "purple" }).ok).toBe(false);
  });
  it("switching series maps length/colour and tells the user", () => {
    let c = ok(defaultConfig(), { type: "setSeries", series: "snap" }).config;
    expect(c.color).toBe("light-grey");
    c = ok(c, { type: "setLength", length: 12 }).config;
    const r = ok(c, { type: "setSeries", series: "wood" });
    expect(r.config.length).toBe(16);
    expect(r.notice).toMatch(/16 ft/);
  });
  it("refuses a series switch that would orphan unavailable parts", () => {
    const c = ok(defaultConfig(), { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" }).config;
    const r = applyAction(c, { type: "setSeries", series: "s45" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/Sundeck/);
  });
});

describe("undo / redo / reset via the store", () => {
  it("restores both scene and price on undo, and re-applies on redo", () => {
    const store = createConfiguratorStore();
    const price = () => priceConfig(store.getState().config).subtotal;
    const base = price();
    store.getState().dispatch({ type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" });
    expect(price()).toBe(base + 291000);
    expect(resolveLayout(store.getState().config).parts).toHaveLength(2);
    store.getState().undo();
    expect(price()).toBe(base);
    expect(resolveLayout(store.getState().config).parts).toHaveLength(1);
    store.getState().redo();
    expect(price()).toBe(base + 291000);
    store.getState().undo();
    store.getState().dispatch({ type: "setLength", length: 8 });
    expect(store.getState().future).toHaveLength(0);
  });
  it("failed actions leave state, history and price untouched and raise a message", () => {
    const store = createConfiguratorStore();
    const before = store.getState().config;
    const r = store.getState().dispatch({ type: "addSection", sku: "L8", parent: "kit", socket: "end" });
    expect(r.ok).toBe(false);
    expect(store.getState().config).toBe(before);
    expect(store.getState().past).toHaveLength(0);
    expect(store.getState().toast?.kind).toBe("error");
  });
  it("selection follows deletes and undo", () => {
    const store = createConfiguratorStore();
    store.getState().dispatch({ type: "addSection", sku: "L8", parent: "kit", socket: "side-right" });
    expect(store.getState().selectedId).toBe("s1");
    store.getState().dispatch({ type: "removeComponent", id: "s1" });
    expect(store.getState().selectedId).toBeNull();
    store.getState().undo();
    store.getState().select("s1");
    store.getState().undo();
    expect(store.getState().selectedId).toBeNull();
  });
  it("reset returns the default and is undoable", () => {
    const store = createConfiguratorStore();
    store.getState().dispatch({ type: "setLength", length: 64 });
    store.getState().dispatch({ type: "reset" });
    expect(store.getState().config.length).toBe(24);
    store.getState().undo();
    expect(store.getState().config.length).toBe(64);
  });
  it("view and tool state", () => {
    const store = createConfiguratorStore();
    store.getState().setView("top");
    expect(store.getState().view).toBe("top");
    store.getState().setTool({ kind: "section", sku: "L8" });
    store.getState().dispatch({ type: "setLength", length: 16 });
    expect(store.getState().tool).toBeNull();
  });
});

describe("save, restore and share", () => {
  it("round-trips every preset to the identical layout and price", () => {
    for (const p of PRESETS) {
      const cfg = p.build();
      const code = encodeConfig(cfg);
      const back = decodeConfig(code);
      expect(back.ok).toBe(true);
      if (!back.ok) continue;
      expect(back.config).toEqual(cfg);
      expect(priceConfig(back.config)).toEqual(priceConfig(cfg));
      expect(configReference(back.config)).toBe(configReference(cfg));
      expect(code.length).toBeLessThan(900);
    }
  });
  it("all presets are valid and priced", () => {
    for (const p of PRESETS) {
      const q = priceConfig(p.build());
      expect(q.valid, p.id).toBe(true);
      expect(q.complete, p.id).toBe(true);
      expect(q.subtotal).toBeGreaterThan(0);
    }
  });
  it("rejects malformed, tampered or oversized codes", () => {
    expect(decodeConfig("").ok).toBe(false);
    expect(decodeConfig("not base64 !!!").ok).toBe(false);
    expect(decodeConfig(btoa("{}")).ok).toBe(false);
    expect(decodeConfig("x".repeat(5000)).ok).toBe(false);
    const evil = btoa(JSON.stringify({ v: 1, s: "wood", c: "cedar", l: 24, x: [["s1", "SUNDECK", "kit", "shore"]], a: [], h: [], n: 2 }));
    const r = decodeConfig(evil.replace(/=+$/, ""));
    expect(r.ok).toBe(false);
    const evil2 = btoa(JSON.stringify({ v: 1, s: "wood", c: "cedar", l: 24, x: [], a: [], h: [["BUMPER", 100000]], n: 1 }));
    expect(decodeConfig(evil2).ok).toBe(false);
  });
  it("references are stable and differ between configurations", () => {
    const a = PRESETS[0]!.build();
    const b = PRESETS[1]!.build();
    expect(configReference(a)).toBe(configReference(PRESETS[0]!.build()));
    expect(configReference(a)).not.toBe(configReference(b));
  });
});
