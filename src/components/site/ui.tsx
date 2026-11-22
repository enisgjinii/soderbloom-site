import Link from "next/link";
import { Photo } from "./Photo";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { COMPANY } from "@/data/company";
import type { Faq } from "@/data/faq";

export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {it.href && i < all.length - 1 ? (
                <Link href={it.href} className="hover:text-accent-text hover:underline">
                  {it.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink">
                  {it.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, ...(it.href ? { item: `${SITE_URL}${it.href}` } : {}) })),
        }}
      />
    </>
  );
}

export function PageHeader({ title, lead, crumbs, children, image }: { eyebrow?: string; title: string; lead?: ReactNode; crumbs?: { label: string; href?: string }[]; children?: ReactNode; image?: { file: string; alt: string } }) {
  if (image) {
    return (
      <section className="relative isolate overflow-hidden bg-slate text-white">
        <div className="absolute inset-0 -z-10">
          <Photo file={image.file} alt={image.alt} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/10" />
        </div>
        <div className="container-x flex min-h-[22rem] flex-col justify-end pb-10 pt-8 sm:min-h-[26rem] sm:pb-14">
          {crumbs && <div className="mb-auto text-white [&_a]:text-white/80 [&_li]:text-white/80 [&_nav]:text-white/80 [&_span[aria-current]]:text-white"><Breadcrumbs items={crumbs} /></div>}
          <h1 className="h1-page mt-10 max-w-3xl">{title}</h1>
          {lead && <p className="mt-4 max-w-2xl text-lg text-white/85">{lead}</p>}
          {children && <div className="mt-6 flex flex-wrap gap-3 [&_.btn-secondary]:border-white/60 [&_.btn-secondary]:text-white [&_.btn-secondary:hover]:bg-white [&_.btn-secondary:hover]:text-black">{children}</div>}
        </div>
      </section>
    );
  }
  return (
    <section className="border-b border-line">
      <div className="container-x pb-10 pt-8 sm:pb-12">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="h1-page mt-8 max-w-4xl">{title}</h1>
        {lead && <p className="lead mt-4">{lead}</p>}
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ children, className = "", id, tone }: { children: ReactNode; className?: string; id?: string; tone?: "alt" }) {
  return (
    <section id={id} className={`py-14 sm:py-20 ${tone === "alt" ? "bg-surface-2/60" : ""} ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: ReactNode }) {
  return (
    <div className="mb-8 max-w-3xl sm:mb-10">
      <h2 className="h2">{title}</h2>
      {lead && <p className="lead mt-4">{lead}</p>}
    </div>
  );
}

export function Cta({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <section className="mt-16 bg-black px-4 py-20 text-center text-white sm:py-28">
      <h2 className="h2 mx-auto max-w-3xl" data-reveal>{title}</h2>
      {body && <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">{body}</p>}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 [&_.btn-secondary]:border-white/40 [&_.btn-secondary]:text-white [&_.btn-secondary:hover]:bg-white [&_.btn-secondary:hover]:text-black">{children}</div>
    </section>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-surface">
      {items.map((f) => (
        <details key={f.q} className="group px-5 py-1 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold">
            {f.q}
            <span aria-hidden className="text-xl text-accent-text transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="pb-4 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqJsonLd(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function orgJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY.legalName,
    brand: COMPANY.brand,
    telephone: COMPANY.phone,
    email: COMPANY.email,
    address: { "@type": "PostalAddress", streetAddress: COMPANY.address.line1, addressLocality: COMPANY.address.city, addressRegion: COMPANY.address.state, postalCode: COMPANY.address.zip, addressCountry: "US" },
    sameAs: Object.values(COMPANY.social),
  };
}

export function Check({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" className="mt-0.5 shrink-0 text-accent-text">
        <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{children}</span>
    </li>
  );
}

export function DemoPriceNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-3 text-xs text-muted">
      {children ?? "Prices from Soderbloom’s published 2026 price list, subject to change without notice. Confirm with Soderbloom’s before ordering."}
    </p>
  );
}
