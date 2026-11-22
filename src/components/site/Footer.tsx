import Link from "next/link";
import { COMPANY, DEMO_NOTICE } from "@/data/company";
import { Logo } from "./Header";

const cols = [
  {
    title: "Products",
    links: [
      { href: "/docks", label: "Aluminum docks" },
      { href: "/dock-configurator", label: "3D dock builder" },
      { href: "/accessories", label: "Accessories" },
      { href: "/ice-houses", label: "Skid ice houses" },
      { href: "/tube-lights", label: "Solar tube lights" },
      { href: "/prop-repair", label: "Prop repair" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/dealers", label: "Find a dealer" },
      { href: "/gallery", label: "Gallery" },
      { href: "/contact", label: "Contact" },
      { href: "/quote", label: "Request a quote" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/shipping", label: "Ordering & shipping" },
      { href: "/privacy", label: "Privacy (draft)" },
      { href: "/terms", label: "Terms (draft)" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface-2">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Aluma-Lite roll-in aluminum docks and skid ice houses, manufactured by {COMPANY.legalName} in {COMPANY.address.city}, Minnesota.
          </p>
          <address className="mt-4 text-sm not-italic leading-relaxed">
            {COMPANY.address.line1}
            <br />
            {COMPANY.address.city}, {COMPANY.address.state} {COMPANY.address.zip}
            <br />
            <a className="font-semibold text-accent-text hover:underline" href={COMPANY.phoneHref}>{COMPANY.phone}</a>
            <br />
            <a className="text-accent-text hover:underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </address>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="eyebrow !text-ink">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-accent-text hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-x space-y-2 py-6 text-xs text-muted">
          <p>
            <strong className="text-ink">Concept demonstration.</strong> {DEMO_NOTICE}
          </p>
          <p>
            Product information and prices are transcribed from{" "}
            <a className="underline" href={COMPANY.officialSite} target="_blank" rel="noreferrer">
              soderbloom.com
            </a>{" "}
            (2026 price lists, subject to change without notice). Photography belongs to Soderbloom&rsquo;s and is loaded from their site for this demo pending approval. The wordmark is an original placeholder, not the company&rsquo;s logo.
          </p>
        </div>
      </div>
    </footer>
  );
}
