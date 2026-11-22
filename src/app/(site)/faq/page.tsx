import { Cta, FaqList, JsonLd, PageHeader, Section, SectionHead, faqJsonLd, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { FAQS } from "@/data/faq";
import Link from "next/link";

export const metadata = pageMeta({
  title: "FAQ | Aluminum Docks, Ice Houses, Prop Repair",
  description: "Answers about Aluma-Lite docks, decking, installation, ordering, skid ice houses and prop repair, based on Soderbloom’s published information.",
  path: "/faq",
});

export default function FaqPage() {
  const groups = ["Docks", "Ordering", "Ice houses", "Prop repair"] as const;
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <PageHeader crumbs={[{ label: "FAQ" }]} eyebrow="FAQ" title="Questions, answered from what Soderbloom’s publishes." />
      <Section>
        <div className="space-y-16">
          {groups.map((g) => (
            <div key={g} className="grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-12">
              <h2 className="font-display text-3xl font-semibold tracking-tight lg:sticky lg:top-28 lg:self-start">{g}</h2>
              <div className="max-w-3xl"><FaqList items={FAQS.filter((f) => f.group === g)} /></div>
            </div>
          ))}
        </div>
      </Section>
      <Cta title="Something we didn’t cover?" body={`Call ${COMPANY.phone}.`}><Link href="/contact" className="btn btn-primary">Contact</Link></Cta>
    </>
  );
}
