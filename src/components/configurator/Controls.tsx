"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import {
  ACCESSORIES,
  ACCESSORY_CATEGORIES,
  ADD_ON_SKUS,
  ADD_ON_SPECS,
  HARDWARE_SKUS,
  MAX_HARDWARE_QTY,
  PLACED_ACCESSORY_SKUS,
  SERIES,
  SERIES_IDS,
  type HardwareSku,
} from "@/data/catalog";
import { formatUSD } from "@/lib/dock/pricing";
import { PRESETS } from "@/lib/dock/presets";
import { decodeConfig } from "@/lib/dock/serialize";
import { KEYS, readJSON, writeJSON, type SavedDesign } from "@/lib/storage";
import { useConfigurator } from "@/store/configurator";
import { addAccessoryFlow, addSectionFlow } from "./ui-actions";

export function PanelSection({ title, children, open = true, id }: { title: string; children: ReactNode; open?: boolean; id?: string }) {
  return (
    <details open={open} id={id} className="group border-b border-line py-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between py-1.5 font-display text-[1.05rem] font-semibold tracking-tight">
        {title}
        <span aria-hidden className="text-muted transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}

function SystemPicker() {
  const config = useConfigurator((s) => s.config);
  const dispatch = useConfigurator((s) => s.dispatch);
  return (
    <div role="radiogroup" aria-label="Decking system" className="grid gap-2">
      {SERIES_IDS.map((id) => {
        const s = SERIES[id];
        const on = config.series === id;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={on}
            onClick={() => !on && dispatch({ type: "setSeries", series: id })}
            className={`rounded-lg border p-3 text-left transition ${on ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold">{s.name}</span>
              {s.badge && <span className="rounded-full bg-accent px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide text-accent-ink">{s.badge}</span>}
            </span>
            <span className="mt-0.5 block text-xs text-muted">{s.tagline}</span>
          </button>
        );
      })}
    </div>
  );
}

function ColorPicker() {
  const config = useConfigurator((s) => s.config);
  const dispatch = useConfigurator((s) => s.dispatch);
  const colors = SERIES[config.series].deckColors;
  return (
    <div role="radiogroup" aria-label="Decking colour" className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c.id}
          role="radio"
          aria-checked={config.color === c.id}
          onClick={() => dispatch({ type: "setColor", color: c.id })}
          className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${config.color === c.id ? "border-accent bg-accent-soft font-semibold" : "border-line bg-surface hover:border-accent"}`}
        >
          <span className="h-5 w-5 rounded-full border border-black/20" style={{ background: c.hex }} />
          {c.label}
        </button>
      ))}
      {colors.every((c) => !c.verified) && <p className="w-full text-xs text-muted">Only the pictured decking colour is shown for this system. Other options: ask Soderbloom&rsquo;s.</p>}
    </div>
  );
}

function LengthPicker() {
  const config = useConfigurator((s) => s.config);
  const dispatch = useConfigurator((s) => s.dispatch);
  const s = SERIES[config.series];
  const isCustom = !s.lengths.includes(config.length);
  return (
    <div>
      <div role="radiogroup" aria-label="Straight kit length" className="grid grid-cols-4 gap-2">
        {s.lengths.map((l) => {
          const on = config.length === l;
          return (
            <button
              key={l}
              role="radio"
              aria-checked={on}
              onClick={() => dispatch({ type: "setLength", length: l })}
              className={`rounded-lg border px-1 py-2 text-center transition ${on ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"}`}
            >
              <span className="block font-display text-lg font-semibold leading-none">{l}′</span>
              <span className="mt-1 block text-[0.7rem] text-muted">{formatUSD(s.kitPrices[l]!)}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3">
        <label htmlFor="custom-len" className="label">
          Longer than {s.lengths[s.lengths.length - 1]} ft — custom
        </label>
        <select
          id="custom-len"
          className="input"
          value={isCustom ? String(config.length) : ""}
          onChange={(e) => e.target.value && dispatch({ type: "setLength", length: Number(e.target.value) })}
        >
          <option value="">Choose a custom length…</option>
          {s.customLengths.map((l) => (
            <option key={l} value={l}>
              {l} ft — pricing on request
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function AddSections() {
  const config = useConfigurator((s) => s.config);
  const s = SERIES[config.series];
  const counts = (sku: string) => config.sections.filter((x) => x.sku === sku).length;
  return (
    <div className="grid grid-cols-2 gap-2">
      {ADD_ON_SKUS.map((sku) => {
        const spec = ADD_ON_SPECS[sku];
        const price = s.addOns[sku];
        const n = counts(sku);
        return (
          <button
            key={sku}
            onClick={() => addSectionFlow(sku)}
            disabled={price === undefined}
            title={price === undefined ? `Not listed with ${s.name} pricing in Soderbloom's 2026 materials` : spec.blurb}
            data-testid={`add-${sku}`}
            className="relative rounded-lg border border-line bg-surface p-3 text-left transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="block text-sm font-semibold leading-tight">{spec.name}</span>
            <span className="mt-1 block text-xs text-muted">{price === undefined ? "Not listed for this system" : formatUSD(price)}</span>
            {n > 0 && <span className="absolute right-2 top-2 rounded-full bg-accent px-1.5 text-[0.7rem] font-bold text-accent-ink">×{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

function PlacedAccessories() {
  const config = useConfigurator((s) => s.config);
  const n = (sku: string) => config.accessories.filter((x) => x.sku === sku).length;
  return (
    <div className="grid grid-cols-2 gap-2">
      {PLACED_ACCESSORY_SKUS.map((sku) => {
        const def = ACCESSORIES[sku];
        return (
          <button
            key={sku}
            onClick={() => addAccessoryFlow(sku)}
            data-testid={`add-${sku}`}
            className="relative rounded-lg border border-line bg-surface p-3 text-left transition hover:border-accent"
          >
            <span className="block text-sm font-semibold leading-tight">{def.name}</span>
            <span className="mt-1 block text-xs text-muted">{formatUSD(def.price)}</span>
            {n(sku) > 0 && <span className="absolute right-2 top-2 rounded-full bg-accent px-1.5 text-[0.7rem] font-bold text-accent-ink">×{n(sku)}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Stepper({ sku }: { sku: HardwareSku }) {
  const qty = useConfigurator((s) => s.config.hardware[sku] ?? 0);
  const dispatch = useConfigurator((s) => s.dispatch);
  const def = ACCESSORIES[sku];
  const max = MAX_HARDWARE_QTY[sku];
  const set = (q: number) => dispatch({ type: "setHardware", sku, qty: Math.max(0, Math.min(max, q)) });
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <div className="min-w-0">
        <div className="text-sm font-medium leading-tight">{def.name}</div>
        <div className="text-xs text-muted">
          {formatUSD(def.price, { cents: def.price % 100 !== 0 })}
          {def.unit === "ft" ? " per ft" : def.unit === "kit" ? " per kit" : " each"}
          {!def.unitVerified && " (unit to confirm)"}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label={`${def.name} quantity`}>
        <button className="btn btn-secondary btn-sm !min-h-9 !w-9 !p-0" aria-label={`Remove one ${def.name}`} disabled={qty === 0} onClick={() => set(qty - 1)}>
          <Minus size={16} />
        </button>
        <output className="w-8 text-center font-semibold tabular-nums" data-testid={`qty-${sku}`}>{qty}</output>
        <button className="btn btn-secondary btn-sm !min-h-9 !w-9 !p-0" aria-label={`Add one ${def.name}`} onClick={() => set(qty + 1)}>
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

function Hardware() {
  return (
    <div>
      <p className="mb-1 text-xs text-muted">Your kit already includes poles, wheels and hardware for a standard configuration. These are extras.</p>
      {ACCESSORY_CATEGORIES.filter((c) => c.id !== "seating-access").map((cat) => (
        <div key={cat.id} className="mt-2">
          <div className="text-[0.72rem] font-semibold uppercase tracking-wider text-muted">{cat.label}</div>
          {HARDWARE_SKUS.filter((sku) => ACCESSORIES[sku].category === cat.id).map((sku) => (
            <Stepper key={sku} sku={sku} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Presets() {
  const load = useConfigurator((s) => s.load);
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="grid gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          data-testid={`preset-${p.id}`}
          onClick={() => {
            load(p.build(), { keepHistory: true });
            setActive(p.id);
          }}
          className={`rounded-lg border p-3 text-left transition ${active === p.id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent"}`}
        >
          <span className="block text-sm font-semibold">{p.name}</span>
          <span className="block text-xs text-muted">{p.blurb}</span>
        </button>
      ))}
    </div>
  );
}

export function SavedDesigns() {
  const load = useConfigurator((s) => s.load);
  const notify = useConfigurator((s) => s.notify);
  const config = useConfigurator((s) => s.config);
  const [items, setItems] = useState<SavedDesign[]>([]);
  useEffect(() => {
    setItems(readJSON<SavedDesign[]>(KEYS.saved, []));
    const on = () => setItems(readJSON<SavedDesign[]>(KEYS.saved, []));
    window.addEventListener("aluma:saved-changed", on);
    return () => window.removeEventListener("aluma:saved-changed", on);
  }, [config]);
  if (!items.length) return <p className="text-sm text-muted">Nothing saved yet. Use “Save for later” below your estimate; designs are kept in this browser only.</p>;
  return (
    <ul className="grid gap-2">
      {items.map((d) => (
        <li key={d.ref} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface p-2.5">
          <button
            className="min-w-0 flex-1 text-left"
            onClick={() => {
              const r = decodeConfig(d.code);
              if (r.ok) load(r.config, { keepHistory: true });
              else notify("error", r.error);
            }}
          >
            <span className="block truncate text-sm font-semibold">{d.name}</span>
            <span className="block text-xs text-muted">
              {d.ref} · {new Date(d.savedAt).toLocaleDateString()} · {formatUSD(d.subtotal)}
            </span>
          </button>
          <button
            className="btn btn-ghost btn-sm !min-h-9 !px-2"
            aria-label={`Delete saved design ${d.name}`}
            onClick={() => {
              const next = items.filter((x) => x.ref !== d.ref);
              writeJSON(KEYS.saved, next);
              setItems(next);
            }}
          >
            <Trash2 size={16} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Controls() {
  return (
    <div data-testid="controls">
      <PanelSection title="Start from a layout" open={false}>
        <Presets />
      </PanelSection>
      <PanelSection title="Decking system">
        <SystemPicker />
        <div className="mt-3">
          <ColorPicker />
        </div>
      </PanelSection>
      <PanelSection title="Straight kit length">
        <LengthPicker />
      </PanelSection>
      <PanelSection title="Add sections">
        <AddSections />
        <p className="mt-2 text-xs text-muted">Sections snap to open connection points. Attachment rules are demo constraints pending Soderbloom&rsquo;s confirmation.</p>
      </PanelSection>
      <PanelSection title="Benches, ladders & steps">
        <PlacedAccessories />
      </PanelSection>
      <PanelSection title="Hardware & mooring" open={false}>
        <Hardware />
      </PanelSection>
      <PanelSection title="Saved designs" open={false}>
        <SavedDesigns />
      </PanelSection>
    </div>
  );
}
