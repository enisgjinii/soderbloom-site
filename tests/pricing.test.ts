import { describe, expect, it } from "vitest";
import { ACCESSORIES, SERIES, usd } from "@/data/catalog";
import { applyAction, defaultConfig } from "@/lib/dock/actions";
import { formatUSD, priceConfig } from "@/lib/dock/pricing";
import type { DockAction, DockConfig } from "@/lib/dock/types";

function build(...actions: DockAction[]): DockConfig {
  let cfg = defaultConfig();
  for (const a of actions) {
    const r = applyAction(cfg, a);
    if (!r.ok) throw new Error(r.reason);
    cfg = r.config;
  }
  return cfg;
}

describe("published 2026 straight kit prices (Sunwalk Wood Series)", () => {
  const expected: Record<number, number> = { 8: 1455, 16: 2311, 24: 3766, 32: 4622, 40: 6078, 48: 6934, 56: 8389, 64: 9245 };
  for (const [len, price] of Object.entries(expected)) {
    it(`${len} ft kit = $${price}`, () => {
      const q = priceConfig(build({ type: "setLength", length: Number(len) }));
      expect(q.valid).toBe(true);
      expect(q.subtotal).toBe(usd(price));
      expect(q.lines).toHaveLength(1);
      expect(q.complete).toBe(true);
    });
  }

  it("never derives a kit price by multiplying (16 ft ≠ 2 × 8 ft, 24 ft ≠ 3 × 8 ft; each is looked up)", () => {
    const k = SERIES.wood.kitPrices;
    expect(k[16]).not.toBe(k[8]! * 2);
    expect(k[24]).not.toBe(k[8]! * 3);
    expect(k[40]).not.toBe(k[8]! * 5);
  });

  it("treats 70+ ft as custom: no price, flagged pending, never a fixed price", () => {
    const q = priceConfig(build({ type: "setLength", length: 72 }));
    expect(q.valid).toBe(true);
    expect(q.lines[0]!.unitPrice).toBeNull();
    expect(q.lines[0]!.pending).toMatch(/call/i);
    expect(q.subtotal).toBe(0);
    expect(q.complete).toBe(false);
    expect(q.pendingCount).toBe(1);
  });

  it("custom kit does not hide the priced extras", () => {
    const q = priceConfig(build({ type: "setLength", length: 80 }, { type: "setHardware", sku: "CLEAT", qty: 2 }));
    expect(q.subtotal).toBe(usd(128));
    expect(q.pendingCount).toBe(1);
  });
});

