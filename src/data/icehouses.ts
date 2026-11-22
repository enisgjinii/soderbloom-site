/**
 * Aluma-Lite Skid Ice House data. Source: https://www.soderbloom.com/icehouses.html
 * "2026-27 Skid House Pricing". Dollars (not cents); this product line is browse + inquiry only.
 */
export interface IceHouseModel {
  slug: string;
  size: string; // e.g. "6x10"
  widthFt: number;
  lengthFt: number;
  standard: number;
  extreme: number;
  weightLbs: number;
}

const m = (w: number, l: number, standard: number, extreme: number, weightLbs: number): IceHouseModel => ({
  slug: `${w}x${l}`,
  size: `${w}×${l}`,
  widthFt: w,
  lengthFt: l,
  standard,
  extreme,
  weightLbs,
});

export const ICE_HOUSE_MODELS: IceHouseModel[] = [
  m(5, 7, 7075, 7690, 400),
  m(6, 8, 7850, 8500, 540),
  m(6, 10, 8576, 9226, 675),
  m(6, 12, 9576, 10226, 800),
  m(6, 14, 10188, 10838, 950),
  m(6, 16, 10756, 11406, 1100),
  m(8, 8, 8421, 9071, 710),
  m(8, 10, 9363, 10013, 870),
  m(8, 12, 10420, 11070, 1045),
  m(8, 14, 11024, 11674, 1250),
  m(8, 16, 11657, 12307, 1450),
];

export const ICE_HOUSE_STANDARD_FEATURES = [
  "Hitch",
  "3/8″ Hyfax coated skis",
  "2 thermal pane windows",
  "2 LED interior lights",
  "1 LED exterior light",
  "Hole covers",
  "Spray-foamed interior and underbody",
];

export const EXTREME_PACKAGE = [
  "LP tank holder with pass-thru",
  "Diamond plate around the entire base",
  "Tow points on each ski",
];

export const COMPARE_ROWS: { option: string; standard: string; extreme: string }[] = [
  { option: "LED lights", standard: "Yes", extreme: "Yes" },
  { option: "Hitch", standard: "Yes", extreme: "Yes" },
  { option: "Catch covers", standard: "Yes", extreme: "Yes" },
  { option: "Windows", standard: "2", extreme: "2" },
  { option: "Hyfax", standard: "3/8″", extreme: "3/8″" },
  { option: "Propane tank holder", standard: "No", extreme: "Yes" },
  { option: "Ski tie-downs", standard: "No", extreme: "Yes" },
  { option: "Base diamond plate", standard: "No", extreme: "Yes" },
];

/**
 * Add-on prices. NOTE: the source page is a table whose cells were flattened; where a label and its
 * price were adjacent we paired them in reading order. Items marked `verify` should be double-checked
 * against the official page before launch.
 */
export interface AddOn {
  name: string;
  price: string;
  note?: string;
  verify?: boolean;
}
export const ICE_HOUSE_ADDONS: AddOn[] = [
  { name: "Extreme package", price: "$650", verify: true },
  { name: "V front, 6′ house", price: "$750", verify: true },
  { name: "V front, 8′ house", price: "$900", verify: true },
  { name: "6.5 ft width", price: "$900", verify: true },
  { name: "7 ft width", price: "$900", verify: true },
  { name: "Color match door", price: "$300", verify: true },
  { name: "Extra hole cover", price: "$40 each" },
  { name: "Extra lights", price: "$40 each" },
  { name: "Extra windows", price: "$325 each" },
  { name: "110 wire (2 outlets)", price: "$300" },
  { name: "Propane tank holder", price: "$200" },
  { name: "110 lb tank holder", price: "$305", verify: true },
  { name: "Spear hole", price: "$275", verify: true },
  { name: "Direct vent heater, 11k", price: "$1,200", note: "No install", verify: true },
  { name: "Two tone (color option)", price: "$600", verify: true },
  { name: "Rubber floor", price: "$54 per ft" },
  { name: "High rise (+3″ clearance)", price: "$310 – $673", note: "Price range as listed" },
];

export const ICE_HOUSE_COLORS = [
  { name: "White", hex: "#f2f2ee" },
  { name: "Charcoal", hex: "#4a4d50" },
  { name: "Blue", hex: "#2c4f86" },
  { name: "Black", hex: "#1b1c1e" },
];

export const V_ADDON_BLURB =
  "The “V” add-on adds up to 2′ of usable space at the front of the house, which works well for extra storage and shelving. It also adds a 4′ ski in the center of the house for extra flotation in deep snow.";

export const ICE_HOUSE_ADVANTAGES = [
  { title: "Lightweight and durable", body: "Made of high-quality aluminum, so they're lightweight yet sturdy, and resistant to rot and corrosion." },
  { title: "Easy to transport", body: "Light enough to take to your spot by ATV or snowmobile, so you can go where the roads don't." },
  { title: "Insulated", body: "Sprayed with insulation to keep the inside warm and comfortable for long hours on the ice." },
  { title: "Customizable", body: "A range of sizes, with layout, number of windows and other features you can tailor." },
];

export const fmtUSD = (n: number) => `$${n.toLocaleString("en-US")}`;
export const findModel = (slug: string) => ICE_HOUSE_MODELS.find((x) => x.slug === slug);
