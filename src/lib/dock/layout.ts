/**
 * Pure layout engine: DockConfig -> resolved plan geometry, sockets, validation.
 * No React, no three.js. All units are feet.
 */
import {
  ACCESSORIES,
  ADD_ON_SPECS,
  DOCK_WIDTH_FT,
  HARDWARE_SKUS,
  MAX_ACCESSORIES,
  MAX_HARDWARE_QTY,
  MAX_SECTIONS,
  SERIES,
  allLengths,
  type AddOnSku,
  type PlacedAccessorySku,
  type SectionType,
} from "@/data/catalog";
import type {
  DockConfig,
  Edge,
  Issue,
  Part,
  PlacedAccessory,
  PlacedSection,
  Rect,
  ResolvedAccessory,
  ResolvedLayout,
  Socket,
  Vec2,
} from "./types";

const EPS = 1e-6;

/* ---------------------------- vector helpers ---------------------------- */
const add = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Vec2, k: number): Vec2 => [a[0] * k, a[1] * k];
const sub = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];
/** right-hand direction when facing `dir` (+x facing -> +z right) */
export const rightOf = (dir: Vec2): Vec2 => [-dir[1], dir[0]];
export const dist = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function bboxOf(points: Vec2[]): Rect {
  const xs = points.map((p) => p[0]);
  const zs = points.map((p) => p[1]);
  return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
}
/** True only for real area overlap; touching edges are fine. */
export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x0 < b.x1 - EPS && b.x0 < a.x1 - EPS && a.z0 < b.z1 - EPS && b.z0 < a.z1 - EPS;
}
export const rectCenter = (r: Rect): Vec2 => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
const unionRect = (a: Rect, b: Rect): Rect => ({
  x0: Math.min(a.x0, b.x0),
  z0: Math.min(a.z0, b.z0),
  x1: Math.max(a.x1, b.x1),
  z1: Math.max(a.z1, b.z1),
});

/* ------------------------------ part builders ---------------------------- */

function rectPoly(origin: Vec2, dir: Vec2, len: number, wid: number): Vec2[] {
  const r = rightOf(dir);
  const sR = add(origin, mul(r, wid / 2));
  const sL = sub(origin, mul(r, wid / 2));
  const far = mul(dir, len);
  return [sL, sR, add(sR, far), add(sL, far)];
}

const SOCKET_LABELS: Record<string, string> = {
  shore: "Shore end",
  end: "Open end",
  "side-left": "Left side, end bay",
  "side-right": "Right side, end bay",
  left: "Left side",
  right: "Right side",
  corner: "Inside corner",
};

function mkSocket(part: string, name: string, at: Vec2, dir: Vec2, accepts: SectionType[]): Socket {
  return { id: `${part}:${name}`, part, name, label: SOCKET_LABELS[name] ?? name, at, dir, accepts };
}

function buildKit(length: number): Part {
  const origin: Vec2 = [0, 0];
  const dir: Vec2 = [1, 0];
  const poly = rectPoly(origin, dir, length, DOCK_WIDTH_FT);
  const legs: Vec2[] = [];
  const half = DOCK_WIDTH_FT / 2 + 0.08;
  const stations: number[] = [];
  for (let x = 8; x <= length + EPS; x += 8) stations.push(x);
  if (length % 8 !== 0) stations.push(length);
  for (const x of [1.5, ...stations]) legs.push([x, -half], [x, half]);
  const r = rightOf(dir);
  return {
    id: "kit",
    kind: "kit",
    label: `${length} ft straight kit`,
    origin,
    dir,
    len: length,
    wid: DOCK_WIDTH_FT,
    poly,
    bbox: bboxOf(poly),
    sockets: [
      mkSocket("kit", "shore", origin, [-1, 0], ["ramp"]),
      mkSocket("kit", "end", [length, 0], dir, ["sundeck", "ramp"]),
      mkSocket("kit", "side-left", [length - DOCK_WIDTH_FT / 2, -DOCK_WIDTH_FT / 2], mul(r, -1), ["l"]),
      mkSocket("kit", "side-right", [length - DOCK_WIDTH_FT / 2, DOCK_WIDTH_FT / 2], r, ["l"]),
    ],
    legs,
  };
}

