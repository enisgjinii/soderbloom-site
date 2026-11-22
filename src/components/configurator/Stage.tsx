"use client";

import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Crosshair, Move, Redo2, Ruler, Undo2, X, RotateCcw, Scan, Waves, Sailboat } from "lucide-react";
import { ACCESSORIES, ADD_ON_SPECS, type AddOnSku } from "@/data/catalog";
import { sectionTargets } from "@/lib/dock/actions";
import { ACCESSORY_SPEC, describeLayout, resolveLayout } from "@/lib/dock/layout";
import { useConfigurator, type ViewMode } from "@/store/configurator";
import { nudgeAccessory, removeSelected, startMove } from "./ui-actions";
import { useMemo } from "react";

const VIEWS: { id: ViewMode; label: string; title: string }[] = [
  { id: "perspective", label: "3D", title: "Perspective 3D view" },
  { id: "top", label: "Top", title: "Top-down plan view" },
  { id: "front", label: "Front", title: "Front view from the lake" },
  { id: "side", label: "Side", title: "Side view" },
  { id: "close", label: "Close", title: "Close-up inspection of the dock end" },
];

function IconButton({ label, onClick, disabled, children, active }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      className={`btn btn-sm !min-h-10 !w-10 !p-0 ${active ? "btn-primary" : "btn-ghost"}`}
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Toolbar({ has3D }: { has3D: boolean }) {
  const view = useConfigurator((s) => s.view);
  const setView = useConfigurator((s) => s.setView);
  const canUndo = useConfigurator((s) => s.past.length > 0);
  const canRedo = useConfigurator((s) => s.future.length > 0);
  const undo = useConfigurator((s) => s.undo);
  const redo = useConfigurator((s) => s.redo);
  const refit = useConfigurator((s) => s.refit);
  const dims = useConfigurator((s) => s.showDimensions);
  const setDims = useConfigurator((s) => s.setShowDimensions);
  const showLake = useConfigurator((s) => s.showLake);
  const setShowLake = useConfigurator((s) => s.setShowLake);
  const showScaleCanoe = useConfigurator((s) => s.showScaleCanoe);
  const setShowScaleCanoe = useConfigurator((s) => s.setShowScaleCanoe);
  const canFitCanoe = useConfigurator((s) => s.config.length >= 16);
  const dispatch = useConfigurator((s) => s.dispatch);
  return (
    <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-wrap items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
      <div className="cfg-glass pointer-events-auto flex rounded-xl p-1" role="group" aria-label="Camera view">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            title={v.title}
            aria-pressed={view === v.id}
            data-testid={`view-${v.id}`}
            onClick={() => setView(v.id)}
            className={`min-h-9 rounded-lg px-2.5 text-[0.82rem] font-semibold transition sm:px-3 ${view === v.id ? "bg-accent text-accent-ink" : "hover:bg-surface-2"}`}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="cfg-glass pointer-events-auto flex gap-1 rounded-xl p-1" role="toolbar" aria-label="Layout tools">
        <IconButton label="Undo (Ctrl/⌘ Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 size={18} />
        </IconButton>
        <IconButton label="Redo (Ctrl/⌘ Shift Z)" onClick={redo} disabled={!canRedo}>
          <Redo2 size={18} />
        </IconButton>
        <IconButton label="Reset view" onClick={refit}>
          <Scan size={18} />
        </IconButton>
        <IconButton label={dims ? "Hide dimensions" : "Show dimensions"} onClick={() => setDims(!dims)} active={dims}>
          <Ruler size={18} />
        </IconButton>
        {has3D && (
          <IconButton label={showLake ? "Hide lake to inspect hardware" : "Show lake"} onClick={() => setShowLake(!showLake)} active={!showLake}>
            <Waves size={18} />
          </IconButton>
        )}
        {has3D && showLake && canFitCanoe && (
          <IconButton label={showScaleCanoe ? "Hide scale canoe" : "Show scale canoe"} onClick={() => setShowScaleCanoe(!showScaleCanoe)} active={showScaleCanoe}>
            <Sailboat size={18} />
          </IconButton>
        )}
        <IconButton label="Reset layout" onClick={() => dispatch({ type: "reset" })}>
          <RotateCcw size={18} />
        </IconButton>
      </div>
    </div>
  );
}

export function ToolBanner() {
  const tool = useConfigurator((s) => s.tool);
  const config = useConfigurator((s) => s.config);
  const setTool = useConfigurator((s) => s.setTool);
  const dispatch = useConfigurator((s) => s.dispatch);
  const targets = useMemo(() => (tool?.kind === "section" ? sectionTargets(config, tool.sku, tool.moveId) : []), [tool, config]);
  const layout = useMemo(() => resolveLayout(config), [config]);
  if (!tool) return null;
  const name = tool.kind === "section" ? ADD_ON_SPECS[tool.sku].name : ACCESSORIES[tool.sku].name;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[6.2rem] z-10 flex justify-center px-3 sm:top-16" role="status" data-testid="tool-banner">
      <div className="cfg-glass pointer-events-auto flex max-w-2xl flex-col gap-2 rounded-2xl py-2 pl-4 pr-2 text-sm sm:flex-row sm:items-center sm:rounded-full">
        <span>
          {tool.moveId ? "Moving" : "Placing"} <strong>{name}</strong>: pick a highlighted spot in the view
          {targets.some((t) => t.ok) ? " or choose:" : ""}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {targets
            .filter((t) => t.ok)
            .map((t) => (
              <button
                key={t.socket.id}
                className="btn btn-primary btn-sm"
                data-testid="target-option"
                onClick={() =>
                  tool.moveId
                    ? dispatch({ type: "moveSection", id: tool.moveId, parent: t.socket.part, socket: t.socket.name })
                    : dispatch({ type: "addSection", sku: tool.sku as AddOnSku, parent: t.socket.part, socket: t.socket.name })
                }
              >
                {t.socket.label}
                {t.socket.part !== "kit" ? ` (${layout.byId.get(t.socket.part)?.label ?? ""})` : ""}
              </button>
            ))}
          <button className="btn btn-secondary btn-sm" onClick={() => setTool(null)}>
            Cancel <kbd className="text-[0.65rem] opacity-60">Esc</kbd>
          </button>
        </span>
      </div>
    </div>
  );
}

