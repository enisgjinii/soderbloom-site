import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Render } from "@/components/site/Render";
import { Photo } from "@/components/site/Photo";
import { Check, Cta, DemoPriceNote, FaqList, JsonLd, PageHeader, Section, SectionHead, faqJsonLd, pageMeta } from "@/components/site/ui";
import { ADD_ON_SKUS, ADD_ON_SPECS, SERIES, SERIES_IDS, KIT_INCLUDES } from "@/data/catalog";
import { COMPANY } from "@/data/company";
import { FAQS } from "@/data/faq";
import { PRESETS } from "@/lib/dock/presets";
import { formatUSD, priceConfig } from "@/lib/dock/pricing";
import { encodeConfig } from "@/lib/dock/serialize";
import { galleryItem, kitSlug } from "@/lib/products";

export const metadata = pageMeta({
  title: "Aluminum Roll-In Docks | Modular Dock Systems from Minnesota",
  description: "Fully welded Aluma-Lite roll-in aluminum docks in 8 to 64 ft kits with L sections, sundecks, ramps and accessories. 2026 prices, decking options and assembly information.",
  path: "/docks",
});

const LENGTHS = [8, 12, 16, 24, 32, 40, 48, 56, 64, 72];
const strip = ["g9", "g11", "g17", "g24"].map(galleryItem);

