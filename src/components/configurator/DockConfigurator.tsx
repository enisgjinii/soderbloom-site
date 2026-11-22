"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Download, FileText, Link2, Save } from "lucide-react";
import { SERIES } from "@/data/catalog";
import { resolveLayout } from "@/lib/dock/layout";
import { formatUSD, priceConfig } from "@/lib/dock/pricing";
import { PRESETS, presetById } from "@/lib/dock/presets";
import { configReference, decodeConfig, encodeConfig } from "@/lib/dock/serialize";
import { KEYS, readJSON, readString, writeJSON, writeString, type SavedDesign } from "@/lib/storage";
import { useConfigurator } from "@/store/configurator";
import { Controls } from "./Controls";
import { EstimateTable } from "./EstimateTable";
import { PlanView } from "./PlanView";
import { SelectionBar, ToastView, ToolBanner, Toolbar, useShortcuts } from "./Stage";

const Scene = dynamic(() => import("./scene/Scene"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

function SceneSkeleton() {
  return (
    <div className="skeleton absolute inset-0 grid place-items-center" role="status" aria-label="Loading 3D dock viewer">
      <span className="rounded-full bg-surface/80 px-4 py-2 text-sm font-medium">Loading 3D viewer…</span>
    </div>
  );
}

function useMedia(query: string, initial = false) {
  const [m, setM] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setM(mq.matches);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Boot: ?c= share code, ?preset=, else the last design in this browser, else the default. */
function useBoot() {
  const load = useConfigurator((s) => s.load);
  const notify = useConfigurator((s) => s.notify);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const code = p.get("c");
    const preset = p.get("preset");
    if (code) {
      const r = decodeConfig(code);
      if (r.ok) load(r.config);
      else notify("error", `${r.error} Starting from the default dock instead.`);
    } else if (preset && presetById(preset)) {
      load(presetById(preset)!.build());
    } else {
      const saved = readString(KEYS.current);
      if (saved) {
        const r = decodeConfig(saved);
        if (r.ok) load(r.config);
      }
    }
    setReady(true);
  }, [load, notify]);
  return ready;
}

function useAutosave(ready: boolean) {
  const config = useConfigurator((s) => s.config);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => writeString(KEYS.current, encodeConfig(config)), 300);
    return () => clearTimeout(t);
  }, [config, ready]);
}

