/**
 * Pricing engine. Pure, UI-independent, and the only place prices are computed.
 * All maths is in integer cents. The server re-runs this on every quote request.
 */
import {
  ACCESSORIES,
  ADD_ON_SPECS,
  CURRENCY,
  HARDWARE_SKUS,
  MAX_HARDWARE_QTY,
  PRICE_BOOK_CAPTURED_ON,
  PRICE_BOOK_VERSION,
  QUOTE_DISCLAIMER,
  SERIES,
  kitSku,
  type HardwareSku,
} from "@/data/catalog";
import { resolveLayout } from "./layout";
import type { DockConfig, Issue } from "./types";

export type LineCategory = "kit" | "section" | "accessory" | "hardware";

export interface QuoteLine {
  key: string;
  sku: string;
  name: string;
  category: LineCategory;
  qty: number;
  unit: string;
  /** cents, or null when the price must be confirmed */
  unitPrice: number | null;
  total: number | null;
  /** set when the line has no price yet */
  pending?: string;
  note?: string;
  /** component ids in the layout that this line covers */
  ids: string[];
}

export interface Quote {
  priceBookVersion: string;
  priceBookCapturedOn: string;
  currency: typeof CURRENCY;
  series: string;
  seriesName: string;
  lines: QuoteLine[];
  /** sum of priced lines, in cents */
  subtotal: number;
  pendingCount: number;
  /** true when every line has a price */
  complete: boolean;
  valid: boolean;
  issues: Issue[];
  disclaimer: string;
}

const line = (l: Omit<QuoteLine, "total"> & { total?: number | null }): QuoteLine => ({
  ...l,
  total: l.unitPrice === null ? null : l.unitPrice * l.qty,
});

export function priceConfig(cfg: DockConfig): Quote {
  const layout = resolveLayout(cfg);
  const series = SERIES[cfg.series];
  const lines: QuoteLine[] = [];

  if (series) {
    // Straight kit. A kit price is looked up, never derived from another length.
    const kitPrice = series.kitPrices[cfg.length];
    const isStandard = kitPrice !== undefined;
    lines.push(
      line({
        key: "kit",
        sku: kitSku(cfg.series, cfg.length),
        name: `${cfg.length} ft straight dock kit — ${series.name}`,
        category: "kit",
        qty: 1,
        unit: "kit",
        unitPrice: isStandard ? kitPrice : null,
        pending: isStandard ? undefined : "Custom length: Soderbloom's price list says to call for pricing",
        note: "Includes poles, wheels & hardware for a standard configuration",
        ids: ["kit"],
      }),
    );

    // Valid add-on sections only (invalid ones never reach the price).
    const bySku = new Map<string, string[]>();
    for (const p of layout.parts) {
      if (!p.sku) continue;
      bySku.set(p.sku, [...(bySku.get(p.sku) ?? []), p.id]);
    }
    for (const [sku, ids] of bySku) {
      const spec = ADD_ON_SPECS[sku as keyof typeof ADD_ON_SPECS];
      const unitPrice = series.addOns[sku as keyof typeof series.addOns];
      lines.push(
        line({
          key: `section-${sku}`,
          sku,
          name: spec.name,
          category: "section",
          qty: ids.length,
          unit: "each",
          unitPrice: unitPrice ?? null,
          pending: unitPrice === undefined ? "Price to be confirmed" : undefined,
          note: "Standard hardware included",
          ids,
        }),
      );
    }

    // Placed accessories, grouped. Ladders split by rung count.
    const accGroups = new Map<string, { sku: keyof typeof ACCESSORIES; label: string; ids: string[] }>();
    for (const a of layout.accessories) {
      const def = ACCESSORIES[a.acc.sku];
      const key = a.acc.sku === "LADDER" ? `LADDER-${a.acc.rungs ?? 4}` : a.acc.sku;
      const label = a.acc.sku === "LADDER" ? `${def.name} (${a.acc.rungs ?? 4} rung)` : def.name;
      const g = accGroups.get(key) ?? { sku: a.acc.sku, label, ids: [] };
      g.ids.push(a.acc.id);
      accGroups.set(key, g);
    }
    for (const [key, g] of accGroups) {
      const def = ACCESSORIES[g.sku];
      lines.push(
        line({ key: `acc-${key}`, sku: key, name: g.label, category: "accessory", qty: g.ids.length, unit: "each", unitPrice: def.price, note: "Hardware included", ids: g.ids }),
      );
    }

    // Counted hardware.
    for (const sku of HARDWARE_SKUS) {
      const qty = cfg.hardware[sku];
      if (!qty || !Number.isInteger(qty) || qty < 0 || qty > MAX_HARDWARE_QTY[sku as HardwareSku]) continue;
      const def = ACCESSORIES[sku];
      lines.push(
        line({
          key: `hw-${sku}`,
          sku,
          name: def.name,
          category: "hardware",
          qty,
          unit: def.unit === "ft" ? "ft" : def.unit,
          unitPrice: def.price,
          note: def.unitVerified ? undefined : "Unit assumed — to be confirmed",
          ids: [],
        }),
      );
    }
  }

  const subtotal = lines.reduce((s, l) => s + (l.total ?? 0), 0);
  const pendingCount = lines.filter((l) => l.total === null).length;
  return {
    priceBookVersion: PRICE_BOOK_VERSION,
    priceBookCapturedOn: PRICE_BOOK_CAPTURED_ON,
    currency: CURRENCY,
    series: cfg.series,
    seriesName: series?.name ?? cfg.series,
    lines,
    subtotal,
    pendingCount,
    complete: pendingCount === 0 && layout.valid,
    valid: layout.valid,
    issues: layout.issues,
    disclaimer: QUOTE_DISCLAIMER,
  };
}

export function formatUSD(cents: number, opts: { cents?: boolean } = {}): string {
  const whole = cents % 100 === 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: opts.cents || !whole ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
