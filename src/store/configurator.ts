"use client";

import { createStore, useStore } from "zustand";
import type { AddOnSku, PlacedAccessorySku } from "@/data/catalog";
import { applyAction, defaultConfig } from "@/lib/dock/actions";
import type { ActionResult, DockAction, DockConfig } from "@/lib/dock/types";

export type ViewMode = "perspective" | "top" | "front" | "side" | "close";

export type PlacementTool =
  | { kind: "section"; sku: AddOnSku; moveId?: string }
  | { kind: "accessory"; sku: PlacedAccessorySku; moveId?: string };

export interface Toast {
  id: number;
  kind: "info" | "error";
  text: string;
  alternative?: { description: string; action: DockAction };
}

export interface ConfiguratorState {
  config: DockConfig;
  past: DockConfig[];
  future: DockConfig[];
  selectedId: string | null;
  hoveredId: string | null;
  tool: PlacementTool | null;
  view: ViewMode;
  /** bumps to re-trigger camera framing even when the view mode is unchanged */
  frameNonce: number;
  focus: { id: string; n: number } | null;
  showDimensions: boolean;
  showLake: boolean;
  showScaleCanoe: boolean;
  quality: "auto" | "high" | "low";
  toast: Toast | null;
  dispatch: (action: DockAction) => ActionResult;
  undo: () => void;
  redo: () => void;
  load: (config: DockConfig, opts?: { keepHistory?: boolean }) => void;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  setTool: (tool: PlacementTool | null) => void;
  setView: (view: ViewMode) => void;
  refit: () => void;
  focusOn: (id: string) => void;
  setShowDimensions: (v: boolean) => void;
  setShowLake: (v: boolean) => void;
  setShowScaleCanoe: (v: boolean) => void;
  setQuality: (q: ConfiguratorState["quality"]) => void;
  dismissToast: () => void;
  notify: (kind: Toast["kind"], text: string) => void;
}

const HISTORY_LIMIT = 100;
let toastId = 0;

const exists = (c: DockConfig, id: string | null) =>
  id === null || id === "kit" || c.sections.some((s) => s.id === id) || c.accessories.some((a) => a.id === id);

export function createConfiguratorStore(initial: DockConfig = defaultConfig()) {
  return createStore<ConfiguratorState>((set, get) => ({
    config: initial,
    past: [],
    future: [],
    selectedId: null,
    hoveredId: null,
    tool: null,
    view: "perspective",
    frameNonce: 0,
    focus: null,
    showDimensions: true,
    showLake: true,
    showScaleCanoe: true,
    quality: "auto",
    toast: null,

    dispatch: (action) => {
      const s = get();
      const r = applyAction(s.config, action);
      if (!r.ok) {
        set({ toast: { id: ++toastId, kind: "error", text: r.reason, alternative: r.alternative } });
        return r;
      }
      set({
        config: r.config,
        past: [...s.past, s.config].slice(-HISTORY_LIMIT),
        future: [],
        selectedId: r.createdId ?? (exists(r.config, s.selectedId) ? s.selectedId : null),
        tool: null,
        toast: r.notice ? { id: ++toastId, kind: "info", text: r.notice } : null,
        frameNonce: action.type === "reset" || action.type === "setLength" || action.type === "addSection" ? s.frameNonce + 1 : s.frameNonce,
      });
      return r;
    },

    undo: () => {
      const s = get();
      const prev = s.past[s.past.length - 1];
      if (!prev) return;
      set({
        config: prev,
        past: s.past.slice(0, -1),
        future: [s.config, ...s.future],
        selectedId: exists(prev, s.selectedId) ? s.selectedId : null,
        tool: null,
        toast: null,
      });
    },

    redo: () => {
      const s = get();
      const next = s.future[0];
      if (!next) return;
      set({
        config: next,
        past: [...s.past, s.config],
        future: s.future.slice(1),
        selectedId: exists(next, s.selectedId) ? s.selectedId : null,
        tool: null,
        toast: null,
      });
    },

    load: (config, opts) =>
      set((s) => ({
        config,
        past: opts?.keepHistory ? [...s.past, s.config].slice(-HISTORY_LIMIT) : [],
        future: [],
        selectedId: null,
        tool: null,
        toast: null,
        frameNonce: s.frameNonce + 1,
      })),

    select: (id) => set({ selectedId: id }),
    hover: (id) => set({ hoveredId: id }),
    setTool: (tool) => set({ tool }),
    setView: (view) => set((s) => ({ view, frameNonce: s.frameNonce + 1 })),
    refit: () => set((s) => ({ frameNonce: s.frameNonce + 1 })),
    focusOn: (id) => set((s) => ({ focus: { id, n: (s.focus?.n ?? 0) + 1 }, selectedId: id })),
    setShowDimensions: (showDimensions) => set({ showDimensions }),
    setShowLake: (showLake) => set({ showLake }),
    setShowScaleCanoe: (showScaleCanoe) => set({ showScaleCanoe }),
    setQuality: (quality) => set({ quality }),
    dismissToast: () => set({ toast: null }),
    notify: (kind, text) => set({ toast: { id: ++toastId, kind, text } }),
  }));
}

export type ConfiguratorStore = ReturnType<typeof createConfiguratorStore>;

/** App-wide singleton (client only). Tests create their own with createConfiguratorStore(). */
export const configuratorStore = createConfiguratorStore();
export const useConfigurator = <T,>(selector: (s: ConfiguratorState) => T): T => useStore(configuratorStore, selector);
