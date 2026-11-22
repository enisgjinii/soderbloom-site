import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Cta, DemoPriceNote, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { EXTREME_PACKAGE, ICE_HOUSE_COLORS, ICE_HOUSE_MODELS, ICE_HOUSE_STANDARD_FEATURES, findModel, fmtUSD } from "@/data/icehouses";

export const dynamicParams = false;
export function generateStaticParams() {
  return ICE_HOUSE_MODELS.map((m) => ({ model: m.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ model: string }> }): Promise<Metadata> {
  const m = findModel((await params).model);
  if (!m) return {};
  return pageMeta({
    title: `${m.size} Skid Ice House | Aluma-Lite`,
    description: `Aluma-Lite ${m.widthFt}×${m.lengthFt} ft aluminum skid ice house, ${m.weightLbs.toLocaleString()} lbs. Standard ${fmtUSD(m.standard)}, Extreme ${fmtUSD(m.extreme)} (2026–27 list prices).`,
    path: `/ice-houses/${m.slug}`,
  });
}

export default async function IceHouseModelPage({ params }: { params: Promise<{ model: string }> }) {
  const m = findModel((await params).model);
  if (!m) notFound();
  const idx = ICE_HOUSE_MODELS.indexOf(m);
  const others = [ICE_HOUSE_MODELS[idx - 1], ICE_HOUSE_MODELS[idx + 1]].filter(Boolean) as typeof ICE_HOUSE_MODELS;
  return (
    <>
      <PageHeader crumbs={[{ label: "Ice houses", href: "/ice-houses" }, { label: m.size }]} eyebrow="Skid ice house" title={`${m.size} ft Aluma-Lite skid house`} lead={`${m.weightLbs.toLocaleString()} lbs. Insulated aluminum, with hitch, Hyfax-coated skis, two windows and LED lighting.`}>
        <Link href={`/contact?topic=ice-house&model=${m.slug}`} className="btn btn-primary" data-testid="ice-inquire">Inquire about this model</Link>
        <Link href="/dealers" className="btn btn-secondary">Find a dealer</Link>
      </PageHeader>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="h3">Prices (2026–27 list)</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="card p-5">
                <p className="text-sm text-muted">Standard</p>
                <p className="font-display text-4xl font-semibold">{fmtUSD(m.standard)}</p>
              </div>
              <div className="card border-accent p-5">
                <p className="text-sm text-muted">Extreme package</p>
                <p className="font-display text-4xl font-semibold">{fmtUSD(m.extreme)}</p>
                <p className="mt-1 text-xs text-muted">+{fmtUSD(m.extreme - m.standard)} over Standard</p>
              </div>
            </div>
            <DemoPriceNote>Call your nearest dealer to order. Options are priced separately; see the ice house page.</DemoPriceNote>
            <h2 className="h3 mt-8">Specifications</h2>
            <dl className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface text-sm">
              {[["Width × length", `${m.widthFt} × ${m.lengthFt} ft`], ["Weight", `${m.weightLbs.toLocaleString()} lbs`], ["Skis", "3/8″ Hyfax coated"], ["Windows", "2 thermal pane"], ["Colors", ICE_HOUSE_COLORS.map((c) => c.name).join(", ")]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-3"><dt className="font-semibold">{k}</dt><dd className="text-muted">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="h3">Standard on every house</h2>
            <ul className="mt-3 space-y-2.5">{ICE_HOUSE_STANDARD_FEATURES.map((f) => <Check key={f}>{f}</Check>)}</ul>
            <h2 className="h3 mt-8">Extreme package adds</h2>
            <ul className="mt-3 space-y-2.5">{EXTREME_PACKAGE.map((f) => <Check key={f}>{f}</Check>)}</ul>
          </div>
        </div>
      </Section>
      <Section tone="alt">
        <SectionHead title="Other sizes" />
        <div className="flex flex-wrap gap-2">
          {ICE_HOUSE_MODELS.map((x) => (
            <Link key={x.slug} href={`/ice-houses/${x.slug}`} aria-current={x.slug === m.slug ? "page" : undefined} className={`btn btn-sm ${x.slug === m.slug ? "btn-primary" : "btn-secondary"}`}>{x.size}</Link>
          ))}
        </div>
        {others.length > 0 && <p className="mt-4 text-sm text-muted">Next to this size: {others.map((o) => o.size).join(" and ")}.</p>}
      </Section>
      <Cta title="Interested in this house?">
        <Link href={`/contact?topic=ice-house&model=${m.slug}`} className="btn btn-primary">Send an inquiry</Link>
      </Cta>
    </>
  );
}