function EstimateActions({ compact = false }: { compact?: boolean }) {
  const config = useConfigurator((s) => s.config);
  const notify = useConfigurator((s) => s.notify);
  const [busy, setBusy] = useState(false);
  const quote = useMemo(() => priceConfig(config), [config]);
  const code = useMemo(() => encodeConfig(config), [config]);
  const ref = useMemo(() => configReference(config), [config]);
  const shareUrl = () => `${window.location.origin}/dock-configurator?c=${code}`;

  const share = async () => {
    const url = shareUrl();
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "My Aluma-Lite dock design", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify("info", "Share link copied. Opening it restores this exact layout and estimate.");
    } catch {
      window.prompt("Copy this share link:", url);
    }
  };
  const save = () => {
    const list = readJSON<SavedDesign[]>(KEYS.saved, []).filter((d) => d.ref !== ref);
    const name = `${config.length} ft ${SERIES[config.series].short}${config.sections.length ? ` + ${config.sections.length} section${config.sections.length > 1 ? "s" : ""}` : ""}`;
    const ok = writeJSON(KEYS.saved, [{ ref, name, code, savedAt: new Date().toISOString(), subtotal: quote.subtotal }, ...list].slice(0, 20));
    window.dispatchEvent(new Event("aluma:saved-changed"));
    notify(ok ? "info" : "error", ok ? `Saved “${name}” (${ref}) in this browser.` : "Couldn't save: browser storage is unavailable.");
  };
  const pdf = async () => {
    setBusy(true);
    try {
      const { downloadQuotePdf } = await import("@/lib/pdf");
      const f = await downloadQuotePdf({ config, origin: window.location.origin });
      notify("info", `Downloaded ${f}.`);
    } catch {
      notify("error", "The PDF couldn't be generated in this browser.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`grid gap-2 ${compact ? "grid-cols-3" : "grid-cols-3"}`}>
      <button className="btn btn-secondary btn-sm" onClick={pdf} disabled={busy || !quote.valid} data-testid="download-pdf">
        <Download size={16} /> {busy ? "…" : "PDF"}
      </button>
      <button className="btn btn-secondary btn-sm" onClick={share} data-testid="share">
        <Link2 size={16} /> Share
      </button>
      <button className="btn btn-secondary btn-sm" onClick={save} data-testid="save">
        <Save size={16} /> Save
      </button>
    </div>
  );
}

function QuoteLink({ className = "" }: { className?: string }) {
  const config = useConfigurator((s) => s.config);
  const code = useMemo(() => encodeConfig(config), [config]);
  return (
    <Link href={`/quote?c=${code}`} className={`btn btn-primary ${className}`} data-testid="request-quote">
      <FileText size={18} /> Request quote
    </Link>
  );
}

function Estimate() {
  const config = useConfigurator((s) => s.config);
  const quote = useMemo(() => priceConfig(config), [config]);
  const ref = useMemo(() => configReference(config), [config]);
  return (
    <div data-testid="estimate">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Estimated product subtotal</div>
          <div className="font-display text-3xl font-semibold" key={quote.subtotal} aria-live="polite" data-testid="subtotal-big">
            {formatUSD(quote.subtotal)}
            {quote.pendingCount > 0 && <span className="ml-1 text-base text-warn">+ custom</span>}
          </div>
        </div>
        <div className="text-right text-xs text-muted">
          Ref <span className="font-mono">{ref}</span>
        </div>
      </div>
      <EstimateTable quote={quote} compact />
    </div>
  );
}

/** Non-WebGL fallback: a plan view of the same layout. */
function PlanFallback({ reason }: { reason: string }) {
  const config = useConfigurator((s) => s.config);
  const layout = useMemo(() => resolveLayout(config), [config]);
  const select = useConfigurator((s) => s.select);
  const selected = useConfigurator((s) => s.selectedId);
  return (
    <div className="absolute inset-0 flex flex-col bg-surface-2 p-4" data-testid="plan-fallback">
      <p className="mb-2 rounded-lg bg-surface p-3 text-sm" role="status">
        The 3D viewer isn&rsquo;t available ({reason}). Here&rsquo;s a plan view of the same design; all controls and the estimate still work.
      </p>
      <div className="min-h-0 flex-1">
        <PlanView config={config} layout={layout} selectedId={selected} onSelect={select} className="h-full w-full" />
      </div>
    </div>
  );
}

function Stage() {
  const [failure, setFailure] = useState<string | null>(null);
  const [gl, setGl] = useState<boolean | null>(null);
  useEffect(() => setGl(webglOk()), []);
  const onFailure = useCallback((r: string) => setFailure(r || "a rendering error occurred"), []);
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-[#cfe0ea]" role="region" aria-label="3D dock viewer. Press 1 to 5 to change view, Delete to remove the selected part, Control Z to undo.">
      {gl === null ? <SceneSkeleton /> : gl && !failure ? <Scene onFailure={onFailure} /> : <PlanFallback reason={failure ?? "WebGL is not supported"} />}
      <Toolbar has3D={gl === true && !failure} />
      <ToolBanner />
      <ToastView />
      <SelectionBar has3D={gl === true && !failure} />
    </div>
  );
}

function DesktopPanel() {
  const config = useConfigurator((s) => s.config);
  const quote = useMemo(() => priceConfig(config), [config]);
  const [open, setOpen] = useState(false);
  return (
    <aside className="flex w-[25.5rem] shrink-0 flex-col border-l border-line bg-bg" aria-label="Dock configuration">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-2">
        <Controls />
      </div>
      <div className="border-t border-line bg-surface px-4 py-3 shadow-[0_-10px_24px_-18px_rgb(0_0_0/0.35)]">
        <button className="flex w-full items-center justify-between text-left" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="est-panel">
          <span>
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted">Estimated product subtotal</span>
            <span className="font-display text-2xl font-semibold" data-testid="subtotal-bar" aria-live="polite">
              {formatUSD(quote.subtotal)}
              {quote.pendingCount > 0 && <span className="ml-1 text-sm text-warn">+ custom</span>}
            </span>
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold text-accent-text">
            Itemized {open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </span>
        </button>
        {open && (
          <div id="est-panel" className="mt-3 max-h-64 overflow-y-auto">
            <Estimate />
          </div>
        )}
        <div className="mt-3 grid gap-2">
          <QuoteLink />
          <EstimateActions />
        </div>
      </div>
    </aside>
  );
}

type SheetState = "peek" | "half" | "full";
function MobileSheet() {
  const config = useConfigurator((s) => s.config);
  const quote = useMemo(() => priceConfig(config), [config]);
  const [state, setState] = useState<SheetState>("peek");
  const [tab, setTab] = useState<"build" | "estimate">("build");
  const height = state === "peek" ? "auto" : state === "half" ? "46dvh" : "78dvh";
  const toggle = () => setState((s) => (s === "peek" ? "half" : s === "half" ? "full" : "peek"));
  return (
    <section className="flex shrink-0 flex-col rounded-t-2xl border-t border-line bg-bg shadow-[0_-12px_30px_-16px_rgb(0_0_0/0.45)]" style={{ height }} aria-label="Dock configuration">
      <div className="flex items-center gap-2 px-3 pt-2">
        <button className="flex min-h-11 flex-1 items-center justify-between gap-2 text-left" onClick={toggle} aria-expanded={state !== "peek"} data-testid="sheet-handle">
          <span>
            <span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-muted">Estimated subtotal</span>
            <span className="font-display text-xl font-semibold leading-none" data-testid="subtotal-bar" aria-live="polite">
              {formatUSD(quote.subtotal)}
              {quote.pendingCount > 0 && <span className="ml-1 text-xs text-warn">+ custom</span>}
            </span>
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-accent-text">
            {state === "peek" ? "Customize" : state === "half" ? "Expand" : "Collapse"}
            {state === "peek" ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </span>
        </button>
        <QuoteLink className="!min-h-11 !px-3.5" />
      </div>
      {state !== "peek" && (
        <>
          <div className="mt-1 flex gap-1 border-b border-line px-3" role="tablist" aria-label="Panel">
            {(["build", "estimate"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`min-h-10 px-3 text-sm font-semibold ${tab === t ? "border-b-2 border-accent text-accent-text" : "text-muted"}`}
              >
                {t === "build" ? "Customize" : "Estimate"}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
            {tab === "build" ? (
              <Controls />
            ) : (
              <div className="pt-3">
                <Estimate />
                <div className="mt-3">
                  <EstimateActions compact />
                </div>
              </div>
            )}
          </div>
        </>
      )}
      <div className="safe-bottom" />
    </section>
  );
}

export default function DockConfigurator() {
  const ready = useBoot();
  useAutosave(ready);
  useShortcuts();
  const desktop = useMedia("(min-width: 1024px)", true);
  return (
    <div className="flex h-[calc(100dvh-var(--header-h,64px))] min-h-[520px] flex-col bg-bg lg:flex-row" data-testid="configurator" data-ready={ready}>
      <Stage />
      {desktop ? <DesktopPanel /> : <MobileSheet />}
      <p className="sr-only">
        This is an independent concept demo. Pricing is an estimated product subtotal based on Soderbloom&rsquo;s published 2026 prices and is not a binding quote.
      </p>
    </div>
  );
}

export { PRESETS };
