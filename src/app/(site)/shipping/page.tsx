import Link from "next/link";
import { Check, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { SHIPPING } from "@/data/props";

export const metadata = pageMeta({ title: "Ordering & Shipping Information", description: "How to order Aluma-Lite docks, ice houses, prop repair and tube lights, and what Soderbloom’s publishes about shipping.", path: "/shipping" });

export default function ShippingPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Ordering & shipping" }]} eyebrow="Ordering" title="How to order." lead="Only what Soderbloom’s publishes is listed here. Anything else: please ask." />
      <Section>
        <div className="grid max-w-5xl gap-10 md:grid-cols-2">
          <div>
            <SectionHead title="Docks" />
            <p className="text-muted">Call or stop by to order your dock: {COMPANY.phone}, {COMPANY.address.line1}, {COMPANY.address.city}, {COMPANY.address.state} {COMPANY.address.zip}. You can also find an Aluma-Lite dealer near you. Shipping, freight and installation for docks aren’t published; ask Soderbloom’s.</p>
            <Link href="/dealers" className="btn btn-secondary mt-4">Find a dealer</Link>
          </div>
          <div>
            <SectionHead title="Ice houses" />
            <p className="text-muted">Soderbloom’s asks you to call your nearest dealer to order your house.</p>
          </div>
          <div>
            <SectionHead title="Prop repair" />
            <p className="mb-3 text-muted">Soderbloom’s can send you a UPS label. Return shipping is added to the repair price:</p>
            <ul className="space-y-2.5">{SHIPPING.map((s) => <Check key={s.text}>{s.text}</Check>)}</ul>
          </div>
          <div>
            <SectionHead title="Tube lights" />
            <p className="text-muted">Shipping is available on request (fees apply). Fast shipping in the lower 48 states is listed at $20. For orders and quotes, call {COMPANY.phone} or email {COMPANY.email}.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
