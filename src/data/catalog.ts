/**
 * Central, editable product + price catalog for Aluma-Lite docks.
 *
 * Every price here was transcribed from Soderbloom's own published material:
 *   - https://www.soderbloom.com/docks.html            ("2026 Pricing", Sunwalk Wood Series)
 *   - "Aluma Lite 45 Series Dock System" flyer (linked on docks.html)
 *   - "Aluma Lite Snap Decking Dock System" flyer, "New for 2026" (linked on docks.html)
 *
 * All money is stored in integer cents (see `usd()`), never floats.
 * Anything that is NOT confirmed by those sources is flagged with `verified: false`
 * or listed in `ASSUMPTIONS` so it can be confirmed with the client and updated in one place.
 *
 * Prices are "subject to change without notice" per the source. Update this file (or replace it
 * with a database-backed loader) and bump PRICE_BOOK_VERSION / PRICE_BOOK_CAPTURED_ON.
 */

export const PRICE_BOOK_VERSION = "2026";
export const PRICE_BOOK_CAPTURED_ON = "2026-11-22";
export const CURRENCY = "USD" as const;

/** Dollars -> integer cents. */
export const usd = (dollars: number): number => Math.round(dollars * 100);

export type SeriesId = "wood" | "s45" | "snap";
export type SectionType = "l" | "sundeck" | "ramp" | "wedge";
export type AddOnSku = "L8" | "L16" | "SUNDECK" | "WEDGE" | "RAMP4" | "RAMP8";

export interface DeckColor {
  id: string;
  label: string;
  hex: string;
  /** true when the colour name appears on the company's site */
  verified: boolean;
}

export interface SeriesDef {
  id: SeriesId;
  name: string;
  short: string;
  tagline: string;
  description: string;
  /** Standard published straight-kit lengths (ft). */
  lengths: number[];
  /** Lengths we let the user pick that need a custom quote (ft). */
  customLengths: number[];
  /** Kit price (cents) by length. Missing = custom / request pricing. */
  kitPrices: Record<number, number>;
  /** Price (cents) of add-on sections for this series. Missing = not listed -> unavailable in demo. */
  addOns: Partial<Record<AddOnSku, number>>;
  deckColors: DeckColor[];
  source: { label: string; url: string };
  badge?: string;
}

export const SERIES: Record<SeriesId, SeriesDef> = {
  wood: {
    id: "wood",
    name: "Sunwalk Wood Series",
    short: "Wood Series",
    tagline: "Standard decking. The look of wood without the maintenance.",
    description:
      "Sunwalk Wood Series decking comes standard on Aluma-Lite docks: maintenance free, cooler underfoot than wood, UV protected and impact resistant.",
    lengths: [8, 16, 24, 32, 40, 48, 56, 64],
    customLengths: [72, 80, 88, 96, 104, 112, 120],
    kitPrices: {
      8: usd(1455),
      16: usd(2311),
      24: usd(3766),
      32: usd(4622),
      40: usd(6078),
      48: usd(6934),
      56: usd(8389),
      64: usd(9245),
    },
    addOns: {
      L8: usd(1455),
      L16: usd(2311),
      SUNDECK: usd(2910),
      WEDGE: usd(744),
      RAMP4: usd(455),
      RAMP8: usd(803),
    },
    deckColors: [
      { id: "cedar", label: "Cedar", hex: "#c0904f", verified: true },
      { id: "stone", label: "Stone", hex: "#9b9b97", verified: true },
    ],
    source: { label: "soderbloom.com/docks.html — 2026 Pricing", url: "https://www.soderbloom.com/docks.html" },
    badge: "Standard",
  },
  s45: {
    id: "s45",
    name: "Sunwalk 45 Series",
    short: "45 Series",
    tagline: "Cooler surface, lightweight handling, strong and rigid underfoot.",
    description:
      "The Aluma Lite 45 Series dock system pairs the fully welded aluminum frame with Sunwalk 45 Series decking.",
    lengths: [8, 16, 24, 32, 40, 48, 56, 64],
    customLengths: [72, 80, 88, 96, 104, 112, 120],
    kitPrices: {
      8: usd(1056),
      16: usd(1760),
      24: usd(2640),
      32: usd(3520),
      40: usd(4400),
      48: usd(5280),
      56: usd(6160),
      64: usd(7040),
    },
    // The flyer lists only an 8' L section; no sundeck / wedge / 16' L.
    addOns: { L8: usd(1056), RAMP4: usd(399), RAMP8: usd(699) },
    deckColors: [{ id: "grey", label: "Grey (as pictured)", hex: "#a7a9ab", verified: false }],
    source: { label: "Aluma Lite 45 Series flyer (linked from docks.html)", url: "https://www.soderbloom.com/images/AlumaLite45SerriesPricesheetFlyer202613.jpg" },
  },
  snap: {
    id: "snap",
    name: "Snap Decking",
    short: "Snap Decking",
    tagline: "New for 2026. Modular snap-together poly decking, clean modern appearance.",
    description:
      "The Aluma Lite Snap Decking dock system pairs the fully welded aluminum frame with a snap-together poly decking surface, in modular 8' and 16' sections.",
    badge: "New for 2026",
    lengths: [8, 12, 16, 24, 32, 40, 48, 56, 64, 72],
    customLengths: [80, 88, 96, 104, 112, 120],
    kitPrices: {
      8: usd(1219),
      12: usd(1829),
      16: usd(2032),
      24: usd(3231),
      32: usd(4064),
      40: usd(5283),
      48: usd(6096),
      56: usd(7315),
      64: usd(8128),
      72: usd(9347),
    },
    // The flyer lists a corner wedge and ramps only.
    addOns: { WEDGE: usd(744), RAMP4: usd(446), RAMP8: usd(782) },
    deckColors: [{ id: "light-grey", label: "Light grey (as pictured)", hex: "#c4c8cc", verified: false }],
    source: { label: "Aluma Lite Snap Decking flyer (linked from docks.html)", url: "https://www.soderbloom.com/images/SnapDeckingSoderbloomFlyer20262.jpg" },
  },
};

