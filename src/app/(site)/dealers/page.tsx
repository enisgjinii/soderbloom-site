import Link from "next/link";
import { DealerFinder } from "@/components/site/DealerFinder";
import { Cta, PageHeader, Section, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { DEALERS } from "@/data/dealers";

export const metadata = pageMeta({
  title: "Aluma-Lite Dealers | Docks & Ice Houses in MN, WI, ND, IA, NY, MT",
  description: "Find an Aluma-Lite dock or skid ice house dealer near you. Search by name or state, call, or get directions.",
  path: "/dealers",
});

export default function DealersPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Dealers" }]} eyebrow="Dealers" title="Find Aluma-Lite near you." lead="Dealer names, addresses and phone numbers are from Soderbloom’s published dealer list. Call ahead to confirm hours and stock.">
        <a href={COMPANY.phoneHref} className="btn btn-secondary">Or call the factory: {COMPANY.phone}</a>
      </PageHeader>
      <Section>
        <DealerFinder dealers={DEALERS} />
        <p className="mt-8 text-xs text-muted">Directions links open a maps search for each published address; dealers aren’t plotted on an embedded map because their coordinates haven’t been verified.</p>
      </Section>
      <Cta title="Don’t see a dealer close by?" body="Soderbloom’s sells direct from Wright, Minnesota.">
        <Link href="/contact?topic=dealer" className="btn btn-primary">Contact Soderbloom’s</Link>
      </Cta>
    </>
  );
}
