import Link from "next/link";
import { AccessoriesBrowser } from "@/components/site/AccessoriesBrowser";
import { Cta, DemoPriceNote, PageHeader, Section, pageMeta } from "@/components/site/ui";
import { ACCESSORIES, ACCESSORY_CATEGORIES } from "@/data/catalog";
import { formatUSD } from "@/lib/dock/pricing";
import { CATALOG } from "@/lib/products";

export const metadata = pageMeta({
  title: "Aluminum Dock Accessories: Benches, Ladders, Wheels & More",
  description: "Aluma-Lite dock accessories and add-on sections with 2026 prices: L sections, sundecks, wedges, ramps, benches, ladders, steps, wheels, poles, cleats, brackets and clips.",
  path: "/accessories",
});

const categories = [{ id: "sections", label: "Add-on sections" }, ...ACCESSORY_CATEGORIES];

export default function AccessoriesPage() {
  const items = CATALOG.map((c) => {
    const category = c.kind === "section" ? "sections" : ACCESSORIES[c.sku as keyof typeof ACCESSORIES].category;
    return {
      slug: c.slug,
      name: c.name,
      blurb: c.blurb,
      category,
      categoryLabel: categories.find((x) => x.id === category)!.label,
      priceLabel: formatUSD(c.price),
      unitLabel: c.unitLabel,
    };
  });
  return (
    <>
      <PageHeader crumbs={[{ label: "Accessories" }]} eyebrow="Accessories & add-ons" title="Everything that goes on, and onto, your dock." lead="Accessories mount without drilling, so you can move them anywhere on your dock whenever you like.">
        <Link href="/dock-configurator" className="btn btn-primary">Place them in the 3D builder</Link>
      </PageHeader>
      <Section>
        <AccessoriesBrowser items={items} categories={categories} />
        <DemoPriceNote>Sections shown at Sunwalk Wood Series prices. Accessory prices are the same on all of Soderbloom’s 2026 price lists.</DemoPriceNote>
      </Section>
      <Cta title="See it on your dock." body="Add accessories to a 3D layout and watch the estimate update.">
        <Link href="/dock-configurator" className="btn btn-primary">Open the builder</Link>
      </Cta>
    </>
  );
}
