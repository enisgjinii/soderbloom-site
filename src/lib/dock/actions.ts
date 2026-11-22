/**
 * Pure state transitions for the dock configuration. Every user action goes through
 * `applyAction`: it either returns a fully valid next config, or a refusal with a human-readable
 * reason (and, where possible, the nearest valid alternative). Invalid geometry never gets in.
 */
import {
  ADD_ON_SPECS,
  MAX_HARDWARE_QTY,
  SERIES,
  allLengths,
  type AddOnSku,
  type HardwareSku,
  type PlacedAccessorySku,
} from "@/data/catalog";
import { accessorySlots, allSockets, dist, resolveLayout, type SlotRef } from "./layout";
import type { ActionResult, DockAction, DockConfig, Edge, Issue, ResolvedLayout, Side, Socket } from "./types";

export function defaultConfig(): DockConfig {
  return { v: 1, series: "wood", color: "cedar", length: 24, sections: [], accessories: [], hardware: {}, nextId: 1 };
}

const fail = (reason: string, alternative?: Extract<ActionResult, { ok: false }>["alternative"]): ActionResult => ({ ok: false, reason, alternative });

function pickIssue(issues: Issue[], target?: string): Issue | undefined {
  return (target && issues.find((i) => i.target === target)) || issues[0];
}

/* ------------------------------- discovery ------------------------------- */

export interface TargetCheck {
  socket: Socket;
  ok: boolean;
  reason?: string;
}

/** For each open socket that could in principle take `sku`, whether placing it there is valid. */
export function sectionTargets(cfg: DockConfig, sku: AddOnSku, ignoreId?: string): TargetCheck[] {
  const base: DockConfig = ignoreId ? { ...cfg, sections: cfg.sections.filter((s) => s.id !== ignoreId) } : cfg;
  const layout = resolveLayout(base);
  const type = ADD_ON_SPECS[sku].type;
  const out: TargetCheck[] = [];
  for (const socket of allSockets(layout)) {
    if (!socket.accepts.includes(type)) continue;
    const probe: DockConfig = {
      ...base,
      sections: [...base.sections, { id: "probe", sku, parent: socket.part, socket: socket.name }],
    };
    const r = resolveLayout(probe);
    const issue = r.issues.find((i) => i.target === "probe");
    out.push({ socket, ok: !issue && r.valid, reason: issue?.message });
  }
  return out;
}

export interface SlotCheck {
  slot: SlotRef;
  ok: boolean;
  reason?: string;
}

export function accessoryTargets(cfg: DockConfig, sku: PlacedAccessorySku, ignoreId?: string): SlotCheck[] {
  const base: DockConfig = ignoreId ? { ...cfg, accessories: cfg.accessories.filter((a) => a.id !== ignoreId) } : cfg;
  const layout = resolveLayout(base);
  return accessorySlots(layout).map((slot) => {
    const probe: DockConfig = {
      ...base,
      accessories: [...base.accessories, { id: "probe", sku, host: slot.host, edge: slot.edge, t: slot.t, rungs: sku === "LADDER" ? 4 : undefined }],
    };
    const r = resolveLayout(probe);
    const issue = r.issues.find((i) => i.target === "probe");
    return { slot, ok: !issue && r.valid, reason: issue?.message };
  });
}

type Alt = Extract<ActionResult, { ok: false }>["alternative"];

function nearestSocketAction(cfg: DockConfig, sku: AddOnSku, wanted?: { parent: string; socket: string }, ignoreId?: string): Alt {
  const targets = sectionTargets(cfg, sku, ignoreId).filter((t) => t.ok);
  if (!targets.length) return undefined;
  const layout = resolveLayout(cfg);
  const wantedSocket = wanted ? layout.byId.get(wanted.parent)?.sockets.find((s) => s.name === wanted.socket) : undefined;
  const ref: [number, number] = wantedSocket ? wantedSocket.at : [0, 0];
  targets.sort((a, b) => dist(a.socket.at, ref) - dist(b.socket.at, ref));
  const best = targets[0]!;
  const partLabel = layout.byId.get(best.socket.part)?.label ?? best.socket.part;
  return {
    description: `Use the ${best.socket.label.toLowerCase()} of ${partLabel} instead`,
    action: ignoreId
      ? { type: "moveSection", id: ignoreId, parent: best.socket.part, socket: best.socket.name }
      : { type: "addSection", sku, parent: best.socket.part, socket: best.socket.name },
  };
}

