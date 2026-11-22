import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { Check, Cta, FaqList, JsonLd, PageHeader, Section, SectionHead, faqJsonLd, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { FAQS } from "@/data/faq";
import { CUSTOM_STAINLESS, DUAL_COLUMNS, DUAL_ROWS, INBOARD_ROWS, PROP_COLUMNS, PROP_NOTES, PROP_ROWS, SHIPPING, SKEG_REPAIR, money } from "@/data/props";

export const metadata = pageMeta({
  title: "Propeller & Skeg Repair in Minnesota | Aluminum, Stainless, Brass, Bronze",
  description: "Soderbloom’s prop repair: aluminum, stainless, brass and bronze propellers repaired, welded, painted and balanced. 2026 repair prices, skeg repair and mail-in shipping.",
  path: "/prop-repair",
});

export default function PropRepairPage() {
  const faqs = FAQS.filter((f) => f.group === "Prop repair");
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader crumbs={[{ label: "Prop repair" }]} title="Take your damaged prop and make it new again." lead="Soderbloom’s has been in the prop business for over 40 years, repairing aluminum, stainless, brass and bronze propellers, and customizing them for hole shot, speed, RPM and cavitation problems.">
        <Link href="/contact?topic=prop-repair" className="btn btn-primary">Ask about a repair</Link>
        <a href={COMPANY.phoneHref} className="btn btn-secondary">Call {COMPANY.phone}</a>
      </PageHeader>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Prop customization" title="Fix it, or tune it." lead="Your propeller can be modified for your specific needs. Soderbloom’s says a large amount of time and testing goes into each modification." />
            <ul className="space-y-2.5">{PROP_NOTES.map((n) => <Check key={n}>{n}</Check>)}</ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white">
            <Photo file="8640609_v3.jpg" alt="Polished stainless steel three-blade propeller" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" priority />
          </div>
        </div>
      </Section>

      <Section tone="alt" id="skeg">
        <SectionHead eyebrow="Skeg repair" title="We now offer skeg repair." lead="Bring your boat in with the motor on and Soderbloom’s can fix your skeg. Pricing depends on the level of repair." />
        <dl className="max-w-xl divide-y divide-line border-y border-line">
          {SKEG_REPAIR.map((k) => (
            <div key={k.level} className="flex items-baseline justify-between py-3">
              <dt className="text-lg">{k.level}</dt>
              <dd className="font-display text-3xl font-semibold">${k.price}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted">Starting prices as published; the final cost depends on the repair needed.</p>
      </Section>

      <Section id="prices">
        <SectionHead eyebrow="2026 repair prices" title="Outboard & sterndrive props" lead="Prices include welding, painting and balancing. Blank cells mean no price is listed for that combination." />
        <div className="card overflow-x-auto">
          <table className="table-sb min-w-[40rem]">
            <caption className="sr-only">Repair prices by diameter, material and blade count</caption>
            <thead>
              <tr><th scope="col">Diameter</th>{PROP_COLUMNS.map((c) => <th key={c} scope="col" className="num">{c}</th>)}</tr>
            </thead>
            <tbody>
              {PROP_ROWS.map((r) => (
                <tr key={r.diameter}>
                  <th scope="row" className="!text-ink !normal-case !tracking-normal">{r.diameter}</th>
                  {r.prices.map((p, i) => <td key={i} className="num">{money(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div>
            <h3 className="h3">Dual-prop drives (stainless)</h3>
            <div className="card mt-3 overflow-x-auto">
              <table className="table-sb">
                <thead><tr><th scope="col">Drive</th>{DUAL_COLUMNS.map((c) => <th key={c} scope="col" className="num">{c}</th>)}</tr></thead>
                <tbody>{DUAL_ROWS.map((r) => <tr key={r.name}><th scope="row" className="!text-ink !normal-case !tracking-normal">{r.name}</th>{r.prices.map((p, i) => <td key={i} className="num">{money(p)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 className="h3">Inboard prop repair</h3>
            <div className="card mt-3 overflow-x-auto">
              <table className="table-sb">
                <thead><tr><th scope="col">Diameter</th><th scope="col" className="num">3-blade</th><th scope="col" className="num">4-blade</th></tr></thead>
                <tbody>{INBOARD_ROWS.map((r) => <tr key={r.diameter}><th scope="row" className="!text-ink !normal-case !tracking-normal">{r.diameter}</th><td className="num">{money(r.three)}</td><td className="num">{money(r.four)}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
          <div>
            <h3 className="h3">Custom stainless mods</h3>
            <div className="card mt-3">
              <ul className="divide-y divide-line">{CUSTOM_STAINLESS.map((c) => <li key={c.name} className="flex justify-between px-4 py-3 text-sm"><span>{c.name}</span><span className="font-semibold">{money(c.price)}</span></li>)}</ul>
            </div>
          </div>
        </div>
        <p className="mt-6 text-sm text-muted">Repair prices are published list prices and may vary with the condition of your propeller. Soderbloom’s confirms the final cost; they are not a guarantee.</p>
      </Section>

      <Section tone="alt" id="shipping">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Ship your prop" title="Send it in with a UPS label." lead={`Call ${COMPANY.phone} and Soderbloom’s can send you a UPS label.`} />
            <ul className="space-y-2.5">{SHIPPING.map((s) => <Check key={s.text}>{s.text}</Check>)}</ul>
            <a href={COMPANY.official.shippingForm} target="_blank" rel="noreferrer" className="btn btn-secondary mt-6">Download the official shipping form (PDF)</a>
          </div>
          <div><SectionHead eyebrow="FAQ" title="Prop repair questions" /><FaqList items={faqs} /></div>
        </div>
      </Section>

      <Cta title="Questions about a repair?" body="Tell us the prop type, diameter and damage.">
        <Link href="/contact?topic=prop-repair" className="btn btn-primary">Send an inquiry</Link>
        <a href={COMPANY.phoneHref} className="btn btn-secondary">Call {COMPANY.phone}</a>
      </Cta>
    </>
  );
}
