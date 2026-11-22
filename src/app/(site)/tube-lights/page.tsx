import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { Check, Cta, PageHeader, Section, SectionHead, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";

export const metadata = pageMeta({
  title: "Custom Solar Tube Lights | CNC-Cut Aluminum, Fits 2″ Dock Poles",
  description: "Solar-powered custom aluminum tube lights from Soderbloom’s: CNC plasma-cut lettering, RGBIC LEDs and remote control. Starting at $225. Mounts on 2″ × 2″ dock poles.",
  path: "/tube-lights",
});

export default function TubeLightsPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Tube lights" }]} eyebrow="New for 2025" title="Solar-powered custom aluminum tube lights." lead="Make your property stand out day and night. Precision fabricated from heavy-duty aluminum and customized with your name or design, built in-house by Soderbloom’s.">
        <Link href="/contact?topic=tube-lights" className="btn btn-primary">Request a quote</Link>
        <a href={COMPANY.phoneHref} className="btn btn-secondary">Call {COMPANY.phone}</a>
      </PageHeader>
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface-2 lg:max-h-[640px]">
            <Photo file="IMG_6342.jpeg" alt="Two custom tube lights with illuminated vertical lettering" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" priority />
          </div>
          <div>
            <SectionHead eyebrow="Starting prices" title="Standard: up to 12 letters." />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="card p-5"><p className="text-sm text-muted">Natural bare finish</p><p className="font-display text-4xl font-semibold">$225</p></div>
              <div className="card p-5"><p className="text-sm text-muted">Coated black</p><p className="font-display text-4xl font-semibold">$250</p></div>
            </div>
            <p className="mt-3 text-sm text-muted">Because each unit is custom cut, pricing varies with length, design complexity and finish options. Shipping is available on request; fast shipping in the lower 48 states is listed at $20.</p>

            <h3 className="h3 mt-8">Built for Minnesota conditions</h3>
            <ul className="mt-3 space-y-2.5">
              {["Heavy-duty 6″ × 6″ × .125 aluminum tubing", "CNC plasma-cut custom lettering", "Clean welds and professional fabrication", "Weather- and corrosion-resistant", "Compatible with 2″ × 2″ dock poles", "Made for permanent outdoor installation"].map((x) => <Check key={x}>{x}</Check>)}
            </ul>
          </div>
        </div>
      </Section>
      <Section tone="alt">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <h3 className="h3">Solar + LED</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">{["Solar panel charging system", "USB cord for optional 110V charging", "RGBIC LED lighting", "Remote control operation", "Multiple color options", "Flashing, fading and steady modes", "Manual button backup on the solar panel", "Remote location placement stand"].map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3 className="h3">Fully customizable</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">{["Family names", "Lake property names", "Cabin names", "Ice house names", "Business names", "Simple logos or basic designs"].map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="mt-3 text-sm text-muted">All customization is done in-house on a CNC plasma table.</p>
          </div>
          <div>
            <h3 className="h3">Great for</h3>
            <p className="mt-3 text-sm text-muted">Docks, RV and camp sites, driveways, yards, decks, gardens, race track pit areas, marinas and slips, ice house identification and more. They mount directly on 2″ × 2″ Aluma-Lite dock poles as illuminated dock markers.</p>
          </div>
        </div>
      </Section>
      <Cta title="Stake your claim." body="Tell Soderbloom’s the name or design you want, and the finish.">
        <Link href="/contact?topic=tube-lights" className="btn btn-primary">Request a quote</Link>
        <Link href="/dock-configurator" className="btn btn-secondary">Plan your dock</Link>
      </Cta>
    </>
  );
}