function buildSection(sec: PlacedSection, parent: Part, socket: Socket): Part {
  const spec = ADD_ON_SPECS[sec.sku];
  const id = sec.id;
  if (spec.type === "wedge") {
    // Triangle filling the inside corner of an L junction. Right-angle vertex at socket.at.
    const side = parent.side ?? "right";
    const sign = side === "right" ? 1 : -1;
    const c = socket.at;
    const poly: Vec2[] = [c, [c[0] - spec.len, c[1]], [c[0], c[1] + sign * spec.len]];
    return {
      id, kind: "wedge", sku: sec.sku, label: `${side === "left" ? "Left" : "Right"} wedge`,
      origin: c, dir: [-1, 0], len: spec.len, wid: spec.len, poly, bbox: bboxOf(poly),
      side, parent: parent.id, socketName: socket.name, sockets: [], legs: [],
    };
  }
  const origin = socket.at;
  const dir = socket.dir;
  const poly = rectPoly(origin, dir, spec.len, spec.wid);
  const r = rightOf(dir);
  const halfW = spec.wid / 2 + 0.08;
  const endC = add(origin, mul(dir, spec.len));
  const legs: Vec2[] = [];
  const sockets: Socket[] = [];
  let side: "left" | "right" | undefined;
  if (spec.type === "l") {
    side = socket.name === "side-left" ? "left" : "right";
    legs.push(add(endC, mul(r, halfW)), add(endC, mul(r, -halfW)));
    if (spec.len > 8) {
      const mid = add(origin, mul(dir, spec.len - 8));
      legs.push(add(mid, mul(r, halfW)), add(mid, mul(r, -halfW)));
    }
    // `socket.at` is the middle of the junction on the kit's edge (x = L-2, z = ±2).
    // The inside corner (for wedges) is on the shore side of the leg, on the kit's edge: (L-4, ±2).
    const cornerOnEdge: Vec2 = [socket.at[0] - DOCK_WIDTH_FT / 2, socket.at[1]];
    sockets.push(mkSocket(id, "end", endC, dir, ["sundeck", "ramp"]), mkSocket(id, "corner", cornerOnEdge, [-1, 0], ["wedge"]));
  } else if (spec.type === "sundeck") {
    for (const k of [-1, 1]) {
      legs.push(add(endC, mul(r, k * halfW + 0)));
      legs.push(add(origin, mul(r, k * halfW)));
    }
    sockets.push(
      mkSocket(id, "end", endC, dir, ["ramp"]),
      mkSocket(id, "left", add(add(origin, mul(dir, spec.len / 2)), mul(r, -spec.wid / 2)), mul(r, -1), ["ramp"]),
      mkSocket(id, "right", add(add(origin, mul(dir, spec.len / 2)), mul(r, spec.wid / 2)), r, ["ramp"]),
    );
  }
  return {
    id, kind: spec.type, sku: sec.sku, label: spec.name, origin, dir, len: spec.len, wid: spec.wid,
    poly, bbox: bboxOf(poly), side, parent: parent.id, socketName: socket.name, sockets, legs,
  };
}

/* ------------------------------- accessories ----------------------------- */

export const ACCESSORY_SPEC: Record<PlacedAccessorySku, { w: number; d: number; inside: boolean; label: string }> = {
  "BENCH-AL": { w: 4, d: 1.5, inside: true, label: "Aluminum bench" },
  "BENCH-VINYL": { w: 4, d: 1.5, inside: true, label: "Vinyl match bench" },
  LADDER: { w: 1.5, d: 1, inside: false, label: "Aluminum ladder" },
  STEPS: { w: 3, d: 2.5, inside: false, label: "Dock steps" },
};

export function isDeckHost(p: Part) {
  return p.kind === "kit" || p.kind === "l" || p.kind === "sundeck";
}