export const SERIES_IDS = Object.keys(SERIES) as SeriesId[];
export const DEFAULT_SERIES: SeriesId = "wood";

/* -------------------------------------------------------------------------- */
/* Geometry specs for add-on sections (feet)                                  */
/* -------------------------------------------------------------------------- */

/**
 * ASSUMPTION: main dock walkway width. Not published. 4 ft is inferred from the 4' wide ramps
 * (4'x4', 4'x8') and the 8' L-section. Confirm with Soderbloom's.
 */
export const DOCK_WIDTH_FT = 4;

export interface AddOnSpec {
  sku: AddOnSku;
  type: SectionType;
  name: string;
  short: string;
  /** length along its axis (ft) */
  len: number;
  /** width across its axis (ft) */
  wid: number;
  blurb: string;
}

export const ADD_ON_SPECS: Record<AddOnSku, AddOnSpec> = {
  L8: { sku: "L8", type: "l", name: "8 ft L Section", short: "8′ L", len: 8, wid: DOCK_WIDTH_FT, blurb: "A perpendicular 8 ft leg for L and T layouts. Standard hardware included." },
  L16: { sku: "L16", type: "l", name: "16 ft L Section", short: "16′ L", len: 16, wid: DOCK_WIDTH_FT, blurb: "A perpendicular 16 ft leg for L and T layouts. Standard hardware included." },
  SUNDECK: { sku: "SUNDECK", type: "sundeck", name: "8 × 8 ft Sundeck", short: "8×8 Sundeck", len: 8, wid: 8, blurb: "A wide 8′ × 8′ platform for seating, swimming access or boat tie-ups. Standard hardware included." },
  WEDGE: { sku: "WEDGE", type: "wedge", name: "Wedge (Left or Right)", short: "Wedge", len: 4, wid: 4, blurb: "A corner wedge, sold in left and right versions. Standard hardware included." },
  RAMP4: { sku: "RAMP4", type: "ramp", name: "4 × 4 ft Ramp", short: "4×4 Ramp", len: 4, wid: DOCK_WIDTH_FT, blurb: "A 4′ × 4′ ramp for stepping on and off the dock. Standard hardware included." },
  RAMP8: { sku: "RAMP8", type: "ramp", name: "4 × 8 ft Ramp", short: "4×8 Ramp", len: 8, wid: DOCK_WIDTH_FT, blurb: "A 4′ × 8′ ramp, a gentler slope for steeper banks. Standard hardware included." },
};
export const ADD_ON_SKUS = Object.keys(ADD_ON_SPECS) as AddOnSku[];

/* -------------------------------------------------------------------------- */
/* Accessories (shared across decking systems — identical on all 3 sources)   */
/* -------------------------------------------------------------------------- */

export type AccessoryCategory = "seating-access" | "wheels" | "poles-hardware" | "mooring-protection";

export const ACCESSORY_CATEGORIES: { id: AccessoryCategory; label: string }[] = [
  { id: "seating-access", label: "Seating & access" },
  { id: "wheels", label: "Wheels" },
  { id: "poles-hardware", label: "Poles & hardware" },
  { id: "mooring-protection", label: "Mooring & protection" },
];