function nearestSlotAction(cfg: DockConfig, sku: PlacedAccessorySku, wanted: { host: string; edge: Edge; t: number }, ignoreId?: string): Alt {
  const ok = accessoryTargets(cfg, sku, ignoreId).filter((c) => c.ok);
  if (!ok.length) return undefined;
  const score = (s: SlotRef) => (s.host === wanted.host ? 0 : 1000) + (s.edge === wanted.edge ? 0 : 100) + Math.abs(s.t - wanted.t);
  ok.sort((a, b) => score(a.slot) - score(b.slot));
  const best = ok[0]!.slot;
  const layout = resolveLayout(cfg);
  const hostLabel = layout.byId.get(best.host)?.label ?? best.host;
  return {
    description: `Place it ${best.t} ft along the ${best.edge} edge of ${hostLabel}`,
    action: ignoreId
      ? { type: "moveAccessory", id: ignoreId, host: best.host, edge: best.edge, t: best.t }
      : { type: "addAccessory", sku, host: best.host, edge: best.edge, t: best.t },
  };
}

/* --------------------------------- reducer -------------------------------- */

function descendants(layout: ResolvedLayout, cfg: DockConfig, id: string): { sections: Set<string>; accessories: Set<string> } {
  const sections = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const s of cfg.sections) {
      if (!sections.has(s.id) && sections.has(s.parent)) {
        sections.add(s.id);
        grew = true;
      }
    }
  }
  const accessories = new Set(cfg.accessories.filter((a) => sections.has(a.host)).map((a) => a.id));
  void layout;
  return { sections, accessories };
}

