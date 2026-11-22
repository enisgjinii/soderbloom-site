import type { AddOnSku, HardwareSku, PlacedAccessorySku, SectionType, SeriesId } from "@/data/catalog";

/** Plan-view coordinates in feet. +x runs out over the water from the shore, +z is the walker's right (starboard). */
export type Vec2 = [number, number];
export type Edge = "left" | "right" | "end";
export type Side = "left" | "right";

export interface PlacedSection {
  id: string;
  sku: AddOnSku;
  /** id of the part this section is attached to ("kit" or another section id) */
  parent: string;
  /** socket name on the parent, e.g. "end", "side-right", "shore", "corner" */
  socket: string;
}

export interface PlacedAccessory {
  id: string;
  sku: PlacedAccessorySku;
  /** host part id */
  host: string;
  edge: Edge;
  /** distance (ft) along the edge from its start; for "end" edges measured from the left corner */
  t: number;
  rungs?: 3 | 4 | 5;
}

/** The single authoritative state. The 3D scene, price and quote are all derived from this. */
export interface DockConfig {
  v: 1;
  series: SeriesId;
  color: string;
  /** Straight kit length (ft). Standard if listed for the series, else custom (price on request). */
  length: number;
  sections: PlacedSection[];
  accessories: PlacedAccessory[];
  hardware: Partial<Record<HardwareSku, number>>;
  nextId: number;
}

export interface Issue {
  code: string;
  message: string;
  /** id of the component the issue is about */
  target?: string;
}

export interface Rect {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

export interface Socket {
  id: string; // `${partId}:${name}`
  part: string;
  name: string;
  label: string;
  /** centre of the attachment edge */
  at: Vec2;
  /** outward direction */
  dir: Vec2;
  accepts: SectionType[];
}

export type PartKind = "kit" | SectionType;

export interface Part {
  id: string;
  kind: PartKind;
  sku?: AddOnSku;
  label: string;
  origin: Vec2;
  dir: Vec2;
  len: number;
  wid: number;
  poly: Vec2[];
  bbox: Rect;
  /** side of the dock an L section (or its wedge) sits on */
  side?: Side;
  parent?: string;
  socketName?: string;
  sockets: Socket[];
  /** illustrative pole/wheel stations (x,z) */
  legs: Vec2[];
}

export interface ResolvedAccessory {
  acc: PlacedAccessory;
  host: Part;
  /** point on the host edge */
  pos: Vec2;
  along: Vec2;
  out: Vec2;
  w: number;
  d: number;
  inside: boolean;
  center: Vec2;
  bbox: Rect;
}

export interface ResolvedLayout {
  parts: Part[];
  byId: Map<string, Part>;
  accessories: ResolvedAccessory[];
  rejectedSections: { section: PlacedSection; issue: Issue }[];
  rejectedAccessories: { accessory: PlacedAccessory; issue: Issue }[];
  issues: Issue[];
  bounds: Rect;
  valid: boolean;
}

export type ActionResult =
  | { ok: true; config: DockConfig; notice?: string; createdId?: string }
  | { ok: false; reason: string; alternative?: { description: string; action: DockAction } };

export type DockAction =
  | { type: "setSeries"; series: SeriesId }
  | { type: "setLength"; length: number }
  | { type: "setColor"; color: string }
  | { type: "addSection"; sku: AddOnSku; parent: string; socket: string }
  | { type: "moveSection"; id: string; parent: string; socket: string }
  | { type: "setWedgeSide"; id: string; side: Side }
  | { type: "removeComponent"; id: string }
  | { type: "addAccessory"; sku: PlacedAccessorySku; host: string; edge: Edge; t: number; rungs?: 3 | 4 | 5 }
  | { type: "moveAccessory"; id: string; host: string; edge: Edge; t: number }
  | { type: "setRungs"; id: string; rungs: 3 | 4 | 5 }
  | { type: "setHardware"; sku: HardwareSku; qty: number }
  | { type: "reset" };
