import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Cta, DemoPriceNote, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { ACCESSORIES } from "@/data/catalog";
import { formatUSD } from "@/lib/dock/pricing";
import { CATALOG, catalogBySlug } from "@/lib/products";

export const dynamicParams = false;
export function generateStaticParams() {
  return CATALOG.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = catalogBySlug((await params).slug);
  if (!e) return {};
  return pageMeta({ title: `${e.name} | Aluma-Lite Dock ${e.kind === "section" ? "Section" : "Accessory"}`, description: `${e.name}: ${e.blurb} ${formatUSD(e.price)} ${e.unitLabel} (2026 list price).`, path: `/accessories/${e.slug}` });
}

export default async function AccessoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = catalogBySlug((await params).slug);
  if (!e) notFound();
  const cat = e.kind === "section" ? "sections" : ACCESSORIES[e.sku as keyof typeof ACCESSORIES].category;
  const related = CATALOG.filter((c) => c.slug !== e.slug && (c.kind === "section" ? "sections" : ACCESSORIES[c.sku as keyof typeof ACCESSORIES].category) === cat).slice(0, 3);
  return (
    <>
      <PageHeader crumbs={[{ label: "Accessories", href: "/accessories" }, { label: e.name }]} eyebrow={e.kind === "section" ? "Add-on section" : "Accessory"} title={e.name} lead={e.blurb}>
        <Link href="/dock-configurator" className="btn btn-primary">Add it in the 3D builder</Link>
        <Link href="/quote" className="btn btn-secondary">Request a quote</Link>
      </PageHeader>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div>
            <h2 className="h3">Details</h2>
            <ul className="mt-4 space-y-2.5">{e.details.map((d) => <Check key={d}>{d}</Check>)}</ul>
            {e.kind === "section" && <p className="mt-6 text-sm text-muted">Attachment rules in the 3D builder are conservative demo constraints. Soderbloom’s should confirm exact compatibility.</p>}
          </div>
          <aside className="card h-fit p-6">
            <p className="text-sm text-muted">2026 list price</p>
            <p className="font-display text-4xl font-semibold">{formatUSD(e.price, { cents: true })}</p>
            <p className="text-sm text-muted">{e.unitLabel}{e.unitVerified ? "" : " (unit to be confirmed)"}</p>
            <DemoPriceNote />
          </aside>
        </div>
      </Section>
      {related.length > 0 && (
        <Section tone="alt">
          <SectionHead title="Related" />
          <ul className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/accessories/${r.slug}`} className="card block p-5 hover:border-accent">
                  <span className="font-semibold">{r.name}</span>
                  <span className="mt-1 block text-sm text-muted">{formatUSD(r.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Cta title="Design around it.">
        <Link href="/dock-configurator" className="btn btn-primary">Open the builder</Link>
      </Cta>
    </>
  );
}
