import { ACCESSORIES, ADD_ON_SPECS, SERIES, type AccessorySku, type AddOnSku } from "@/data/catalog";
import { GALLERY } from "@/data/gallery";
import { applyAction, defaultConfig } from "@/lib/dock/actions";
import { encodeConfig } from "@/lib/dock/serialize";
import type { DockConfig } from "@/lib/dock/types";

export const kitSlug = (len: number) => `${len}-ft-aluminum-dock-kit`;
export function kitFromSlug(slug: string): number | null {
  const m = /^(\d+)-ft-aluminum-dock-kit$/.exec(slug);
  const len = m ? Number(m[1]) : NaN;
  return SERIES.wood.lengths.includes(len) ? len : null;
}
export function kitConfig(len: number): DockConfig {
  const r = applyAction(defaultConfig(), { type: "setLength", length: len });
  if (!r.ok) throw new Error(r.reason);
  return r.config;
}
export const kitCode = (len: number) => encodeConfig(kitConfig(len));

export const galleryItem = (id: string) => {
  const g = GALLERY.find((x) => x.id === id);
  if (!g) throw new Error(`no gallery item ${id}`);
  return g;
};

export interface CatalogEntry {
  slug: string;
  name: string;
  kind: "section" | "accessory";
  sku: AddOnSku | AccessorySku;
  blurb: string;
  details: string[];
  categoryLabel: string;
  /** cents, Wood Series price list */
  price: number;
  unitLabel: string;
  unitVerified: boolean;
}

const sectionSlug = (sku: AddOnSku) => ({ L8: "8-ft-l-section", L16: "16-ft-l-section", SUNDECK: "8x8-sundeck", WEDGE: "wedge-left-or-right", RAMP4: "4x4-ramp", RAMP8: "4x8-ramp" })[sku];

export const CATALOG: CatalogEntry[] = [
  ...(Object.keys(ADD_ON_SPECS) as AddOnSku[]).map<CatalogEntry>((sku) => ({
    slug: sectionSlug(sku),
    name: ADD_ON_SPECS[sku].name,
    kind: "section",
    sku,
    blurb: ADD_ON_SPECS[sku].blurb,
    details: ["Standard hardware included", "Priced for Sunwalk Wood Series; see the 45 Series and Snap Decking flyers for other price lists"],
    categoryLabel: "Add-on sections",
    price: SERIES.wood.addOns[sku]!,
    unitLabel: "each",
    unitVerified: true,
  })),
  ...(Object.keys(ACCESSORIES) as AccessorySku[]).map<CatalogEntry>((sku) => ({
    slug: ACCESSORIES[sku].slug,
    name: ACCESSORIES[sku].name,
    kind: "accessory",
    sku,
    blurb: ACCESSORIES[sku].blurb,
    details: ACCESSORIES[sku].details,
    categoryLabel: ACCESSORIES[sku].category,
    price: ACCESSORIES[sku].price,
    unitLabel: ACCESSORIES[sku].unit === "ft" ? "per ft" : ACCESSORIES[sku].unit === "kit" ? "per kit" : "each",
    unitVerified: ACCESSORIES[sku].unitVerified,
  })),
];
export const catalogBySlug = (slug: string) => CATALOG.find((c) => c.slug === slug);