export interface EdgeFrame {
  start: Vec2;
  along: Vec2;
  out: Vec2;
  length: number;
}
export function edgeFrame(p: Part, edge: Edge): EdgeFrame {
  const r = rightOf(p.dir);
  if (edge === "right") return { start: add(p.origin, mul(r, p.wid / 2)), along: p.dir, out: r, length: p.len };
  if (edge === "left") return { start: sub(p.origin, mul(r, p.wid / 2)), along: p.dir, out: mul(r, -1), length: p.len };
  return { start: sub(add(p.origin, mul(p.dir, p.len)), mul(r, p.wid / 2)), along: r, out: p.dir, length: p.wid };
}

function accessoryGeometry(host: Part, acc: PlacedAccessory): ResolvedAccessory {
  const spec = ACCESSORY_SPEC[acc.sku];
  const f = edgeFrame(host, acc.edge);
  const pos = add(f.start, mul(f.along, acc.t));
  const center = add(pos, mul(f.out, spec.inside ? -spec.d / 2 : spec.d / 2));
  const a = mul(f.along, spec.w / 2);
  const o = mul(f.out, spec.d / 2);
  const corners: Vec2[] = [add(add(center, a), o), add(sub(center, a), o), add(add(center, a), mul(o, -1)), sub(sub(center, a), o)];
  return { acc, host, pos, along: f.along, out: f.out, w: spec.w, d: spec.d, inside: spec.inside, center, bbox: bboxOf(corners) };
}

/** Which part of each host edge is taken up by attached sections (so benches/ladders don't block them). */
function edgeBlocks(parts: Part[], hostId: string, edge: Edge): [number, number][] {
  const host = parts.find((p) => p.id === hostId);
  if (!host) return [];
  const f = edgeFrame(host, edge);
  const out: [number, number][] = [];
  for (const child of parts) {
    if (child.parent !== hostId || child.kind === "wedge") continue;
    const sock = host.sockets.find((s) => s.name === child.socketName);
    if (!sock) continue;
    const name = sock.name;
    const edgeOfSocket: Edge | null =
      name === "end" ? "end" : name === "side-left" || name === "left" ? "left" : name === "side-right" || name === "right" ? "right" : null;
    if (edgeOfSocket !== edge) continue;
    const t = dot(sub(sock.at, f.start), f.along);
    out.push([t - child.wid / 2, t + child.wid / 2]);
  }
  return out;
}

/* ---------------------------- the main resolver --------------------------- */

