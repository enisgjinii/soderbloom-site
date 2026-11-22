import { GalleryGrid } from "@/components/site/GalleryGrid";
import { PageHeader, Section, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { GALLERY } from "@/data/gallery";

export const metadata = pageMeta({
  title: "Photo Gallery | Aluma-Lite Docks and Ice Houses",
  description: "Photos of Aluma-Lite aluminum docks on Minnesota lakes, dock hardware and decking, skid ice houses on the ice, interiors and the shop.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Gallery" }]} eyebrow="Gallery" title="Docks, ice houses and the shop." lead="Photos from Soderbloom’s own gallery." />
      <Section>
        <GalleryGrid items={GALLERY} />
        <p className="mt-8 text-xs text-muted">
          Photography belongs to Soderbloom’s and is loaded from{" "}
          <a className="underline" href={COMPANY.official.gallery} target="_blank" rel="noreferrer">soderbloom.com</a>{" "}
          for this concept demo pending approval.
        </p>
      </Section>
    </>
  );
}