export default function DocksPage() {
  const faqs = FAQS.filter((f) => f.group === "Docks");
  const presets = PRESETS.map((p) => {
    const cfg = p.build();
    return { ...p, cfg, price: priceConfig(cfg).subtotal, code: encodeConfig(cfg) };
  });
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader
        image={{ file: galleryItem("g5").file, alt: galleryItem("g5").alt }}
        crumbs={[{ label: "Docks" }]}
        title="Roll-in aluminum docks, fully welded."
        lead="A high quality aluminum dock at an affordable price: simple to set up, a breeze to take out, and made in Wright, Minnesota."
      >
        <Link href="/dock-configurator" className="btn btn-primary">
          Build your dock <ArrowRight size={18} />
        </Link>
        <Link href="/quote" className="btn btn-secondary">Request a quote</Link>
      </PageHeader>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
            <Photo file={galleryItem("g3").file} alt={galleryItem("g3").alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              ["Strong", "The entire frame is 1″ × 1.5″ aluminum tubing, fully welded. Extremely rigid Sunwalk decking means you feel the difference as soon as you step on."],
              ["Simple", "A custom extruded clip makes assembly fast and easy. The decking is permanently fixed to the frame, so in most cases you can pull out your whole dock configuration at once."],
              ["Accessorize", "A full line of accessories mounts without drilling, so you can move them anywhere on your dock at any time."],
              ["Reliable", "Soderbloom’s has been manufacturing docks for over 20 years in its hometown of Cromwell-Wright, Minnesota."],
            ].map(([t, b]) => (
              <div key={t}>
                <h2 className="h3">{t}</h2>
                <p className="mt-1.5 text-sm text-muted">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="alt" id="decking">
        <SectionHead eyebrow="Decking options" title="Three decking systems, one welded frame." lead="Sunwalk Wood Series comes standard. Soderbloom’s also publishes price lists for Sunwalk 45 Series and, new for 2026, Snap Decking." />
        <div className="grid gap-5 lg:grid-cols-3">
          {SERIES_IDS.map((id) => {
            const s = SERIES[id];
            return (
              <article key={id} className="card flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="h3">{s.name}</h3>
                  {s.badge && <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-ink">{s.badge}</span>}
                </div>
                <p className="mt-2 text-sm text-muted">{s.description}</p>
                <div className="mt-4 flex gap-2" aria-label="Decking colors">
                  {s.deckColors.map((c) => (
                    <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs">
                      <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: c.hex }} /> {c.label}
                    </span>
                  ))}
                </div>
                <p className="mt-5 text-sm">
                  Kits from <strong>{formatUSD(s.kitPrices[8]!)}</strong> (8 ft) to <strong>{formatUSD(s.kitPrices[s.lengths[s.lengths.length - 1]!]!)}</strong> ({s.lengths[s.lengths.length - 1]} ft)
                </p>
                <a href={s.source.url} target="_blank" rel="noreferrer" className="mt-auto pt-4 text-xs text-accent-text underline">
                  Source: {s.source.label}
                </a>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="kits">
        <SectionHead eyebrow="2026 straight kits" title="Kit lengths and prices" lead={`Kits include poles, wheels and hardware for a standard configuration. 70 ft and longer: call ${COMPANY.phone}.`} />
        <div className="card overflow-x-auto">
          <table className="table-sb min-w-[34rem]">
            <caption className="sr-only">Straight kit prices by length and decking system</caption>
            <thead>
              <tr>
                <th scope="col">Length</th>
                {SERIES_IDS.map((id) => (
                  <th key={id} scope="col" className="num">{SERIES[id].short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LENGTHS.map((len) => (
                <tr key={len}>
                  <th scope="row" className="!text-ink !normal-case !tracking-normal">{len} ft kit</th>
                  {SERIES_IDS.map((id) => {
                    const p = SERIES[id].kitPrices[len];
                    return (
                      <td key={id} className="num">
                        {p === undefined ? <span className="text-muted">—</span> : id === "wood" ? <Link className="font-semibold text-accent-text hover:underline" href={`/docks/${kitSlug(len)}`}>{formatUSD(p)}</Link> : formatUSD(p)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <th scope="row" className="!text-ink !normal-case !tracking-normal">70 ft +</th>
                <td colSpan={3} className="num">Call for pricing</td>
              </tr>
            </tbody>
          </table>
        </div>
        <DemoPriceNote>Prices are Soderbloom’s published 2026 list prices, subject to change without notice. “—” means that length isn’t listed for that system. Different lengths are priced individually, not by multiplying a shorter kit.</DemoPriceNote>
      </Section>

      <Section tone="alt">
        <SectionHead eyebrow="Add-on sections" title="Grow your dock in any direction." lead="Standard hardware is included with each section." />
        <div className="card overflow-x-auto">
          <table className="table-sb min-w-[34rem]">
            <caption className="sr-only">Add-on section prices by decking system</caption>
            <thead>
              <tr>
                <th scope="col">Section</th>
                {SERIES_IDS.map((id) => (
                  <th key={id} scope="col" className="num">{SERIES[id].short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ADD_ON_SKUS.map((sku) => (
                <tr key={sku}>
                  <th scope="row" className="!text-ink !normal-case !tracking-normal">{ADD_ON_SPECS[sku].name}</th>
                  {SERIES_IDS.map((id) => {
                    const p = SERIES[id].addOns[sku];
                    return <td key={id} className="num">{p === undefined ? <span className="text-muted" title="Not listed in Soderbloom’s flyer">—</span> : formatUSD(p)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">“—”: not listed on that system’s flyer. Ask Soderbloom’s whether it’s available.</p>
      </Section>

      <Section>
        <SectionHead title="Straight, L-shaped, with a sundeck, with a ramp." lead="Each layout opens in the builder as a real configuration you can change." />
        <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((p) => (
            <li key={p.id}>
              <Link href={`/dock-configurator?c=${p.code}`} className="group block">
                <div className="overflow-hidden rounded-lg bg-surface-2">
                  <Render name={p.id} alt={`${p.name} dock layout, rendered`} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="h3">{p.name}</h3>
                  <span className="font-semibold">{formatUSD(p.price)}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{p.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="alt">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Included & assembly" title="What comes in the kit" />
            <ul className="space-y-2.5">
              {KIT_INCLUDES.map((i) => <Check key={i}>{i}</Check>)}
            </ul>
            <p className="mt-5 text-muted">Soderbloom’s shares a video showing how to assemble your dock.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="https://www.youtube.com/watch?v=fvy26yfeqNc" target="_blank" rel="noreferrer" className="btn btn-secondary">Watch the assembly video</a>
              <Link href="/accessories" className="btn btn-secondary">Benches, ladders, wheels &amp; hardware</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {strip.map((g) => (
              <div key={g.id} className="relative aspect-square overflow-hidden rounded-xl bg-surface">
                <Photo file={g.file} alt={g.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="alt">
        <SectionHead eyebrow="FAQ" title="Dock questions" />
        <div className="max-w-3xl"><FaqList items={faqs} /></div>
      </Section>

      <Cta title="Design your dock in 3D." body="Choose a length, add sections and accessories, and see an itemized estimate.">
        <Link href="/dock-configurator" className="btn btn-primary">Build your dock</Link>
        <Link href="/dealers" className="btn btn-secondary">Find a dealer</Link>
      </Cta>
    </>
  );
}
