/** Prop repair data. Source: https://www.soderbloom.com/proprepair.html ("2026 Repair Prices"). Dollars. */
export const SKEG_REPAIR = [
  { level: "Full replacement", price: 450 },
  { level: "Major repair", price: 350 },
  { level: "Medium repair", price: 300 },
  { level: "Minor repair", price: 250 },
];

/** Outboard / sterndrive prop table. null = no price listed in that cell. */
export const PROP_COLUMNS = ["Aluminum 3-blade", "Aluminum 4-blade", "Stainless 3-blade", "Stainless 4-blade", "Stainless 5-blade"];
export const PROP_ROWS: { diameter: string; prices: (number | null)[] }[] = [
  { diameter: "Up to 9 1/2″", prices: [35, 40, 60, 80, null] },
  { diameter: "9 3/4″ to 11 1/2″", prices: [40, 46, 80, 85, null] },
  { diameter: "11 3/4″ to 13 1/2″", prices: [50, 58, 125, 135, 155] },
  { diameter: "13 3/4″ to 14 3/4″", prices: [55, 64, 135, 155, 165] },
  { diameter: "15″ and up", prices: [65, 75, 145, 165, 175] },
];

/** Dual-prop (stern drive) pricing: columns are stainless 3-blade, stainless 4-blade. */
export const DUAL_COLUMNS = ["3-blade", "4-blade"];
export const DUAL_ROWS: { name: string; prices: (number | null)[] }[] = [
  { name: "Bravo 3, each", prices: [125, 155] },
  { name: "Volvo Duo, each", prices: [125, 155] },
  { name: "Bravo 3, set", prices: [145, 265] },
  { name: "Volvo Duo, set", prices: [135, 265] },
];

export const INBOARD_ROWS = [
  { diameter: "10 – 12 3/4″", three: 125, four: 145 },
  { diameter: "13 – 14 3/4″", three: 150, four: 175 },
  { diameter: "15 – 16″", three: 155, four: 185 },
];

export const CUSTOM_STAINLESS = [
  { name: "Double cupping", price: 75 },
  { name: "Ventilation holes", price: 60 },
];

export const SHIPPING = [
  { text: "Add $15 to repair prices for return shipping on aluminum propellers", amount: 15 },
  { text: "Add $20 to repair prices for return shipping on stainless propellers", amount: 20 },
  { text: "More than one propeller: add $25 for return shipping", amount: 25 },
];

export const PROP_NOTES = [
  "All repair prices include welding, painting and balancing.",
  "All stainless propellers are buffed to a mirror finish, except Teflon-coated props.",
  "We repair aluminum, stainless, brass and bronze props.",
];

export const money = (n: number | null) => (n === null ? "—" : `$${n.toFixed(2)}`);
