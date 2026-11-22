import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { Check, Cta, DemoPriceNote, FaqList, JsonLd, PageHeader, Section, SectionHead, faqJsonLd, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { COMPARE_ROWS, EXTREME_PACKAGE, ICE_HOUSE_ADDONS, ICE_HOUSE_ADVANTAGES, ICE_HOUSE_COLORS, ICE_HOUSE_MODELS, ICE_HOUSE_STANDARD_FEATURES, V_ADDON_BLURB, fmtUSD } from "@/data/icehouses";
import { FAQS } from "@/data/faq";
import { galleryItem } from "@/lib/products";

export const metadata = pageMeta({
  title: "Aluma-Lite Skid Ice Houses | Aluminum Fish Houses Made in Minnesota",
  description: "Insulated aluminum skid ice houses in 11 sizes from 5×7 to 8×16, Standard and Extreme packages, 2026-27 pricing, options and colors. Made in Wright, Minnesota.",
  path: "/ice-houses",
});

const photos = ["g27", "g34", "g53", "g36", "g46", "g56"].map(galleryItem);

export default function IceHousesPage() {
  const faqs = FAQS.filter((f) => f.group === "Ice houses");
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader image={{ file: galleryItem("g40").file, alt: galleryItem("g40").alt }} crumbs={[{ label: "Ice houses" }]} title="Lightweight aluminum. Built to last the season." lead="Every house is sprayed with insulation and comes ready to tow, with hitch, skis, windows and lighting. Customize the layout, windows and options.">
        <a href="#pricing" className="btn btn-primary">See 2026–27 pricing</a>
        <Link href="/dealers" className="btn btn-secondary">Find a dealer</Link>
      </PageHeader>

      <section className="border-b border-line">
        <dl className="container-x grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {ICE_HOUSE_ADVANTAGES.map((a) => (
            <div key={a.title} className="px-0 py-6 sm:px-6 sm:first:pl-0">
              <dt className="font-display text-xl font-semibold tracking-tight">{a.title}</dt>
              <dd className="mt-2 text-sm text-muted">{a.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Standard on every house" title="What you get" />
            <ul className="space-y-2.5">{ICE_HOUSE_STANDARD_FEATURES.map((f) => <Check key={f}>{f}</Check>)}</ul>
            <h3 className="h3 mt-8">Extreme package adds</h3>
            <ul className="mt-3 space-y-2.5">{EXTREME_PACKAGE.map((f) => <Check key={f}>{f}</Check>)}</ul>
            <p className="mt-6 text-sm text-muted">{V_ADDON_BLURB}</p>
          </div>
          <div>
            <SectionHead eyebrow="Compare" title="Standard vs. Extreme" />
            <div className="card overflow-x-auto">
              <table className="table-sb">
                <caption className="sr-only">Standard versus Extreme package</caption>
                <thead><tr><th scope="col">Option</th><th scope="col">Standard</th><th scope="col">Extreme</th></tr></thead>
                <tbody>
                  {COMPARE_ROWS.map((r) => (
                    <tr key={r.option}>
                      <th scope="row" className="!text-ink !normal-case !tracking-normal">{r.option}</th>
                      <td>{r.standard}</td>
                      <td className={r.extreme !== r.standard ? "font-semibold text-accent-text" : ""}>{r.extreme}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Section>

      <Section id="pricing">
        <SectionHead eyebrow="2026–27 pricing" title="Models, prices and weights" lead="Select a model for details and to request information." />
        <div className="card overflow-x-auto">
          <table className="table-sb min-w-[32rem]">
            <caption className="sr-only">Skid house models with Standard and Extreme prices and weight</caption>
            <thead>
              <tr><th scope="col">Model (ft)</th><th scope="col" className="num">Standard</th><th scope="col" className="num">Extreme</th><th scope="col" className="num">Weight (lbs)</th></tr>
            </thead>
            <tbody>
              {ICE_HOUSE_MODELS.map((m) => (
                <tr key={m.slug}>
                  <th scope="row" className="!normal-case !tracking-normal"><Link href={`/ice-houses/${m.slug}`} className="text-accent-text hover:underline" data-testid="ice-model">{m.size}</Link></th>
                  <td className="num">{fmtUSD(m.standard)}</td>
                  <td className="num">{fmtUSD(m.extreme)}</td>
                  <td className="num">{m.weightLbs.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DemoPriceNote>Soderbloom’s asks you to call your nearest dealer to order. Prices from the 2026–27 skid house price list.</DemoPriceNote>
      </Section>

      <Section tone="alt">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHead eyebrow="Options" title="Add-on prices" />
            <div className="card">
              <ul className="divide-y divide-line">
                {ICE_HOUSE_ADDONS.map((a) => (
                  <li key={a.name} className="flex items-baseline justify-between gap-4 px-4 py-2.5 text-sm">
                    <span>{a.name}{a.note && <span className="text-muted"> ({a.note})</span>}</span>
                    <span className="font-semibold tabular-nums">{a.price}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-xs text-muted">The source price table is laid out in columns; a few labels were paired with prices by reading order. Confirm options and pricing with Soderbloom’s before ordering.</p>
          </div>
          <div>
            <SectionHead eyebrow="Colors" title="Four finishes" />
            <ul className="grid grid-cols-2 gap-3">
              {ICE_HOUSE_COLORS.map((c) => (
                <li key={c.name} className="card flex items-center gap-3 p-3">
                  <span className="h-9 w-9 rounded-full border border-black/20" style={{ background: c.hex }} />
                  <span className="font-medium">{c.name}</span>
                </li>
              ))}
            </ul>
            <a className="btn btn-secondary mt-6" href="https://www.soderbloom.com/files/Aluma%20Lite%20Spec%20Sheet.pdf" target="_blank" rel="noreferrer">Official spec sheet (PDF)</a>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {photos.map((g) => (
            <div key={g.id} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-2">
              <Photo file={g.file} alt={g.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="mt-8 max-w-3xl"><FaqList items={faqs} /></div>
      </Section>

      <Cta title="Ask about an ice house." body={`Call a dealer to order, or contact Soderbloom’s at ${COMPANY.phone}.`}>
        <Link href="/contact?topic=ice-house" className="btn btn-primary">Send an inquiry</Link>
        <Link href="/dealers" className="btn btn-secondary">Find a dealer</Link>
      </Cta>
    </>
  );
}
