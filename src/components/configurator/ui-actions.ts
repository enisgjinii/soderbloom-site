import { ADD_ON_SPECS, SERIES, type AddOnSku, type PlacedAccessorySku } from "@/data/catalog";
import { accessoryTargets, sectionTargets } from "@/lib/dock/actions";
import { edgeFrame, resolveLayout } from "@/lib/dock/layout";
import { configuratorStore } from "@/store/configurator";

const st = () => configuratorStore.getState();

/** Click on an add-on section card: place directly if there is one valid spot, otherwise ask the user to choose. */
export function addSectionFlow(sku: AddOnSku) {
  const { config, dispatch, setTool, notify } = st();
  const spec = ADD_ON_SPECS[sku];
  if (SERIES[config.series].addOns[sku] === undefined) {
    notify("error", `${spec.name} isn't listed with ${SERIES[config.series].name} pricing in Soderbloom's 2026 materials.`);
    return;
  }
  const all = sectionTargets(config, sku);
  const valid = all.filter((t) => t.ok);
  if (all.length === 0) {
    notify(
      "error",
      spec.type === "wedge"
        ? "A wedge sits in the inside corner of an L section. Add an L section first."
        : `There's no open connection point that accepts a ${spec.name.toLowerCase()} right now.`,
    );
    return;
  }
  if (valid.length === 0) {
    // surface the engine's own reason via a real (refused) dispatch
    const t = all[0]!;
    dispatch({ type: "addSection", sku, parent: t.socket.part, socket: t.socket.name });
    return;
  }
  if (valid.length === 1) {
    const t = valid[0]!;
    dispatch({ type: "addSection", sku, parent: t.socket.part, socket: t.socket.name });
    return;
  }
  setTool({ kind: "section", sku });
  notify("info", `Choose where to attach the ${spec.name.toLowerCase()}: pick a highlighted connection point.`);
}

/** Quick-place an accessory at the best valid spot (nearest the middle of the left edge), then select it. */
export function addAccessoryFlow(sku: PlacedAccessorySku) {
  const { config, dispatch, notify } = st();
  const layout = resolveLayout(config);
  const ok = accessoryTargets(config, sku).filter((c) => c.ok);
  if (!ok.length) {
    notify("error", "There's no room for that on the current layout. Try removing or moving something first.");
    return;
  }
  const edgeRank = { left: 0, right: 1, end: 2 } as const;
  const score = (c: (typeof ok)[number]) => {
    const host = layout.byId.get(c.slot.host)!;
    const len = edgeFrame(host, c.slot.edge).length;
    return (c.slot.host === "kit" ? 0 : 1000) + edgeRank[c.slot.edge] * 100 + Math.abs(c.slot.t - len / 2);
  };
  ok.sort((a, b) => score(a) - score(b));
  const best = ok[0]!.slot;
  const r = dispatch({ type: "addAccessory", sku, host: best.host, edge: best.edge, t: best.t });
  if (r.ok) notify("info", "Added. Use Move or the arrows in the selection bar to reposition it.");
}

export function startMove(id: string) {
  const { config, setTool, notify } = st();
  const s = config.sections.find((x) => x.id === id);
  if (s) {
    setTool({ kind: "section", sku: s.sku, moveId: id });
    notify("info", "Pick a new connection point for this section.");
    return;
  }
  const a = config.accessories.find((x) => x.id === id);
  if (a) {
    setTool({ kind: "accessory", sku: a.sku, moveId: id });
    notify("info", "Pick a new spot along any edge.");
  }
}

/** Slide an accessory along its edge by dt feet (keyboard / assistive alternative to picking in 3D). */
export function nudgeAccessory(id: string, dt: number) {
  const { config, dispatch } = st();
  const a = config.accessories.find((x) => x.id === id);
  if (!a) return;
  dispatch({ type: "moveAccessory", id, host: a.host, edge: a.edge, t: a.t + dt });
}

export function removeSelected() {
  const { selectedId, dispatch } = st();
  if (selectedId) dispatch({ type: "removeComponent", id: selectedId });
}