export function resolveLayout(cfg: DockConfig): ResolvedLayout {
  const issues: Issue[] = [];
  const series = SERIES[cfg.series];
  const parts: Part[] = [];
  const byId = new Map<string, Part>();
  const rejectedSections: ResolvedLayout["rejectedSections"] = [];
  const rejectedAccessories: ResolvedLayout["rejectedAccessories"] = [];

  const fail = (code: string, message: string, target?: string): Issue => {
    const issue = { code, message, target };
    issues.push(issue);
    return issue;
  };

  if (!series) {
    fail("series", `Unknown decking system “${cfg.series}”.`);
    const kit = buildKit(8);
    return { parts: [kit], byId: new Map([["kit", kit]]), accessories: [], rejectedSections, rejectedAccessories, issues, bounds: kit.bbox, valid: false };
  }
  if (!allLengths(cfg.series).some((l) => l.length === cfg.length)) {
    fail("length", `${cfg.length} ft is not an available kit length for ${series.name}.`, "kit");
  }
  if (!series.deckColors.some((c) => c.id === cfg.color)) {
    fail("color", `“${cfg.color}” is not a ${series.short} decking colour.`);
  }
  if (cfg.sections.length > MAX_SECTIONS) fail("too-many", `A layout can have at most ${MAX_SECTIONS} add-on sections.`);
  if (cfg.accessories.length > MAX_ACCESSORIES) fail("too-many", `A layout can have at most ${MAX_ACCESSORIES} placed accessories.`);

  const kit = buildKit(Math.max(8, cfg.length));
  parts.push(kit);
  byId.set("kit", kit);
  const occupied = new Set<string>();

  // Resolve sections in dependency order.
  let queue = [...cfg.sections];
  const seenIds = new Set<string>(["kit"]);
  for (const s of queue) {
    if (seenIds.has(s.id)) fail("duplicate-id", `Duplicate component id ${s.id}.`, s.id);
    seenIds.add(s.id);
  }
  let progressed = true;
  while (queue.length && progressed) {
    progressed = false;
    const next: PlacedSection[] = [];
    for (const sec of queue) {
      const parent = byId.get(sec.parent);
      const rejectedParent = rejectedSections.find((r) => r.section.id === sec.parent);
      if (rejectedParent) {
        rejectedSections.push({ section: sec, issue: fail("orphan", `${ADD_ON_SPECS[sec.sku]?.name ?? sec.sku} is attached to a component that isn't valid.`, sec.id) });
        progressed = true;
        continue;
      }
      if (!parent) {
        next.push(sec);
        continue;
      }
      progressed = true;
      const spec = ADD_ON_SPECS[sec.sku];
      if (!spec) {
        rejectedSections.push({ section: sec, issue: fail("unknown-sku", `Unknown section ${sec.sku}.`, sec.id) });
        continue;
      }
      if (series.addOns[sec.sku] === undefined) {
        rejectedSections.push({
          section: sec,
          issue: fail("unavailable", `${spec.name} isn't listed with ${series.name} pricing in Soderbloom's 2026 materials. Confirm availability with Soderbloom's.`, sec.id),
        });
        continue;
      }
      const socket = parent.sockets.find((s) => s.name === sec.socket);
      if (!socket) {
        rejectedSections.push({ section: sec, issue: fail("no-socket", `${parent.label} has no “${sec.socket}” connection point.`, sec.id) });
        continue;
      }
      if (!socket.accepts.includes(spec.type)) {
        rejectedSections.push({
          section: sec,
          issue: fail("incompatible", `${spec.name} can't attach to the ${socket.label.toLowerCase()} of ${parent.label}.`, sec.id),
        });
        continue;
      }
      if (occupied.has(socket.id)) {
        rejectedSections.push({ section: sec, issue: fail("occupied", `The ${socket.label.toLowerCase()} of ${parent.label} is already taken.`, sec.id) });
        continue;
      }
      const part = buildSection(sec, parent, socket);
      const clash = parts.find((p) => rectsOverlap(p.bbox, part.bbox));
      if (clash) {
        rejectedSections.push({
          section: sec,
          issue: fail("overlap", `${spec.name} would overlap ${clash.label}. Choose another connection point.`, sec.id),
        });
        continue;
      }
      occupied.add(socket.id);
      parts.push(part);
      byId.set(part.id, part);
    }
    queue = next;
  }
  for (const sec of queue) {
    rejectedSections.push({ section: sec, issue: fail("orphan", `${ADD_ON_SPECS[sec.sku]?.name ?? sec.sku} isn't connected to the dock.`, sec.id) });
  }

  // Poles can't stand inside another section.
  for (const p of parts) {
    p.legs = p.legs.filter(
      (l) => !parts.some((o) => o !== p && l[0] > o.bbox.x0 + 0.01 && l[0] < o.bbox.x1 - 0.01 && l[1] > o.bbox.z0 + 0.01 && l[1] < o.bbox.z1 - 0.01 && o.kind !== "wedge"),
    );
  }

  // Accessories.
  const accepted: ResolvedAccessory[] = [];
  for (const acc of cfg.accessories) {
    const spec = ACCESSORY_SPEC[acc.sku];
    const name = spec?.label ?? acc.sku;
    const reject = (code: string, msg: string) => rejectedAccessories.push({ accessory: acc, issue: fail(code, msg, acc.id) });
    if (!spec || !ACCESSORIES[acc.sku]) {
      reject("unknown-sku", `Unknown accessory ${acc.sku}.`);
      continue;
    }
    const host = byId.get(acc.host);
    if (!host || !isDeckHost(host)) {
      reject("no-host", `${name} needs a dock section to attach to.`);
      continue;
    }
    const f = edgeFrame(host, acc.edge);
    const lo = acc.t - spec.w / 2;
    const hi = acc.t + spec.w / 2;
    if (lo < -EPS || hi > f.length + EPS) {
      reject("out-of-range", `${name} doesn't fit there: it would hang past the end of that edge of ${host.label}.`);
      continue;
    }
    if (edgeBlocks(parts, host.id, acc.edge).some(([a, b]) => lo < b - EPS && a < hi - EPS)) {
      reject("blocked", `${name} would block the connection to another section on that edge.`);
      continue;
    }
    const g = accessoryGeometry(host, acc);
    if (!spec.inside) {
      const hit = parts.find((p) => p.id !== host.id && rectsOverlap(p.bbox, g.bbox));
      if (hit) {
        reject("overlap", `${name} would collide with ${hit.label}.`);
        continue;
      }
    }
    const hit2 = accepted.find((o) => rectsOverlap(o.bbox, g.bbox));
    if (hit2) {
      reject("overlap", `${name} would overlap ${ACCESSORY_SPEC[hit2.acc.sku].label.toLowerCase()} already placed there.`);
      continue;
    }
    accepted.push(g);
  }

  for (const sku of Object.keys(cfg.hardware)) {
    const qty = cfg.hardware[sku as keyof typeof cfg.hardware];
    if (!HARDWARE_SKUS.includes(sku as never)) fail("unknown-sku", `Unknown hardware item ${sku}.`);
    else if (qty === undefined || !Number.isInteger(qty) || qty < 0) fail("bad-qty", `Invalid quantity for ${sku}.`);
    else if (qty > MAX_HARDWARE_QTY[sku as keyof typeof MAX_HARDWARE_QTY]) fail("bad-qty", `Quantity for ${sku} is above the demo limit.`);
  }

  let bounds = kit.bbox;
  for (const p of parts) bounds = unionRect(bounds, p.bbox);
  for (const a of accepted) bounds = unionRect(bounds, a.bbox);

  return { parts, byId, accessories: accepted, rejectedSections, rejectedAccessories, issues, bounds, valid: issues.length === 0 };
}