export function ToastView() {
  const toast = useConfigurator((s) => s.toast);
  const dismiss = useConfigurator((s) => s.dismissToast);
  const dispatch = useConfigurator((s) => s.dispatch);
  useEffect(() => {
    if (!toast || toast.kind === "error") return;
    const t = setTimeout(dismiss, 6000);
    return () => clearTimeout(t);
  }, [toast, dismiss]);
  if (!toast) return null;
  const err = toast.kind === "error";
  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-[4.6rem] z-20 flex justify-center sm:bottom-[5rem]">
      <div
        key={toast.id}
        role={err ? "alert" : "status"}
        data-testid="toast"
        className={`cfg-glass rise pointer-events-auto flex max-w-xl items-start gap-3 rounded-xl px-3.5 py-2.5 text-sm ${err ? "!border-danger" : ""}`}
      >
        <div className="min-w-0 flex-1">
          <div className={err ? "font-semibold text-danger" : "font-medium"}>{err ? "Can’t do that" : "Heads up"}</div>
          <p>{toast.text}</p>
          {toast.alternative && (
            <button
              className="btn btn-primary btn-sm mt-2"
              onClick={() => {
                dispatch(toast.alternative!.action);
              }}
            >
              {toast.alternative.description}
            </button>
          )}
        </div>
        <button aria-label="Dismiss message" className="btn btn-ghost btn-sm !min-h-8 !w-8 !p-0" onClick={dismiss}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function SelectionBar({ has3D }: { has3D: boolean }) {
  const selectedId = useConfigurator((s) => s.selectedId);
  const config = useConfigurator((s) => s.config);
  const focusOn = useConfigurator((s) => s.focusOn);
  const select = useConfigurator((s) => s.select);
  const dispatch = useConfigurator((s) => s.dispatch);
  const layout = useMemo(() => resolveLayout(config), [config]);
  const dims = useMemo(() => describeLayout(layout), [layout]);
  const showCanoeCredit = useConfigurator((s) => s.showLake && s.showScaleCanoe && s.config.length >= 16);

  if (!selectedId) {
    return (
      <div className="pointer-events-none absolute bottom-2 left-2 z-10 sm:bottom-3 sm:left-3">
        <div className="cfg-glass rounded-lg px-3 py-1.5 text-xs text-muted" data-testid="overall-dims">
          Overall about <strong className="text-ink">{Math.round(dims.totalLengthFt)} ft × {Math.round(dims.widthFt)} ft</strong>. Tap a part to edit it.
          {has3D && showCanoeCredit && (
            <a className="pointer-events-auto mt-1 block w-fit underline" href="/models/dock/ASSETS.md" target="_blank" rel="noreferrer">
              Canoe by meeww
            </a>
          )}
        </div>
      </div>
    );
  }
  const part = layout.byId.get(selectedId);
  const acc = layout.accessories.find((a) => a.acc.id === selectedId);
  const section = config.sections.find((s) => s.id === selectedId);
  const accessory = config.accessories.find((a) => a.id === selectedId);
  const title = part ? part.label : acc ? ACCESSORY_SPEC[acc.acc.sku].label : "Selected";
  const sub = part?.kind === "kit" ? "Change its length in the panel" : acc ? `${acc.acc.edge} edge of ${acc.host.label}, ${acc.acc.t} ft along` : part ? ADD_ON_SPECS[part.sku!]?.blurb : "";

  return (
    <div className="absolute inset-x-2 bottom-2 z-10 flex justify-center sm:bottom-3" role="toolbar" aria-label={`Edit ${title}`} data-testid="selection-bar">
      <div className="cfg-glass flex max-w-full flex-wrap items-center gap-2 rounded-2xl p-2 pl-3.5">
        <div className="mr-1 min-w-0">
          <div className="text-sm font-semibold leading-tight">{title}</div>
          <div className="max-w-[16rem] truncate text-xs text-muted sm:max-w-[22rem]">{sub}</div>
        </div>
        {part?.sku === "WEDGE" && section && (
          <div className="flex gap-1" role="group" aria-label="Wedge orientation">
            {(["left", "right"] as const).map((side) => (
              <button
                key={side}
                className={`btn btn-sm ${part.side === side ? "btn-primary" : "btn-secondary"}`}
                aria-pressed={part.side === side}
                onClick={() => dispatch({ type: "setWedgeSide", id: section.id, side })}
              >
                {side === "left" ? "Left" : "Right"}
              </button>
            ))}
          </div>
        )}
        {accessory?.sku === "LADDER" && (
          <label className="flex items-center gap-1.5 text-xs">
            Rungs
            <select
              className="input !min-h-9 !w-auto !py-1"
              value={accessory.rungs ?? 4}
              onChange={(e) => dispatch({ type: "setRungs", id: accessory.id, rungs: Number(e.target.value) as 3 | 4 | 5 })}
            >
              {[3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        {accessory && (
          <div className="flex gap-1" role="group" aria-label="Slide along edge">
            <IconButton label="Slide 2 ft toward the shore" onClick={() => nudgeAccessory(accessory.id, -2)}>
              <ArrowLeft size={18} />
            </IconButton>
            <IconButton label="Slide 2 ft away from the shore" onClick={() => nudgeAccessory(accessory.id, 2)}>
              <ArrowRight size={18} />
            </IconButton>
          </div>
        )}
        <div className="flex gap-1">
          <IconButton label="Focus camera on this part" onClick={() => focusOn(selectedId)}>
            <Crosshair size={18} />
          </IconButton>
          {(section || accessory) && (
            <IconButton label="Move to another spot" onClick={() => startMove(selectedId)}>
              <Move size={18} />
            </IconButton>
          )}
          {selectedId !== "kit" && (
            <button className="btn btn-secondary btn-sm !min-h-10 text-danger" onClick={removeSelected} data-testid="remove-selected">
              Remove
            </button>
          )}
          <IconButton label="Deselect" onClick={() => select(null)}>
            <X size={18} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}

/** Global keyboard shortcuts. */
export function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const s = getStoreState();
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        s.redo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && s.selectedId && s.selectedId !== "kit") {
        e.preventDefault();
        removeSelected();
      } else if (e.key === "Escape") {
        if (s.tool) s.setTool(null);
        else s.select(null);
      } else if (!mod && !e.altKey && "12345".includes(e.key) && e.key.length === 1) {
        s.setView(VIEWS[Number(e.key) - 1]!.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

import { configuratorStore } from "@/store/configurator";
const getStoreState = () => configuratorStore.getState();
