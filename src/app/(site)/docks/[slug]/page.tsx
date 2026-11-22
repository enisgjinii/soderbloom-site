import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanView } from "@/components/configurator/PlanView";
import { Render } from "@/components/site/Render";
import { Check, Cta, DemoPriceNote, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { ADD_ON_SKUS, ADD_ON_SPECS, KIT_INCLUDES, SERIES, SERIES_IDS } from "@/data/catalog";
import { formatUSD } from "@/lib/dock/pricing";
import { encodeConfig } from "@/lib/dock/serialize";
import { CATALOG, kitCode, kitConfig, kitFromSlug, kitSlug } from "@/lib/products";

export function generateStaticParams() {
  return SERIES.wood.lengths.map((l) => ({ slug: kitSlug(l) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const len = kitFromSlug((await params).slug);
  if (!len) return {};
  return pageMeta({
    title: `${len} ft Aluminum Roll-In Dock Kit`,
    description: `Aluma-Lite ${len} ft fully welded aluminum roll-in dock kit with Sunwalk Wood Series decking: ${formatUSD(SERIES.wood.kitPrices[len]!)} (2026 list price). Includes poles, wheels and hardware for a standard configuration.`,
    path: `/docks/${kitSlug(len)}`,
  });
}

export default async function KitPage({ params }: { params: Promise<{ slug: string }> }) {
  const len = kitFromSlug((await params).slug);
  if (!len) notFound();
  const lengths = SERIES.wood.lengths;
  const i = lengths.indexOf(len);
  const prev = lengths[i - 1];
  const next = lengths[i + 1];
  const code = kitCode(len);
  const accessories = CATALOG.filter((c) => c.kind === "accessory");
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Docks", href: "/docks" }, { label: `${len} ft kit` }]}
        eyebrow="Straight dock kit"
        title={`${len} ft aluminum dock kit`}
        lead={`Fully welded 1″ × 1.5″ aluminum frame with Sunwalk Wood Series decking. 2026 list price ${formatUSD(SERIES.wood.kitPrices[len]!)}.`}
      >
        <Link href={`/dock-configurator?c=${code}`} className="btn btn-primary" data-testid="kit-configure">Configure this kit</Link>
        <Link href={`/quote?c=${code}`} className="btn btn-secondary">Request a quote</Link>
      </PageHeader>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-lg bg-surface-2">
              <Render name={`kit-${len}`} alt={`Rendered ${len} ft aluminum dock kit on a lake`} sizes="(min-width: 1024px) 55vw, 100vw" priority className="aspect-[3/2] w-full object-cover" />
            </div>
            <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface">
              <PlanView config={kitConfig(len)} className="h-24 w-full" />
            </div>
            <p className="mt-2 text-xs text-muted">Render from the 3D builder, and plan view. Illustrative, not an engineering drawing; walkway width is modeled at 4 ft pending confirmation.</p>
            <h2 className="h3 mt-8">Specifications</h2>
            <dl className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
              {[
                ["Length", `${len} ft`],
                ["Frame", "1″ × 1.5″ aluminum tubing, fully welded"],
                ["Decking", "Sunwalk Wood Series (standard); Cedar or Stone"],
                ["2026 list price", formatUSD(SERIES.wood.kitPrices[len]!, { cents: true })],
                ["Assembly", "Custom extruded clips; decking permanently fixed to the frame"],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-3 text-sm">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="text-muted">{v}</dd>
                </div>
              ))}
            </dl>
            <DemoPriceNote />
          </div>
          <div>
            <h2 className="h3">Included</h2>
            <ul className="mt-3 space-y-2.5">{KIT_INCLUDES.map((x) => <Check key={x}>{x}</Check>)}</ul>

            <h2 className="h3 mt-8">Same length, other decking</h2>
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface text-sm">
              {SERIES_IDS.map((id) => {
                const p = SERIES[id].kitPrices[len];
                return (
                  <li key={id} className="flex items-center justify-between px-4 py-3">
                    <span>{SERIES[id].name}</span>
                    <span className="font-semibold">{p === undefined ? "Not listed" : formatUSD(p)}</span>
                  </li>
                );
              })}
            </ul>

            <h2 className="h3 mt-8">Compatible add-ons</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {ADD_ON_SKUS.map((sku) => {
                const e = CATALOG.find((c) => c.sku === sku)!;
                return (
                  <li key={sku}>
                    <Link href={`/accessories/${e.slug}`} className="card block p-3 hover:border-accent">
                      <span className="block font-semibold">{ADD_ON_SPECS[sku].name}</span>
                      <span className="text-muted">{formatUSD(SERIES.wood.addOns[sku]!)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-muted">Add-on compatibility is modeled conservatively in the builder pending Soderbloom’s confirmation.</p>
            <p className="mt-4 text-sm">
              Plus {accessories.length} accessories: <Link href="/accessories" className="text-accent-text underline">browse all</Link>.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="alt">
        <SectionHead title="Other kit sizes" />
        <div className="flex flex-wrap gap-2">
          {lengths.map((l) => (
            <Link key={l} href={`/docks/${kitSlug(l)}`} aria-current={l === len ? "page" : undefined} className={`btn btn-sm ${l === len ? "btn-primary" : "btn-secondary"}`}>
              {l} ft
            </Link>
          ))}
        </div>
        <div className="mt-6 flex justify-between text-sm">
          {prev ? <Link className="text-accent-text underline" href={`/docks/${kitSlug(prev)}`}>← {prev} ft kit</Link> : <span />}
          {next ? <Link className="text-accent-text underline" href={`/docks/${kitSlug(next)}`}>{next} ft kit →</Link> : <span />}
        </div>
      </Section>

      <Cta title={`Start with the ${len} ft kit.`} body="Add sections and accessories in the builder and get an itemized estimate.">
        <Link href={`/dock-configurator?c=${encodeConfig(kitConfig(len))}`} className="btn btn-primary">Configure this kit</Link>
      </Cta>
    </>
  );
}
