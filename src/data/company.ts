/** Verified business facts, from soderbloom.com. */
export const COMPANY = {
  legalName: "Soderbloom's Manufacturing",
  brand: "Aluma-Lite",
  tagline: "American-made aluminum docks and ice houses",
  phone: "(218) 644-3392",
  phoneHref: "tel:+12186443392",
  email: "sales@soderbloom.com",
  address: { line1: "1004 Highway 73", city: "Wright", state: "MN", zip: "55798", country: "US" },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("1004 Highway 73, Wright, MN 55798"),
  officialSite: "https://www.soderbloom.com/",
  social: {
    facebook: "https://m.facebook.com/people/Aluma-Lite-LLC/100048938781838/",
    instagram: "https://www.instagram.com/alumalite/",
    youtube: "https://www.youtube.com/channel/UCIJxB5Tg2n_8s3LTmwjUStg",
    x: "https://x.com/AlumaLlc",
  },
  /** Official pages this demo mirrors, for attribution + "see the official site" links. */
  official: {
    docks: "https://www.soderbloom.com/docks.html",
    icehouses: "https://www.soderbloom.com/icehouses.html",
    props: "https://www.soderbloom.com/proprepair.html",
    dealers: "https://www.soderbloom.com/dealer.html",
    tubelights: "https://www.soderbloom.com/tubelights.html",
    gallery: "https://www.soderbloom.com/gallery.html",
    shippingForm: "https://www.soderbloom.com/files/Prop%20Repair%20(1).pdf",
  },
};

export const DEMO_NOTICE =
  "Independent concept demonstration. Not the official Soderbloom's website and not an authorized sales channel. Nothing submitted here is sent to Soderbloom's.";

export const IMG_BASE = "https://www.soderbloom.com/images/";
export const img = (file: string) => `${IMG_BASE}${file}`;

export const NAV = [
  { href: "/docks", label: "Docks" },
  { href: "/accessories", label: "Accessories" },
  { href: "/ice-houses", label: "Ice Houses" },
  { href: "/prop-repair", label: "Prop Repair" },
  { href: "/tube-lights", label: "Tube Lights" },
  { href: "/dealers", label: "Dealers" },
  { href: "/gallery", label: "Gallery" },
] as const;
