import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { Check, Cta, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { galleryItem } from "@/lib/products";

export const metadata = pageMeta({
  title: "About Soderbloom’s Manufacturing | Aluma-Lite, Wright MN",
  description: "Soderbloom’s Manufacturing builds Aluma-Lite roll-in aluminum docks and skid ice houses, repairs propellers and fabricates custom tube lights in Wright, Minnesota.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "About" }]} eyebrow="About" title="A Minnesota manufacturer, from the hometown shop." lead="Soderbloom’s Manufacturing is the manufacturer of Aluma-Lite roll-in docks and Aluma-Lite skid ice houses, in Cromwell-Wright, Minnesota." />
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
            <Photo file={galleryItem("g18").file} alt={galleryItem("g18").alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHead title="What the shop does" />
            <ul className="space-y-2.5">
              <Check><strong>Docks.</strong> Fully welded 1″ × 1.5″ aluminum roll-in docks with Sunwalk decking, made for more than 20 years according to Soderbloom’s.</Check>
              <Check><strong>Ice houses.</strong> Insulated aluminum skid ice houses in a range of sizes, customizable and sold through dealers.</Check>
              <Check><strong>Prop repair.</strong> Over 40 years repairing aluminum, stainless, brass and bronze propellers, plus skeg repair.</Check>
              <Check><strong>Custom fabrication.</strong> CNC plasma-cut aluminum, including solar tube lights new for 2025.</Check>
            </ul>
          </div>
        </div>
      </Section>
      <Section tone="alt">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="h3">Visit or call</h2>
            <address className="mt-3 not-italic leading-relaxed">
              {COMPANY.legalName}<br />{COMPANY.address.line1}<br />{COMPANY.address.city}, {COMPANY.address.state} {COMPANY.address.zip}<br />
              <a className="font-semibold text-accent-text underline" href={COMPANY.phoneHref}>{COMPANY.phone}</a><br />
              <a className="text-accent-text underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </address>
            <a href={COMPANY.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-secondary mt-5">Get directions</a>
          </div>
          <div>
            <h2 className="h3">About this demo</h2>
            <p className="mt-3 text-muted">This site is an independent concept demonstration of how Soderbloom’s website and product builder could look. It hasn’t been reviewed or approved by the company, and it contains no testimonials, awards, team bios or milestones beyond what Soderbloom’s itself publishes.</p>
          </div>
        </div>
      </Section>
      <Cta title="Talk to the people who build them."><Link href="/contact" className="btn btn-primary">Contact</Link></Cta>
    </>
  );
}
