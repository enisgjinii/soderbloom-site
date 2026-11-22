import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import { HeroIntro } from "@/components/motion/HeroIntro";
import { ScrollStory, type StoryStep } from "@/components/motion/ScrollStory";
import { WordReveal } from "@/components/motion/WordReveal";
import { Photo } from "@/components/site/Photo";
import { JsonLd, orgJsonLd, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { SERIES } from "@/data/catalog";
import { DEALERS } from "@/data/dealers";
import { ICE_HOUSE_MODELS } from "@/data/icehouses";
import { presetById } from "@/lib/dock/presets";
import { formatUSD, priceConfig } from "@/lib/dock/pricing";
import { encodeConfig } from "@/lib/dock/serialize";
import { galleryItem } from "@/lib/products";

export const metadata = pageMeta({
  title: "Aluminum Roll-In Docks, Skid Ice Houses & Prop Repair in Minnesota",
  description: "Aluma-Lite roll-in aluminum docks, skid ice houses, solar tube lights and prop repair, manufactured in Wright, Minnesota. Design your dock in 3D and get an itemized estimate.",
  path: "/",
});

const hero = galleryItem("g2");

function story(): StoryStep[] {
  const make = (id: string, title: string, body: string, line: string): StoryStep => {
    const cfg = presetById(id)!.build();
    return { title, body, render: id, alt: `${title} Rendered dock layout.`, price: priceConfig(cfg).subtotal, line, href: `/dock-configurator?c=${encodeConfig(cfg)}` };
  };
  return [
    make("straight-16", "Start with a kit.", "Straight kits run from 8 to 64 feet, with poles, wheels and hardware included.", "16 ft straight kit"),
    make("straight-32", "Reach deeper water.", "Each length is priced from Soderbloom’s list, never stretched from a smaller one.", "32 ft straight kit"),
    make("l-shaped", "Add an L section.", "L sections connect where they should and are refused where they can’t.", "32 ft kit + 16 ft L section"),
    make("sundeck", "Finish with a sundeck.", "An 8 × 8 ft sundeck, a bench and a ladder. Every part is in the estimate.", "32 ft kit + sundeck, bench, ladder"),
    make("ramp-accessories", "Ramps and the details.", "Shore ramp, steps, bumpers, cleats and shore wheels, itemized to the dollar.", "24 ft kit + ramp and accessories"),
  ];
}

export default function Home() {
  const steps = story();
  const lowestIce = Math.min(...ICE_HOUSE_MODELS.map((m) => m.standard));
  const stateCount = new Set(DEALERS.map((d) => d.state)).size;
  const mosaic = ["g11", "g29", "g23", "g36", "g12", "g53", "g8", "g40"].map(galleryItem);

  return (
    <>
      <JsonLd data={orgJsonLd()} />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-black text-white">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-[-8%_0]" data-parallax="8">
            <Photo file={hero.file} alt={hero.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/75" />
        </div>
        <HeroIntro className="container-x flex min-h-[min(88svh,820px)] flex-col items-center justify-center py-24 text-center">
          <p data-hero className="text-lg font-medium text-white/80">Aluma-Lite docks</p>
          <h1 data-hero className="h1 mt-3 max-w-4xl">Aluminum docks. Built in Minnesota.</h1>
          <p data-hero className="mt-5 max-w-xl text-lg text-white/80 sm:text-xl">
            Welded, roll-in and, in most cases, out in one piece. Lay yours out in 3D and watch the price as you go.
          </p>
          <div data-hero className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link href="/dock-configurator" className="btn btn-primary !min-h-12 !px-7 !text-base" data-testid="hero-build">
              Build your dock
            </Link>
            <Link href="/docks" className="inline-flex items-center gap-1 text-lg text-white underline-offset-4 hover:underline">
              Explore products <ArrowRight size={18} />
            </Link>
          </div>
        </HeroIntro>
      </section>

      {/* Facts */}
      <section aria-label="At a glance" className="bg-bg">
        <dl className="container-x grid grid-cols-2 gap-y-10 py-16 text-center sm:py-24 md:grid-cols-4">
          {[
            [<CountUp key="a" to={64} suffix=" ft" />, "longest standard kit. 70 ft+ on request."],
            [<span key="b">1″ × 1.5″</span>, "welded aluminum tube frame"],
            [<CountUp key="c" to={ICE_HOUSE_MODELS.length} />, "skid ice house sizes"],
            [<CountUp key="d" to={DEALERS.length} />, `dealers across ${stateCount} states`],
          ].map(([n, l], i) => (
            <div key={i} data-reveal="24" data-delay={String(i * 0.08)}>
              <dt className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">{n}</dt>
              <dd className="mx-auto mt-2 max-w-[12rem] text-sm text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Products */}
      <section className="bg-surface-2 py-16 sm:py-24">
        <div className="container-x">
          <h2 className="h2 text-center" data-reveal>The whole shop.</h2>
          <div data-stagger className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              { href: "/docks", t: "Aluminum docks", s: `Kits from ${formatUSD(SERIES.wood.kitPrices[8]!)}`, f: galleryItem("g12").file, a: galleryItem("g12").alt, cls: "min-h-[28rem] md:row-span-2 md:min-h-[44rem]", fit: "object-cover", light: false },
              { href: "/ice-houses", t: "Skid ice houses", s: `From ${formatUSD(lowestIce * 100)}`, f: galleryItem("g28").file, a: galleryItem("g28").alt, cls: "min-h-[20rem]", fit: "object-cover", light: false },
              { href: "/prop-repair", t: "Prop repair", s: "From $35 a prop", f: "8640609_v3.jpg", a: "Polished stainless propeller", cls: "min-h-[20rem] bg-white", fit: "object-contain p-8 pb-24", light: true },
              { href: "/tube-lights", t: "Solar tube lights", s: "Custom, from $225", f: "IMG_6342.jpeg", a: "Two custom illuminated tube lights", cls: "min-h-[20rem] md:col-span-2", fit: "object-cover object-[50%_30%]", light: false },
            ].map((c) => (
              <Link key={c.href} href={c.href} className={`tile group relative isolate bg-surface ${c.cls}`}>
                <Photo file={c.f} alt={c.a} fill sizes="(min-width: 768px) 50vw, 100vw" className={`${c.fit} transition duration-[1200ms] ease-out group-hover:scale-[1.04]`} />
                <div className={`absolute inset-x-0 bottom-0 p-6 sm:p-8 ${c.light ? "text-ink" : "bg-gradient-to-t from-black/75 to-transparent pt-16 text-white"}`}>
                  <h3 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{c.t}</h3>
                  <p className="mt-1 opacity-85">{c.s}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll story (GSAP) */}
      <section className="bg-black text-white" aria-labelledby="story-h">
        <div className="container-x pt-20 text-center sm:pt-28">
          <h2 id="story-h" className="h2" data-reveal>Build it. Watch it come together.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/70" data-reveal data-delay="0.1">Real layouts from the 3D builder, priced by the same engine that prices your quote.</p>
        </div>
        <ScrollStory steps={steps} />
        <div className="container-x pb-20 text-center sm:pb-28">
          <Link href="/dock-configurator" className="btn btn-primary !min-h-12 !px-7 !text-base">Open the builder</Link>
        </div>
      </section>

      {/* Statement */}
      <section className="bg-bg py-24 sm:py-36">
        <div className="container-x max-w-5xl">
          <WordReveal
            className="font-display text-[clamp(1.9rem,4.6vw,3.6rem)] font-semibold leading-[1.12] tracking-tight"
            text="Fully welded 1″ × 1.5″ aluminum tube. Decking fixed to the frame. A custom extruded clip joins the sections. Most docks come out all at once."
          />
        </div>
      </section>

      {/* Specs */}
      <section className="bg-surface-2 py-16 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div className="tile relative aspect-[4/3]" data-reveal>
            <div className="absolute inset-[-6%_0]" data-parallax="6">
              <Photo file={galleryItem("g19").file} alt={galleryItem("g19").alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div>
            <h2 className="h2" data-reveal>What you’re actually buying.</h2>
            <dl className="mt-8 divide-y divide-line border-y border-line" data-stagger>
              {[
                ["Frame", "Kits include poles, wheels and hardware for a standard layout."],
                ["Decking", "Sunwalk Wood Series as standard, in Cedar or Stone. Sunwalk 45 Series and the 2026 Snap Decking are also priced."],
                ["Add-ons", "Benches, ladders, steps and the rest mount without drilling, and move whenever you like."],
                ["Made in", "Wright, Minnesota. Sold direct and through dealers."],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="text-muted">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/docks" className="link-arrow mt-6 inline-flex items-center gap-1">Dock prices and sizes <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      {/* Photos: scroll-driven drift */}
      <section aria-label="Photos" className="overflow-hidden bg-bg py-16 sm:py-24">
        <ul data-marquee="22" className="flex w-[160%] gap-4 pl-4 sm:gap-6">
          {mosaic.map((g) => (
            <li key={g.id} className="tile relative aspect-[4/5] w-[46vw] shrink-0 sm:w-[22vw]">
              <Photo file={g.file} alt={g.alt} fill sizes="25vw" className="object-cover" />
            </li>
          ))}
        </ul>
        <div className="container-x mt-8 text-center"><Link href="/gallery" className="link-arrow inline-flex items-center gap-1">See the gallery <ArrowRight size={16} /></Link></div>
      </section>

      {/* Closing */}
      <section className="bg-black px-4 py-24 text-center text-white sm:py-32">
        <h2 className="h2 mx-auto max-w-3xl" data-reveal>Questions first? Call the shop.</h2>
        <p className="mt-4 text-lg text-white/70" data-reveal data-delay="0.1">{COMPANY.phone} · {COMPANY.address.city}, {COMPANY.address.state}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3" data-reveal data-delay="0.2">
          <a href={COMPANY.phoneHref} className="btn btn-primary !min-h-12 !px-7 !text-base">Call {COMPANY.phone}</a>
          <Link href="/dealers" className="inline-flex items-center gap-1 text-lg text-[#35b5eb] hover:underline">Find a dealer <ArrowRight size={18} /></Link>
        </div>
      </section>
    </>
  );
}