export type PlacedAccessorySku = "BENCH-AL" | "BENCH-VINYL" | "LADDER" | "STEPS";
export type HardwareSku = "BUMPER" | "DOCK-WHEEL" | "SHORE-WHEEL" | "POLE" | "POLE-CAP" | "CLEAT" | "POST-BRACKET" | "CLIP";
export type AccessorySku = PlacedAccessorySku | HardwareSku;

export interface AccessoryDef {
  sku: AccessorySku;
  slug: string;
  name: string;
  category: AccessoryCategory;
  /** cents */
  price: number;
  unit: "each" | "ft" | "kit";
  /** false when the source lists a price without stating the unit */
  unitVerified: boolean;
  /** "placed" items are positioned on the dock in 3D; "quantity" items are counted */
  mode: "placed" | "quantity";
  blurb: string;
  details: string[];
  /** Does the visual in 3D exist? */
  shown3d: "placed" | "auto" | "none";
}

export const ACCESSORIES: Record<AccessorySku, AccessoryDef> = {
  "BENCH-AL": {
    sku: "BENCH-AL", slug: "aluminum-bench", name: "Aluminum Bench", category: "seating-access",
    price: usd(444), unit: "each", unitVerified: true, mode: "placed", shown3d: "placed",
    blurb: "A bench that mounts to your dock rail without drilling.",
    details: ["Hardware included", "Mounts without drilling holes, so you can move it anywhere on your dock"],
  },
  "BENCH-VINYL": {
    sku: "BENCH-VINYL", slug: "vinyl-match-bench", name: "Vinyl Match Bench", category: "seating-access",
    price: usd(508), unit: "each", unitVerified: true, mode: "placed", shown3d: "placed",
    blurb: "A bench with a vinyl surface that matches your decking.",
    details: ["Hardware included", "Mounts without drilling holes"],
  },
  LADDER: {
    sku: "LADDER", slug: "aluminum-ladder", name: "Aluminum Ladder", category: "seating-access",
    price: usd(287), unit: "each", unitVerified: true, mode: "placed", shown3d: "placed",
    blurb: "An aluminum swim ladder, available in 3, 4 and 5 rung configurations.",
    details: ["3, 4 or 5 rung configurations", "Hardware included", "Listed at one price; confirm whether price varies by rung count"],
  },
  STEPS: {
    sku: "STEPS", slug: "dock-steps", name: "Dock Steps", category: "seating-access",
    price: usd(637), unit: "each", unitVerified: true, mode: "placed", shown3d: "placed",
    blurb: "Dock steps for easy access to and from the water.",
    details: ["Mounts to the dock without drilling holes"],
  },
  "SHORE-WHEEL": {
    sku: "SHORE-WHEEL", slug: "shore-wheels", name: "Shore Wheels", category: "wheels",
    price: usd(230), unit: "kit", unitVerified: true, mode: "quantity", shown3d: "auto",
    blurb: "Wheel kit for the shore end of the dock, making it easy to roll in and out.",
    details: ["Listed as “Shore Wheel Kit” on the 2026 flyer"],
  },
  "DOCK-WHEEL": {
    sku: "DOCK-WHEEL", slug: "dock-wheels", name: "Dock Wheels", category: "wheels",
    price: usd(64), unit: "each", unitVerified: false, mode: "quantity", shown3d: "none",
    blurb: "Replacement or extra dock wheels. Wheels for a standard configuration are already included in your kit.",
    details: ["Kits already include wheels for a standard configuration"],
  },
  POLE: {
    sku: "POLE", slug: "extra-poles", name: "Extra Poles", category: "poles-hardware",
    price: usd(11.5), unit: "ft", unitVerified: true, mode: "quantity", shown3d: "none",
    blurb: "Extra 2″ × 2″ dock poles, priced per foot. Poles for a standard configuration are already included in your kit.",
    details: ["Priced per foot", "Kits already include poles for a standard configuration"],
  },
  "POLE-CAP": {
    sku: "POLE-CAP", slug: "pole-caps", name: "Pole Caps", category: "poles-hardware",
    price: usd(6), unit: "each", unitVerified: false, mode: "quantity", shown3d: "auto",
    blurb: "Caps for the top of your dock poles.",
    details: ["Unit not stated on the price list; treated as each — confirm with Soderbloom’s"],
  },
  "POST-BRACKET": {
    sku: "POST-BRACKET", slug: "bolt-on-post-brackets", name: "Bolt-on Post Brackets", category: "poles-hardware",
    price: usd(70), unit: "each", unitVerified: false, mode: "quantity", shown3d: "none",
    blurb: "Bolt-on brackets for mounting posts to your dock.",
    details: ["Unit not stated on the price list; treated as each — confirm with Soderbloom’s"],
  },
  CLIP: {
    sku: "CLIP", slug: "dock-clips", name: "Dock Clips", category: "poles-hardware",
    price: usd(27), unit: "each", unitVerified: false, mode: "quantity", shown3d: "none",
    blurb: "The custom extruded clips used to join dock sections quickly and easily.",
    details: ["Unit not stated on the price list; treated as each — confirm with Soderbloom’s"],
  },
  BUMPER: {
    sku: "BUMPER", slug: "bumpers", name: "Bumpers", category: "mooring-protection",
    price: usd(64), unit: "each", unitVerified: true, mode: "quantity", shown3d: "auto",
    blurb: "Dock bumpers to protect your boat and your dock.",
    details: ["Listed as “$64 ea.” on the 2026 Snap Decking flyer"],
  },
  CLEAT: {
    sku: "CLEAT", slug: "dock-cleats", name: "Dock Cleats", category: "mooring-protection",
    price: usd(64), unit: "each", unitVerified: false, mode: "quantity", shown3d: "auto",
    blurb: "Cleats for tying off your boat.",
    details: ["Unit not stated on the price list; treated as each — confirm with Soderbloom’s"],
  },
};