export function applyAction(cfg: DockConfig, action: DockAction): ActionResult {
  switch (action.type) {
    case "reset":
      return { ok: true, config: defaultConfig(), notice: "Layout reset." };

    case "setColor": {
      const next = { ...cfg, color: action.color };
      const r = resolveLayout(next);
      const issue = r.issues.find((i) => i.code === "color");
      return issue ? fail(issue.message) : { ok: true, config: next };
    }

    case "setLength": {
      const all = allLengths(cfg.series);
      if (!all.some((l) => l.length === action.length)) {
        return fail(`${action.length} ft isn't an available length for ${SERIES[cfg.series].name}.`);
      }
      const next = { ...cfg, length: action.length };
      const r = resolveLayout(next);
      if (!r.valid) {
        const issue = pickIssue(r.issues)!;
        const candidates = all
          .map((l) => l.length)
          .filter((l) => l !== action.length)
          .sort((a, b) => Math.abs(a - action.length) - Math.abs(b - action.length));
        const alt = candidates.find((l) => resolveLayout({ ...cfg, length: l }).valid);
        return fail(
          `${action.length} ft doesn't work with your current layout: ${issue.message}`,
          alt ? { description: `Use ${alt} ft instead`, action: { type: "setLength", length: alt } } : undefined,
        );
      }
      return { ok: true, config: next };
    }

    case "setSeries": {
      const series = SERIES[action.series];
      if (!series) return fail("Unknown decking system.");
      const all = allLengths(action.series).map((l) => l.length);
      const length = all.includes(cfg.length)
        ? cfg.length
        : [...series.lengths].sort((a, b) => Math.abs(a - cfg.length) - Math.abs(b - cfg.length) || b - a)[0]!;
      const color = series.deckColors.some((c) => c.id === cfg.color) ? cfg.color : series.deckColors[0]!.id;
      const next: DockConfig = { ...cfg, series: action.series, length, color };
      const r = resolveLayout(next);
      if (!r.valid) {
        const names = r.rejectedSections.map((x) => ADD_ON_SPECS[x.section.sku]?.name).filter(Boolean);
        const msg = names.length
          ? `${series.name} isn't priced for ${[...new Set(names)].join(", ")} in Soderbloom's 2026 materials. Remove ${names.length > 1 ? "those" : "it"} first, or stay on the current system.`
          : pickIssue(r.issues)!.message;
        return fail(msg);
      }
      const notes: string[] = [];
      if (length !== cfg.length) notes.push(`Kit length changed to ${length} ft (nearest ${series.short} size).`);
      if (color !== cfg.color) notes.push(`Colour set to ${series.deckColors[0]!.label}.`);
      return { ok: true, config: next, notice: notes.join(" ") || undefined };
    }

    case "addSection": {
      const spec = ADD_ON_SPECS[action.sku];
      if (!spec) return fail("Unknown section.");
      const id = `s${cfg.nextId}`;
      const next: DockConfig = {
        ...cfg,
        sections: [...cfg.sections, { id, sku: action.sku, parent: action.parent, socket: action.socket }],
        nextId: cfg.nextId + 1,
      };
      const r = resolveLayout(next);
      if (!r.valid) {
        const issue = pickIssue(r.issues, id)!;
        return fail(issue.message, nearestSocketAction(cfg, action.sku, { parent: action.parent, socket: action.socket }));
      }
      return { ok: true, config: next, createdId: id };
    }

    case "moveSection": {
      const sec = cfg.sections.find((s) => s.id === action.id);
      if (!sec) return fail("That section no longer exists.");
      const next: DockConfig = {
        ...cfg,
        sections: cfg.sections.map((s) => (s.id === action.id ? { ...s, parent: action.parent, socket: action.socket } : s)),
      };
      const r = resolveLayout(next);
      if (!r.valid) {
        const issue = pickIssue(r.issues, action.id)!;
        return fail(issue.message, nearestSocketAction(cfg, sec.sku, { parent: action.parent, socket: action.socket }, action.id));
      }
      return { ok: true, config: next };
    }

    case "setWedgeSide": {
      const wedge = cfg.sections.find((s) => s.id === action.id && s.sku === "WEDGE");
      if (!wedge) return fail("That wedge no longer exists.");
      const layout = resolveLayout(cfg);
      const l = layout.parts.find((p) => p.kind === "l" && p.side === (action.side as Side));
      if (!l) {
        return fail(`A ${action.side} wedge sits in the inside corner of a ${action.side}-side L section. Add an L section on the ${action.side} side first.`);
      }
      return applyAction(cfg, { type: "moveSection", id: action.id, parent: l.id, socket: "corner" });
    }

    case "removeComponent": {
      if (action.id === "kit") return fail("The straight kit is the base of your dock. Choose a different length instead.");
      const layout = resolveLayout(cfg);
      const sec = cfg.sections.find((s) => s.id === action.id);
      if (sec) {
        const d = descendants(layout, cfg, action.id);
        const next: DockConfig = {
          ...cfg,
          sections: cfg.sections.filter((s) => !d.sections.has(s.id)),
          accessories: cfg.accessories.filter((a) => !d.accessories.has(a.id)),
        };
        const extra = d.sections.size - 1 + d.accessories.size;
        return { ok: true, config: next, notice: extra ? `Also removed ${extra} attached item${extra > 1 ? "s" : ""}.` : undefined };
      }
      if (cfg.accessories.some((a) => a.id === action.id)) {
        return { ok: true, config: { ...cfg, accessories: cfg.accessories.filter((a) => a.id !== action.id) } };
      }
      return fail("That component no longer exists.");
    }

    case "addAccessory": {
      const id = `a${cfg.nextId}`;
      const next: DockConfig = {
        ...cfg,
        accessories: [
          ...cfg.accessories,
          { id, sku: action.sku, host: action.host, edge: action.edge, t: action.t, rungs: action.sku === "LADDER" ? action.rungs ?? 4 : undefined },
        ],
        nextId: cfg.nextId + 1,
      };
      const r = resolveLayout(next);
      if (!r.valid) {
        const issue = pickIssue(r.issues, id)!;
        return fail(issue.message, nearestSlotAction(cfg, action.sku, action));
      }
      return { ok: true, config: next, createdId: id };
    }

    case "moveAccessory": {
      const acc = cfg.accessories.find((a) => a.id === action.id);
      if (!acc) return fail("That accessory no longer exists.");
      const next: DockConfig = {
        ...cfg,
        accessories: cfg.accessories.map((a) => (a.id === action.id ? { ...a, host: action.host, edge: action.edge, t: action.t } : a)),
      };
      const r = resolveLayout(next);
      if (!r.valid) {
        const issue = pickIssue(r.issues, action.id)!;
        return fail(issue.message, nearestSlotAction(cfg, acc.sku, action, action.id));
      }
      return { ok: true, config: next };
    }

    case "setRungs": {
      const acc = cfg.accessories.find((a) => a.id === action.id && a.sku === "LADDER");
      if (!acc) return fail("That ladder no longer exists.");
      return { ok: true, config: { ...cfg, accessories: cfg.accessories.map((a) => (a.id === action.id ? { ...a, rungs: action.rungs } : a)) } };
    }

    case "setHardware": {
      const sku: HardwareSku = action.sku;
      const max = MAX_HARDWARE_QTY[sku];
      if (max === undefined) return fail("Unknown accessory.");
      if (!Number.isInteger(action.qty) || action.qty < 0) return fail("Quantity must be a whole number, zero or more.");
      if (action.qty > max) return fail(`This demo limits ${sku.toLowerCase().replace("-", " ")} to ${max}. Call Soderbloom's for larger orders.`);
      const hardware = { ...cfg.hardware };
      if (action.qty === 0) delete hardware[sku];
      else hardware[sku] = action.qty;
      return { ok: true, config: { ...cfg, hardware } };
    }
  }
}
