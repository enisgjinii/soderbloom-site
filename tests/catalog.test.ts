import { describe, expect, it } from "vitest";
import { ACCESSORIES, ADD_ON_SKUS, ADD_ON_SPECS, SERIES, SERIES_IDS, usd } from "@/data/catalog";

describe("catalog integrity (run with `npm run catalog:check` after editing prices)", () => {
  it("every standard length has a price and every price is a positive integer number of cents", () => {
    for (const id of SERIES_IDS) {
      const s = SERIES[id];
      for (const len of s.lengths) {
        expect(Number.isInteger(s.kitPrices[len]), `${id} ${len}`).toBe(true);
        expect(s.kitPrices[len]!).toBeGreaterThan(0);
      }
      for (const len of s.customLengths) expect(s.kitPrices[len]).toBeUndefined();
      for (const sku of Object.keys(s.addOns)) expect(ADD_ON_SKUS).toContain(sku);
    }
  });
  it("kit prices rise with length within each series", () => {
    for (const id of SERIES_IDS) {
      const s = SERIES[id];
      const prices = s.lengths.map((l) => s.kitPrices[l]!);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
  });
  it("matches the published 2026 Sunwalk Wood Series add-on and accessory prices", () => {
    const w = SERIES.wood.addOns;
    expect(w).toEqual({ L8: usd(1455), L16: usd(2311), SUNDECK: usd(2910), WEDGE: usd(744), RAMP4: usd(455), RAMP8: usd(803) });
    const a = ACCESSORIES;
    expect([a["BENCH-AL"].price, a["BENCH-VINYL"].price, a.BUMPER.price, a.LADDER.price, a.STEPS.price]).toEqual([44400, 50800, 6400, 28700, 63700]);
    expect([a["SHORE-WHEEL"].price, a["DOCK-WHEEL"].price, a.POLE.price, a["POLE-CAP"].price, a.CLEAT.price, a["POST-BRACKET"].price, a.CLIP.price]).toEqual([
      23000, 6400, 1150, 600, 6400, 7000, 2700,
    ]);
  });
  it("every add-on has geometry", () => {
    for (const sku of ADD_ON_SKUS) expect(ADD_ON_SPECS[sku].len).toBeGreaterThan(0);
  });
  it("each series has at least one deck colour", () => {
    for (const id of SERIES_IDS) expect(SERIES[id].deckColors.length).toBeGreaterThan(0);
  });
});
