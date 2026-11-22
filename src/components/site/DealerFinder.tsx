"use client";

import { useMemo, useState } from "react";
import { Navigation, Phone, Search } from "lucide-react";
import { STATE_NAMES, addressLines, mapsUrl, telHref, type Dealer, type DealerLine } from "@/data/dealers";

export function DealerFinder({ dealers }: { dealers: Dealer[] }) {
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [line, setLine] = useState<"all" | DealerLine>("all");
  const states = useMemo(() => [...new Set(dealers.map((d) => d.state))].sort(), [dealers]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return dealers
      .filter((d) => (state === "all" || d.state === state) && (line === "all" || d.lines.includes(line)) && (!t || `${d.name} ${d.city} ${d.state}`.toLowerCase().includes(t)))
      .sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
  }, [dealers, q, state, line]);

  const groups = useMemo(() => {
    const m = new Map<string, Dealer[]>();
    for (const d of shown) m.set(d.state, [...(m.get(d.state) ?? []), d]);
    return [...m.entries()];
  }, [shown]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <label htmlFor="dealer-q" className="sr-only">Search dealers by name or city</label>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input id="dealer-q" type="search" className="input !pl-9" placeholder="Search by dealer name or city" value={q} onChange={(e) => setQ(e.target.value)} data-testid="dealer-search" />
        </div>
        <div>
          <label htmlFor="dealer-state" className="sr-only">Filter by state</label>
          <select id="dealer-state" className="input" value={state} onChange={(e) => setState(e.target.value)} data-testid="dealer-state">
            <option value="all">All states</option>
            {states.map((s) => <option key={s} value={s}>{STATE_NAMES[s] ?? s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="dealer-line" className="sr-only">Filter by product</label>
          <select id="dealer-line" className="input" value={line} onChange={(e) => setLine(e.target.value as "all" | DealerLine)}>
            <option value="all">Docks &amp; ice houses</option>
            <option value="docks">Dock dealers</option>
            <option value="ice-houses">Ice house dealers</option>
          </select>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted" role="status" aria-live="polite" data-testid="dealer-count">
        {shown.length} dealer{shown.length === 1 ? "" : "s"}
      </p>
      {shown.length === 0 ? (
        <div className="mt-6 border-y border-line py-10 text-center">
          <p className="font-semibold">No dealers match.</p>
          <p className="mt-1 text-sm text-muted">Try a different name or state, or call Soderbloom’s at (218) 644-3392.</p>
          <button className="btn btn-secondary mt-4" onClick={() => { setQ(""); setState("all"); setLine("all"); }}>Clear filters</button>
        </div>
      ) : (
        <div className="mt-6 space-y-10">
          {groups.map(([st, list]) => (
            <section key={st} aria-labelledby={`st-${st}`}>
              <h2 id={`st-${st}`} className="flex items-baseline gap-3 border-b-2 border-ink pb-2 font-display text-2xl font-semibold tracking-tight">
                {STATE_NAMES[st] ?? st} <span className="text-sm font-normal normal-case tracking-normal text-muted">{list.length}</span>
              </h2>
              <ul className="divide-y divide-line">
                {list.map((d) => (
                  <li key={d.id} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[1.4fr_1.2fr_auto] md:items-center" data-testid="dealer-card">
                    <div>
                      <h3 className="font-semibold">{d.name}</h3>
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-muted">{d.lines.map((l) => (l === "docks" ? "Docks" : "Ice houses")).join(" · ")}</p>
                    </div>
                    <address className="text-sm not-italic text-muted">
                      {addressLines(d).map((l) => <span key={l} className="block">{l}</span>)}
                    </address>
                    <div className="flex flex-wrap gap-2">
                      <a href={telHref(d.phone)} className="btn btn-ghost btn-sm text-accent-text"><Phone size={15} /> {d.phone}</a>
                      <a href={mapsUrl(d)} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm"><Navigation size={15} /> Directions</a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