export const PLACED_ACCESSORY_SKUS: PlacedAccessorySku[] = ["BENCH-AL", "BENCH-VINYL", "LADDER", "STEPS"];
export const HARDWARE_SKUS: HardwareSku[] = ["BUMPER", "CLEAT", "POLE-CAP", "SHORE-WHEEL", "DOCK-WHEEL", "POLE", "POST-BRACKET", "CLIP"];
export const MAX_HARDWARE_QTY: Record<HardwareSku, number> = {
  BUMPER: 24, CLEAT: 24, "POLE-CAP": 48, "SHORE-WHEEL": 4, "DOCK-WHEEL": 24, POLE: 200, "POST-BRACKET": 24, CLIP: 96,
};

/* -------------------------------------------------------------------------- */
/* Included hardware, assumptions, limits                                     */
/* -------------------------------------------------------------------------- */

export const KIT_INCLUDES = [
  "Fully welded aluminum frame (1″ × 1.5″ tubing)",
  "Poles, wheels and hardware for a standard configuration",
  "Decking permanently fixed to the frame",
  "Custom extruded clips for fast assembly",
];

export const QUOTE_DISCLAIMER =
  "Estimated product subtotal only, based on Soderbloom's published 2026 prices (subject to change without notice). Excludes shipping, freight, installation, taxes and any discounts. Not a binding quote: final pricing and compatibility must be confirmed with Soderbloom's.";

/** Things the demo had to assume. Surfaced in the UI and in the README. */
export const ASSUMPTIONS: { id: string; text: string }[] = [
  { id: "dock-width", text: "Dock walkway width is modeled at 4 ft (inferred from the 4 ft wide ramps). Not published." },
  { id: "geometry", text: "3D geometry is illustrative: procedural models, not engineering drawings or CAD." },
  { id: "compat", text: "Attachment rules (L sections on the side of the last bay, sundecks and ramps on open ends, wedges in the inside corner of an L) are conservative demo constraints, not official compatibility rules." },
  { id: "accessory-size", text: "Bench, ladder and step footprints (4 ft, 1.5 ft and 3 ft) are placeholders for layout checking." },
  { id: "units", text: "Units for pole caps, dock wheels, cleats, brackets and clips are not stated on the price list and are treated as ‘each’." },
  { id: "series-addons", text: "Add-on sections not listed on the 45 Series or Snap Decking flyers are shown as unavailable until Soderbloom's confirms pricing." },
  { id: "custom-length", text: "Lengths of 70 ft or more are custom: the price list says to call." },
  { id: "pole-counts", text: "Pole and wheel counts in the 3D model are illustrative; the published kit descriptions do not state counts." },
];

export const MAX_SECTIONS = 8;
export const MAX_ACCESSORIES = 16;

export function allLengths(series: SeriesId): { length: number; custom: boolean }[] {
  const s = SERIES[series];
  return [
    ...s.lengths.map((length) => ({ length, custom: false })),
    ...s.customLengths.map((length) => ({ length, custom: true })),
  ];
}

export const kitSku = (series: SeriesId, length: number) => `KIT-${series.toUpperCase()}-${length}`;
