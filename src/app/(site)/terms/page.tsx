import { PageHeader, Section, pageMeta } from "@/components/site/ui";

export const metadata = pageMeta({ title: "Terms of Use (Draft for Review)", description: "Draft terms for the Aluma-Lite concept demo, including pricing disclaimers.", path: "/terms" });

export default function TermsPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Terms" }]} eyebrow="Draft" title="Terms of use" lead="DRAFT for review. Only the pricing statement below comes from Soderbloom’s published material." />
      <Section>
        <div className="prose-sb max-w-3xl">
          <h2 className="h3">Pricing</h2>
          <p>Prices shown come from Soderbloom’s published 2026 price lists, which state that prices are subject to change without notice. Estimates in the dock builder are product subtotals only. They exclude shipping, freight, installation, taxes and discounts, and are not offers or binding quotes.</p>
          <h2 className="h3 mt-8">Concept demonstration</h2>
          <p>This site is an independent concept demonstration. It isn’t operated, endorsed or approved by Soderbloom’s Manufacturing, and can’t be used to place orders. 3D models are illustrative and are not engineering drawings; attachment rules are demo constraints.</p>
          <h2 className="h3 mt-8">Warranty, returns, certifications</h2>
          <p>Soderbloom’s hasn’t published warranty, return or certification terms that this demo could reproduce. Ask the company.</p>
        </div>
      </Section>
    </>
  );
}