/* -------------------------- placement discovery --------------------------- */

export interface SlotRef {
  host: string;
  edge: Edge;
  t: number;
}

/** Candidate accessory positions on a 2 ft grid along every deck edge. */
export function accessorySlots(layout: ResolvedLayout): SlotRef[] {
  const out: SlotRef[] = [];
  for (const p of layout.parts) {
    if (!isDeckHost(p)) continue;
    for (const edge of ["left", "right", "end"] as Edge[]) {
      const f = edgeFrame(p, edge);
      for (let t = 2; t <= f.length - 1 + EPS; t += 2) out.push({ host: p.id, edge, t });
    }
  }
  return out;
}

export function slotWorld(layout: ResolvedLayout, slot: SlotRef): { pos: Vec2; out: Vec2; along: Vec2 } | null {
  const host = layout.byId.get(slot.host);
  if (!host) return null;
  const f = edgeFrame(host, slot.edge);
  return { pos: add(f.start, mul(f.along, slot.t)), out: f.out, along: f.along };
}

export function allSockets(layout: ResolvedLayout): Socket[] {
  const taken = new Set(layout.parts.filter((p) => p.parent).map((p) => `${p.parent}:${p.socketName}`));
  return layout.parts.flatMap((p) => p.sockets).filter((s) => !taken.has(s.id));
}

/** Overall dock footprint (ramps excluded), in feet. */
export function describeLayout(layout: ResolvedLayout): { totalLengthFt: number; widthFt: number } {
  const parts = layout.parts.filter((p) => p.kind !== "ramp");
  const bb = parts.reduce<Rect>((acc, p) => unionRect(acc, p.bbox), parts[0]!.bbox);
  return { totalLengthFt: bb.x1 - bb.x0, widthFt: bb.z1 - bb.z0 };
}
