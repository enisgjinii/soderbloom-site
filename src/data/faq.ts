/** FAQ. Every answer is traceable to soderbloom.com or flagged as "ask Soderbloom's". */
export interface Faq {
  q: string;
  a: string;
  group: "Docks" | "Ordering" | "Ice houses" | "Prop repair";
}

export const FAQS: Faq[] = [
  { group: "Docks", q: "What are the docks made of?", a: "The entire frame is made with 1″ × 1.5″ aluminum tubing, fully welded. Sunwalk decking is permanently fixed to the frame." },
  { group: "Docks", q: "How do I install and remove a dock?", a: "Aluma-Lite docks use a custom extruded clip so assembly is fast and easy. Because the decking is permanently fixed to the frame, take-out is hassle free, and in most cases you can pull out your whole dock configuration at once. Soderbloom’s publishes assembly instructions on its site." },
  { group: "Docks", q: "What decking comes standard?", a: "Sunwalk Wood Series decking comes standard, with other options available. It is described as maintenance free (no painting, staining, insects, splinters or rot), cool underfoot, UV protected, stiff and impact resistant. Cedar and Stone are the listed colors. Soderbloom’s also lists Sunwalk 45 Series and, new for 2026, Snap Decking." },
  { group: "Docks", q: "What is included in a straight kit?", a: "Kits include poles, wheels and hardware for a standard configuration. Add-on sections list standard hardware as included." },
  { group: "Docks", q: "Do accessories need drilling?", a: "No. Accessories are mounted without drilling holes, so you can move them anywhere on your dock at any time." },
  { group: "Docks", q: "Can I buy a dock longer than 64 feet?", a: "Yes, kits of 70 feet and up are priced by calling Soderbloom’s at (218) 644-3392." },
  { group: "Ordering", q: "How do I order a dock?", a: "Call or stop by Soderbloom’s in Wright, Minnesota, or find an Aluma-Lite dealer near you. This concept demo can’t place orders." },
  { group: "Ordering", q: "Are the prices in the 3D builder final?", a: "No. The builder shows an estimated product subtotal from Soderbloom’s published 2026 price list, which is subject to change without notice. Shipping, installation and taxes aren’t included and must be confirmed with Soderbloom’s." },
  { group: "Ice houses", q: "What comes standard on every skid ice house?", a: "A hitch, 3/8″ Hyfax coated skis, 2 thermal pane windows, 2 interior LED lights, 1 exterior LED light, hole covers, and spray-foamed interior and underbody." },
  { group: "Ice houses", q: "What is the Extreme package?", a: "An upgrade that adds an LP tank holder with pass-thru, diamond plate around the entire base, and tow points on each ski." },
  { group: "Ice houses", q: "Where do I order an ice house?", a: "Soderbloom’s asks you to call your nearest dealer to order. See the dealer list for locations." },
  { group: "Prop repair", q: "What types of props do you repair?", a: "Aluminum, stainless, brass and bronze propellers, plus prop customization for hole shot, speed, RPM and cavitation problems." },
  { group: "Prop repair", q: "Can I ship my prop in?", a: "Yes. Call Soderbloom’s at (218) 644-3392 and they can send you a UPS label. Return shipping is added to the repair price: $15 for aluminum, $20 for stainless, $25 if you send more than one propeller." },
  { group: "Prop repair", q: "Do you repair skegs?", a: "Yes. Bring your boat in with the motor on. Pricing depends on the level of repair, from $250 (minor) to $450 (full replacement)." },
];
