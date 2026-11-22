/**
 * Stable, validated (de)serialisation of a dock configuration. The code is a compact base64url
 * JSON string used for share links, local saves, PDF references and the quote API.
 * Untrusted input is parsed with zod and then re-validated by the layout engine, so a malformed
 * or hand-edited code can never produce an invalid configuration.
 */
import { z } from "zod";
import { MAX_ACCESSORIES, MAX_SECTIONS, SERIES } from "@/data/catalog";
import { resolveLayout } from "./layout";
import type { DockConfig } from "./types";

const SKU_SECTION = z.enum(["L8", "L16", "SUNDECK", "WEDGE", "RAMP4", "RAMP8"]);
const SKU_ACC = z.enum(["BENCH-AL", "BENCH-VINYL", "LADDER", "STEPS"]);
const SKU_HW = z.enum(["BUMPER", "DOCK-WHEEL", "SHORE-WHEEL", "POLE", "POLE-CAP", "CLEAT", "POST-BRACKET", "CLIP"]);
const id = z.string().regex(/^[a-z][0-9]{1,5}$/);

const compact = z.object({
  v: z.literal(1),
  s: z.enum(["wood", "s45", "snap"]),
  c: z.string().max(24),
  l: z.number().int().min(8).max(120),
  x: z.array(z.tuple([id, SKU_SECTION, z.union([id, z.literal("kit")]), z.string().max(16)])).max(MAX_SECTIONS),
  a: z
    .array(z.tuple([id, SKU_ACC, z.union([id, z.literal("kit")]), z.enum(["left", "right", "end"]), z.number().min(0).max(130), z.number().int().min(0).max(5)]))
    .max(MAX_ACCESSORIES),
  h: z.array(z.tuple([SKU_HW, z.number().int().min(0).max(200)])).max(8),
  n: z.number().int().min(1).max(100000),
});

const HW_ORDER = ["BUMPER", "CLEAT", "POLE-CAP", "SHORE-WHEEL", "DOCK-WHEEL", "POLE", "POST-BRACKET", "CLIP"] as const;

function toBase64Url(s: string): string {
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(s: string): string {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  return atob(b + "=".repeat((4 - (b.length % 4)) % 4));
}

export function encodeConfig(cfg: DockConfig): string {
  const c: z.infer<typeof compact> = {
    v: 1,
    s: cfg.series,
    c: cfg.color,
    l: cfg.length,
    x: cfg.sections.map((s) => [s.id, s.sku, s.parent, s.socket]),
    a: cfg.accessories.map((a) => [a.id, a.sku, a.host, a.edge, Math.round(a.t * 100) / 100, a.rungs ?? 0]),
    h: HW_ORDER.filter((k) => cfg.hardware[k]).map((k) => [k, cfg.hardware[k]!] as [typeof k, number]),
    n: cfg.nextId,
  };
  return toBase64Url(JSON.stringify(c));
}

export type DecodeResult = { ok: true; config: DockConfig } | { ok: false; error: string };

export function decodeConfig(code: string): DecodeResult {
  if (!code || code.length > 4000) return { ok: false, error: "That configuration code is empty or too long." };
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(code));
  } catch {
    return { ok: false, error: "That configuration code couldn't be read." };
  }
  const parsed = compact.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "That configuration code is malformed." };
  const c = parsed.data;
  if (!SERIES[c.s].deckColors.some((d) => d.id === c.c)) return { ok: false, error: "That configuration uses an unknown decking colour." };
  const config: DockConfig = {
    v: 1,
    series: c.s,
    color: c.c,
    length: c.l,
    sections: c.x.map(([sid, sku, parent, socket]) => ({ id: sid, sku, parent, socket })),
    accessories: c.a.map(([aid, sku, host, edge, t, rungs]) => ({
      id: aid, sku, host, edge, t,
      rungs: sku === "LADDER" ? ((rungs === 3 || rungs === 4 || rungs === 5 ? rungs : 4) as 3 | 4 | 5) : undefined,
    })),
    hardware: Object.fromEntries(c.h.filter(([, q]) => q > 0)),
    nextId: c.n,
  };
  const layout = resolveLayout(config);
  if (!layout.valid) return { ok: false, error: `That configuration isn't valid: ${layout.issues[0]!.message}` };
  return { ok: true, config };
}

/** Short, stable, human-friendly reference for a configuration (FNV-1a over its code). */
export function configReference(cfg: DockConfig): string {
  const code = encodeConfig(cfg);
  let h = 0x811c9dc5;
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `AL-${h.toString(36).toUpperCase().padStart(7, "0")}`;
}
