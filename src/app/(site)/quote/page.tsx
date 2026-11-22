import Link from "next/link";
import { EstimateTable } from "@/components/configurator/EstimateTable";
import { PlanView } from "@/components/configurator/PlanView";
import { ContactForm } from "@/components/site/ContactForm";
import { QuoteActions } from "@/components/site/QuoteActions";
import { PageHeader, Section, pageMeta } from "@/components/site/ui";
import { SERIES } from "@/data/catalog";
import { describeLayout, resolveLayout } from "@/lib/dock/layout";
import { priceConfig } from "@/lib/dock/pricing";
import { configReference, decodeConfig } from "@/lib/dock/serialize";

export const metadata = pageMeta({
  title: "Request a Dock Quote | Review Your Configuration",
  description: "Review your Aluma-Lite dock configuration and itemized estimate, download a PDF preview, and submit a quote request.",
  path: "/quote",
});

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const decoded = c ? decodeConfig(c) : null;

  if (!decoded || !decoded.ok) {
    return (
      <>
        <PageHeader crumbs={[{ label: "Request a quote" }]} eyebrow="Quote" title="Request a quote." lead={decoded && !decoded.ok ? decoded.error : "The quickest way to a useful quote is to design your dock first, so Soderbloom’s sees exactly what you want."} >
          <Link href="/dock-configurator" className="btn btn-primary">Design your dock</Link>
        </PageHeader>
        <Section>
          <div className="mx-auto max-w-2xl card p-6 sm:p-8">
            <h2 className="h3 mb-1">Or send general details</h2>
            <p className="mb-5 text-sm text-muted">For ice houses, prop repair or tube lights, use the topic menu.</p>
            <ContactForm variant="contact" defaultTopic="dock" />
          </div>
        </Section>
      </>
    );
  }

  const config = decoded.config;
  const quote = priceConfig(config);
  const layout = resolveLayout(config);
  const dims = describeLayout(layout);
  const color = SERIES[config.series].deckColors.find((x) => x.id === config.color)?.label;
  return (
    <>
      <PageHeader crumbs={[{ label: "Dock builder", href: "/dock-configurator" }, { label: "Review & request quote" }]} eyebrow="Review your configuration" title="Your dock, itemized." lead={`Reference ${configReference(config)} · ${SERIES[config.series].name}, ${color} · ${config.length} ft kit · about ${Math.round(dims.totalLengthFt)} × ${Math.round(dims.widthFt)} ft overall.`} />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="card overflow-hidden bg-[#cfe4ec] p-2">
              <PlanView config={config} layout={layout} className="h-56 w-full sm:h-72" />
            </div>
            <p className="mt-2 text-xs text-muted">Plan view, shore on the left. Illustrative; not an engineering drawing.</p>
            <div className="card mt-6 overflow-x-auto p-2 sm:p-4" data-testid="quote-summary">
              <EstimateTable quote={quote} />
            </div>
            <div className="mt-5"><QuoteActions code={c!} /></div>
            <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>The subtotal covers products only: no shipping, installation, taxes or discounts.</li>
              <li>Final prices and attachment compatibility are confirmed by Soderbloom’s.</li>
              <li>Totals are recalculated on the server from the layout when you submit.</li>
            </ul>
          </div>
          <div className="card h-fit p-6 sm:p-8">
            <h2 className="h3 mb-1">Request this quote</h2>
            <p className="mb-5 text-sm text-muted">Your layout and itemized estimate are attached automatically.</p>
            <ContactForm variant="quote" defaultTopic="dock" code={c} />
          </div>
        </div>
      </Section>
    </>
  );
}
