"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export interface AccessoryCard {
  slug: string;
  name: string;
  blurb: string;
  category: string;
  categoryLabel: string;
  priceLabel: string;
  unitLabel: string;
}

export function AccessoriesBrowser({ items, categories }: { items: AccessoryCard[]; categories: { id: string; label: string }[] }) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const shown = useMemo(
    () => items.filter((i) => (cat === "all" || i.category === cat) && (!q.trim() || `${i.name} ${i.blurb}`.toLowerCase().includes(q.trim().toLowerCase()))),
    [items, cat, q],
  );
  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {[{ id: "all", label: "All" }, ...categories].map((c) => (
            <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`btn btn-sm ${cat === c.id ? "btn-primary" : "btn-secondary"}`} data-testid={`filter-${c.id}`}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <label htmlFor="acc-search" className="sr-only">Search accessories</label>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input id="acc-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accessories" className="input !pl-9" />
        </div>
      </div>
      <p className="mt-4 text-sm text-muted" role="status" aria-live="polite" data-testid="acc-count">
        Showing {shown.length} of {items.length}
      </p>
      {shown.length === 0 ? (
        <p className="mt-4 border-y border-line py-10 text-center text-muted">Nothing matches. Try another category or clear the search.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {shown.map((i) => (
            <li key={i.slug}>
              <Link href={`/accessories/${i.slug}`} className="group grid items-baseline gap-x-6 gap-y-1 py-4 transition hover:bg-surface-2/70 sm:grid-cols-[14rem_1fr_auto] sm:px-2" data-testid="acc-card">
                <span>
                  <span className="block font-display text-xl font-semibold leading-tight group-hover:text-accent-text">{i.name}</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">{i.categoryLabel}</span>
                </span>
                <span className="text-sm text-muted">{i.blurb}</span>
                <span className="font-semibold tabular-nums sm:text-right">
                  {i.priceLabel} <span className="text-xs font-normal text-muted">{i.unitLabel}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