describe("add-on sections", () => {
  it("prices L sections, sundeck, wedge and ramps from the catalog", () => {
    const cfg = build(
      { type: "setLength", length: 32 },
      { type: "addSection", sku: "L8", parent: "kit", socket: "side-left" },
      { type: "addSection", sku: "L16", parent: "kit", socket: "side-right" },
      { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" },
      { type: "addSection", sku: "RAMP4", parent: "kit", socket: "shore" },
    );
    const q = priceConfig(cfg);
    expect(q.subtotal).toBe(usd(4622 + 1455 + 2311 + 2910 + 455));
  });

  it("prices a 4×8 ramp and a right wedge", () => {
    let cfg = build({ type: "setLength", length: 24 }, { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" });
    cfg = build(
      { type: "setLength", length: 24 },
      { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" },
      { type: "addSection", sku: "WEDGE", parent: "s1", socket: "corner" },
      { type: "addSection", sku: "RAMP8", parent: "kit", socket: "shore" },
    );
    expect(priceConfig(cfg).subtotal).toBe(usd(3766 + 1455 + 744 + 803));
  });

  it("groups repeated sections into one line with quantity", () => {
    const cfg = build(
      { type: "setLength", length: 16 },
      { type: "addSection", sku: "L8", parent: "kit", socket: "side-left" },
      { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" },
    );
    const l8 = priceConfig(cfg).lines.find((l) => l.sku === "L8")!;
    expect(l8.qty).toBe(2);
    expect(l8.total).toBe(usd(2910));
  });
});

describe("accessories", () => {
  it("prices benches, ladders by rungs, steps", () => {
    const cfg = build(
      { type: "setLength", length: 32 },
      { type: "addAccessory", sku: "BENCH-AL", host: "kit", edge: "left", t: 8 },
      { type: "addAccessory", sku: "BENCH-VINYL", host: "kit", edge: "left", t: 16 },
      { type: "addAccessory", sku: "LADDER", host: "kit", edge: "right", t: 10, rungs: 3 },
      { type: "addAccessory", sku: "LADDER", host: "kit", edge: "right", t: 20, rungs: 5 },
      { type: "addAccessory", sku: "STEPS", host: "kit", edge: "left", t: 26 },
    );
    const q = priceConfig(cfg);
    expect(q.subtotal).toBe(usd(4622 + 444 + 508 + 287 * 2 + 637));
    expect(q.lines.filter((l) => l.sku.startsWith("LADDER"))).toHaveLength(2);
  });

  it("counts hardware by unit: poles per foot at $11.50, cleats, clips", () => {
    const cfg = build(
      { type: "setLength", length: 8 },
      { type: "setHardware", sku: "POLE", qty: 10 },
      { type: "setHardware", sku: "CLEAT", qty: 3 },
      { type: "setHardware", sku: "CLIP", qty: 4 },
      { type: "setHardware", sku: "SHORE-WHEEL", qty: 1 },
    );
    const q = priceConfig(cfg);
    expect(q.lines.find((l) => l.sku === "POLE")!.total).toBe(11500);
    expect(q.subtotal).toBe(usd(1455 + 115 + 64 * 3 + 27 * 4 + 230));
  });

  it("does not charge for poles/wheels already included in the kit", () => {
    const q = priceConfig(build({ type: "setLength", length: 24 }));
    expect(q.lines.map((l) => l.sku)).toEqual(["KIT-WOOD-24"]);
  });

  it("flags unit-unverified hardware", () => {
    const q = priceConfig(build({ type: "setHardware", sku: "CLEAT", qty: 1 }));
    expect(q.lines.find((l) => l.sku === "CLEAT")!.note).toMatch(/assumed/i);
    expect(ACCESSORIES.CLEAT.unitVerified).toBe(false);
  });

  it("rejects invalid quantities", () => {
    const base = defaultConfig();
    for (const qty of [-1, 1.5, 9999, Number.NaN]) {
      const r = applyAction(base, { type: "setHardware", sku: "BUMPER", qty });
      expect(r.ok).toBe(false);
    }
  });
});

describe("changing and removing recalculates", () => {
  it("switching kit length updates the price from the table", () => {
    let cfg = build({ type: "setLength", length: 16 });
    expect(priceConfig(cfg).subtotal).toBe(usd(2311));
    cfg = build({ type: "setLength", length: 16 }, { type: "setLength", length: 40 });
    expect(priceConfig(cfg).subtotal).toBe(usd(6078));
  });

  it("removing a component removes it from the quote", () => {
    const cfg = build({ type: "setLength", length: 16 }, { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" });
    expect(priceConfig(cfg).subtotal).toBe(usd(2311 + 2910));
    const r = applyAction(cfg, { type: "removeComponent", id: "s1" });
    if (!r.ok) throw new Error(r.reason);
    expect(priceConfig(r.config).subtotal).toBe(usd(2311));
  });
});

describe("other decking systems use their own price books", () => {
  it("45 Series 16 ft = $1,760, 8' L = $1,056, ramps $399 / $699", () => {
    const cfg = build(
      { type: "setSeries", series: "s45" },
      { type: "setLength", length: 16 },
      { type: "addSection", sku: "L8", parent: "kit", socket: "side-right" },
      { type: "addSection", sku: "RAMP4", parent: "kit", socket: "shore" },
    );
    expect(priceConfig(cfg).subtotal).toBe(usd(1760 + 1056 + 399));
  });

  it("Snap Decking has 12 ft and 72 ft kits", () => {
    expect(priceConfig(build({ type: "setSeries", series: "snap" }, { type: "setLength", length: 12 })).subtotal).toBe(usd(1829));
    expect(priceConfig(build({ type: "setSeries", series: "snap" }, { type: "setLength", length: 72 })).subtotal).toBe(usd(9347));
  });

  it("does not offer sections that the flyer does not price", () => {
    const snap = build({ type: "setSeries", series: "snap" });
    const r = applyAction(snap, { type: "addSection", sku: "SUNDECK", parent: "kit", socket: "end" });
    expect(r.ok).toBe(false);
  });
});

describe("currency formatting", () => {
  it("formats whole and fractional dollars", () => {
    expect(formatUSD(usd(1455))).toBe("$1,455");
    expect(formatUSD(usd(1455), { cents: true })).toBe("$1,455.00");
    expect(formatUSD(usd(11.5))).toBe("$11.50");
    expect(formatUSD(0)).toBe("$0");
    expect(formatUSD(usd(10234.7))).toBe("$10,234.70");
  });

  it("uses integer cents with no float drift", () => {
    expect(usd(11.5) * 3).toBe(3450);
    expect(usd(0.1) + usd(0.2)).toBe(30);
  });
});
