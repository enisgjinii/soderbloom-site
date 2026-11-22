import { ContactForm } from "@/components/site/ContactForm";
import { PageHeader, Section, pageMeta } from "@/components/site/ui";
import { COMPANY } from "@/data/company";
import { TOPICS, type TopicId } from "@/lib/forms";

export const metadata = pageMeta({
  title: "Contact Soderbloom’s Manufacturing | Wright, MN",
  description: "Call, email or send a message to Soderbloom’s Manufacturing about Aluma-Lite docks, skid ice houses, prop repair or tube lights.",
  path: "/contact",
});

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const topic = TOPICS.find((t) => t.id === sp.topic)?.id ?? ("other" as TopicId);
  const model = sp.model && /^\d{1,2}x\d{1,2}$/.test(sp.model) ? sp.model.replace("x", "×") : null;
  return (
    <>
      <PageHeader crumbs={[{ label: "Contact" }]} eyebrow="Contact" title="Let’s talk docks." lead="The fastest way to reach Soderbloom’s is by phone. Use the form to send details first." />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-6">
            <div>
              <h2 className="h3">Soderbloom’s Manufacturing</h2>
              <address className="mt-3 not-italic leading-relaxed">
                {COMPANY.address.line1}<br />{COMPANY.address.city}, {COMPANY.address.state} {COMPANY.address.zip}
              </address>
              <a href={COMPANY.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-accent-text underline">Directions</a>
            </div>
            <p><a className="text-xl font-semibold text-accent-text hover:underline" href={COMPANY.phoneHref}>{COMPANY.phone}</a><br /><a className="text-accent-text hover:underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
            <p className="rounded-lg border border-line bg-surface p-4 text-sm text-muted">Demo notice: this concept site doesn’t forward form submissions to Soderbloom’s. To reach the company for real, call or email above.</p>
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="h3 mb-5">Send a message</h2>
            <ContactForm variant="contact" defaultTopic={topic} defaultMessage={model ? `I'm interested in the ${model} ft skid ice house.` : ""} />
          </div>
        </div>
      </Section>
    </>
  );
}
