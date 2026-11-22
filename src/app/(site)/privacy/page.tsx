import { PageHeader, Section, pageMeta } from "@/components/site/ui";

export const metadata = pageMeta({ title: "Privacy Policy (Draft for Review)", description: "Draft privacy notice for the Aluma-Lite concept demo.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Privacy" }]} eyebrow="Draft" title="Privacy notice" lead="DRAFT for legal review. This concept demo isn’t an official Soderbloom’s site, and Soderbloom’s hasn’t approved this text." />
      <Section>
        <div className="prose-sb max-w-3xl">
          <h2 className="h3">What this demo stores</h2>
          <ul>
            <li>Your current dock design, saved designs and demo quote references are stored in your browser’s local storage only. Clear site data to remove them.</li>
            <li>Theme preference is stored in local storage.</li>
          </ul>
          <h2 className="h3 mt-8">Forms</h2>
          <p>When you submit the contact or quote form, your details go to this site’s server to be validated. Unless the operator has configured a delivery endpoint, they are not stored or forwarded, and the site tells you so. If an endpoint is configured, the confirmation says your request was delivered.</p>
          <h2 className="h3 mt-8">Analytics and cookies</h2>
          <p>This demo sets no tracking cookies and includes no analytics by default. An analytics integration point is documented in the README.</p>
          <h2 className="h3 mt-8">Before launch</h2>
          <p>A production deployment needs a reviewed policy covering the operator’s data handling, retention and contact details.</p>
        </div>
      </Section>
    </>
  );
}
