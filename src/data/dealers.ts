/**
 * Dealer list transcribed from https://www.soderbloom.com/dealer.html.
 * We do not plot dealers on a map: no coordinates are verified. Each dealer gets a "directions" link
 * that opens a maps search for its published address, and a tap-to-call link.
 */
export type DealerLine = "docks" | "ice-houses";
export interface Dealer {
  id: string;
  name: string;
  /** street lines as published; may be empty when only a city is listed */
  street?: string;
  city: string;
  state: string;
  zip?: string;
  phone: string;
  lines: DealerLine[];
  /** extra place names when a dealer lists multiple locations */
  alsoIn?: string;
}

export const DEALERS: Dealer[] = [
  { id: "duluth-dock-n-lifts", name: "Duluth Dock-N-Lifts", street: "4955 Rice Lake Rd", city: "Duluth", state: "MN", zip: "55803", phone: "(218) 348-3625", lines: ["docks", "ice-houses"] },
  { id: "oars-n-mine", name: "Oars-N-Mine Docks & Lifts", street: "22640 MN-6", city: "Crosby", state: "MN", zip: "56441", phone: "(218) 546-6912", lines: ["docks", "ice-houses"] },
  { id: "ice-castle-usa", name: "Ice Castle USA", street: "334 19th Street SW, Suite 100", city: "Forest Lake", state: "MN", zip: "55025", phone: "(651) 272-5474", lines: ["docks", "ice-houses"] },
  { id: "hibbing-chrysler-center", name: "Hibbing Chrysler Center", street: "1321 E. 39th Street", city: "Hibbing", state: "MN", zip: "55746", phone: "(218) 263-7700", lines: ["docks", "ice-houses"] },
  { id: "pleasure-land-rv", name: "Pleasure Land RV Center", street: "17301 State Highway 371 N", city: "Brainerd", state: "MN", zip: "56401", phone: "(218) 454-7802", lines: ["docks", "ice-houses"] },
  { id: "turtle-lake-dock", name: "Turtle Lake Dock", street: "252 Hwy 8", city: "Turtle Lake", state: "WI", zip: "54810", phone: "(715) 554-5438", lines: ["docks", "ice-houses"] },
  { id: "smokey-hills", name: "Smokey Hills Outdoor Store", street: "19143 US Hwy 71", city: "Park Rapids", state: "MN", zip: "56470", phone: "(218) 237-5099", lines: ["ice-houses"] },
  { id: "county-6-gas-bait", name: "County 6 Gas and Bait", street: "24997 County Highway 6", city: "Detroit Lakes", state: "MN", zip: "56501", phone: "(701) 391-4414", lines: ["ice-houses"] },
  { id: "bemidji-sports-centre", name: "Bemidji Sports Centre", street: "1826 Anne St NW", city: "Bemidji", state: "MN", zip: "56601", phone: "(218) 751-4477", lines: ["ice-houses"] },
  { id: "the-woods", name: "The Woods Outdoor Sporting Goods", street: "34480 550 Ave.", city: "Warroad", state: "MN", zip: "56763", phone: "(218) 386-2590", lines: ["ice-houses"] },
  { id: "glacial-lakes", name: "Glacial Lakes Recreation", street: "28983 S Shore Drive", city: "Starbuck", state: "MN", zip: "56381", phone: "(320) 424-1231", lines: ["ice-houses"] },
  { id: "outer-edge", name: "Outer Edge Outdoor Adventures", street: "21145 Deer Ridge Dr", city: "Houston", state: "MN", zip: "55943", phone: "(507) 864-3699", lines: ["ice-houses"] },
  { id: "toppers-and-more", name: "Toppers & More", street: "1000 9th Ave S", city: "South Saint Paul", state: "MN", zip: "55075", phone: "(651) 451-1808", lines: ["ice-houses"] },
  { id: "grand-forks-subaru", name: "Grand Forks Subaru", street: "2400 Gateway Drive", city: "Grand Forks", state: "ND", zip: "58203", phone: "(888) 480-7945", lines: ["ice-houses"] },
  { id: "lake-region-rv", name: "Lake Region RV", street: "1002 Hwy 2 E", city: "Devils Lake", state: "ND", zip: "58301", phone: "(701) 662-4000", lines: ["ice-houses"] },
  { id: "james-kota", name: "James Kota, Inc.", street: "8141 36th Street SE", city: "Jamestown", state: "ND", zip: "58401", phone: "(701) 952-1600", lines: ["ice-houses"] },
  { id: "sakakawea-westside", name: "Sakakawea Westside Storage", street: "2663 140th Ave NW", city: "Alexander", state: "ND", zip: "58831", phone: "(218) 406-0480", lines: ["ice-houses"] },
  { id: "lifetime-lift-dock", name: "Lifetime Lift and Dock", city: "Eagle River", state: "WI", phone: "(920) 264-0380", lines: ["ice-houses"], alsoIn: "Green Bay, WI" },
  { id: "hennings-tackle", name: "Hennings Tackle", street: "1402 Indian Hills Drive", city: "Spirit Lake", state: "IA", zip: "51360", phone: "(712) 363-0271", lines: ["ice-houses"] },
  { id: "outdoor-motor-sports", name: "Outdoor Motor Sports", street: "3953 State Hwy 30", city: "Amsterdam", state: "NY", zip: "12010", phone: "(518) 842-8812", lines: ["ice-houses"] },
  { id: "roger-licht", name: "Roger Licht Ice Houses", street: "Box 189", city: "Stanford", state: "MT", zip: "59479", phone: "(406) 366-1580", lines: ["ice-houses"] },
];

export const STATE_NAMES: Record<string, string> = { MN: "Minnesota", WI: "Wisconsin", ND: "North Dakota", IA: "Iowa", NY: "New York", MT: "Montana" };

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, "")}`;
export function mapsUrl(d: Dealer): string {
  const q = d.street && !/^box/i.test(d.street) ? `${d.name}, ${d.street}, ${d.city}, ${d.state} ${d.zip ?? ""}` : `${d.name}, ${d.city}, ${d.state}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.trim())}`;
}
export const addressLines = (d: Dealer): string[] => [
  ...(d.street ? [d.street] : []),
  `${d.city}, ${d.state}${d.zip ? ` ${d.zip}` : ""}${d.alsoIn ? ` & ${d.alsoIn}` : ""}`,
];
