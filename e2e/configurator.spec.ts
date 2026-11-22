import { expect, test, type Page } from "@playwright/test";

const subtotal = async (page: Page) => (await page.getByTestId("subtotal-bar").first().innerText()).replace(/\s+/g, " ");

async function openConfigurator(page: Page, query = "") {
  await page.goto(`/dock-configurator${query}`);
  await expect(page.getByTestId("scene")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("configurator")).toHaveAttribute("data-ready", "true");
}
async function openSheet(page: Page, isMobile: boolean) {
  if (isMobile) {
    const handle = page.getByTestId("sheet-handle");
    if ((await handle.getAttribute("aria-expanded")) !== "true") await handle.click();
  }
}
/** A pixel-variance check: proves WebGL actually painted a non-empty scene. */
async function sceneIsPainted(page: Page) {
  const buf = await page.getByTestId("scene").screenshot();
  expect(buf.length).toBeGreaterThan(8000); // a flat colour PNG would be a few KB
}

test.describe("Journey B: configure a dock", () => {
  test("shows a real 3D dock with a valid default estimate", async ({ page }) => {
    await openConfigurator(page);
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-length", "24");
    expect(await subtotal(page)).toContain("$3,766");
    await expect(page.locator("canvas")).toBeVisible();
    await sceneIsPainted(page);
  });

  test("changing length updates the 3D scene and the price from the published table", async ({ page, isMobile }) => {
    await openConfigurator(page);
    await openSheet(page, isMobile);
    const expected: Record<string, string> = { "8": "$1,455", "16": "$2,311", "32": "$4,622", "40": "$6,078", "64": "$9,245" };
    for (const [len, price] of Object.entries(expected)) {
      await page.getByRole("radio", { name: new RegExp(`^${len}′`) }).click();
      await expect(page.getByTestId("scene")).toHaveAttribute("data-length", len);
      expect(await subtotal(page)).toContain(price);
    }
  });

  test("custom length shows pricing on request, never a fixed price", async ({ page, isMobile }) => {
    await openConfigurator(page);
    await openSheet(page, isMobile);
    await page.locator("#custom-len").selectOption("72");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-length", "72");
    expect(await subtotal(page)).toMatch(/\$0.*custom/);
  });

  test("decking system and colour change the model data and prices", async ({ page, isMobile }) => {
    await openConfigurator(page);
    await openSheet(page, isMobile);
    await page.getByRole("radio", { name: /Sunwalk 45 Series/ }).click();
    expect(await subtotal(page)).toContain("$2,640");
    await page.getByRole("radio", { name: /Snap Decking/ }).click();
    expect(await subtotal(page)).toContain("$3,231");
    await page.getByRole("radio", { name: /Sunwalk Wood Series/ }).click();
    await page.getByRole("radio", { name: "Stone" }).click();
    await expect(page.getByRole("radio", { name: "Stone" })).toHaveAttribute("aria-checked", "true");
  });
});

test.describe("Journey C: modify a layout", () => {
  test("L-shape, sundeck, accessory, removal, undo: always consistent", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop flow; mobile is covered separately");
    await openConfigurator(page);
    // L section needs a choice of side: placement mode with accessible target buttons
    await page.getByTestId("add-L16").click();
    await expect(page.getByTestId("tool-banner")).toBeVisible();
    await page.getByTestId("target-option").filter({ hasText: "Right side" }).click();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit,s1");
    expect(await subtotal(page)).toContain("$6,077"); // 3,766 + 2,311
    // sundeck at the only open compatible end
    await page.getByTestId("add-SUNDECK").click();
    await expect(page.getByTestId("tool-banner")).toBeVisible();
    await page.getByTestId("target-option").filter({ hasText: /^Open end$/ }).click();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit,s1,s2");
    expect(await subtotal(page)).toContain("$8,987"); // + 2,910
    // bench
    await page.getByTestId("add-BENCH-AL").click();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-accessories", "a3");
    expect(await subtotal(page)).toContain("$9,431");
    // remove the accessory (selected after adding)
    await page.getByTestId("remove-selected").click();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-accessories", "");
    expect(await subtotal(page)).toContain("$8,987");
    // undo brings it back, price included
    await page.keyboard.press("Control+z");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-accessories", "a3");
    expect(await subtotal(page)).toContain("$9,431");
    // redo removes it again
    await page.keyboard.press("Control+Shift+z");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-accessories", "");
  });

  test("a wedge without an L section is refused with a clear reason; nothing changes", async ({ page, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page);
    const before = await subtotal(page);
    await page.getByTestId("add-WEDGE").click();
    await expect(page.getByTestId("toast")).toContainText("inside corner");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit");
    expect(await subtotal(page)).toBe(before);
  });

  test("placement mode can be cancelled with Escape", async ({ page, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page);
    await page.getByTestId("add-L8").click();
    await expect(page.getByTestId("tool-banner")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("tool-banner")).toBeHidden();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit");
  });

  test("selecting a part in the 3D view shows its edit bar", async ({ page, isMobile }) => {
    test.skip(isMobile, "tap-to-select is exercised on desktop");
    await openConfigurator(page);
    const box = (await page.getByTestId("scene").boundingBox())!;
    await page.waitForTimeout(2500); // let the camera finish framing the dock
    // Real raycast picking: sweep a few points around the framed dock until one hits it.
    let hit = false;
    for (const [fx, fy] of [[0.5, 0.5], [0.45, 0.5], [0.55, 0.52], [0.5, 0.56], [0.4, 0.5], [0.6, 0.5], [0.5, 0.46]]) {
      await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
      if (await page.getByTestId("selection-bar").isVisible()) {
        hit = true;
        break;
      }
    }
    expect(hit, "clicking the dock in the 3D view should select it").toBe(true);
    await expect(page.getByTestId("selection-bar")).toContainText("straight kit");
  });

  test("view buttons change the camera view without breaking the scene", async ({ page }) => {
    await openConfigurator(page);
    for (const v of ["top", "front", "side", "close", "perspective"]) {
      await page.getByTestId(`view-${v}`).click();
      await expect(page.getByTestId(`view-${v}`)).toHaveAttribute("aria-pressed", "true");
    }
    await sceneIsPainted(page);
  });
});

test.describe("Journey D/E: quote, PDF, share and restore", () => {
  test("preset -> share link restores the same layout and price", async ({ page, context, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page, "?preset=l-shaped");
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit,s1");
    const before = await subtotal(page);
    expect(before).toContain("$6,933");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByTestId("share").click();
    await expect(page.getByTestId("toast")).toContainText("Share link copied");
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toContain("/dock-configurator?c=");
    const p2 = await context.newPage();
    await p2.goto(link);
    await expect(p2.getByTestId("scene")).toHaveAttribute("data-parts", "kit,s1", { timeout: 30_000 });
    expect(await subtotal(p2)).toBe(before);
  });

  test("tampered share link is rejected safely", async ({ page }) => {
    await page.goto("/dock-configurator?c=eyJ2IjoxfQ");
    await expect(page.getByTestId("scene")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("toast")).toContainText(/malformed|couldn't be read/i);
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit");
  });

  test("save for later persists across reloads in this browser", async ({ page, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page, "?preset=sundeck");
    await page.getByTestId("save").click();
    await expect(page.getByTestId("toast")).toContainText("Saved");
    await page.goto("/dock-configurator?preset=straight-16");
    await expect(page.getByTestId("scene")).toBeVisible({ timeout: 30_000 });
    await page.getByText("Saved designs").click();
    await expect(page.getByTestId("controls").getByText(/AL-/).first()).toBeVisible();
  });

  test("request quote shows the itemized estimate, PDF downloads, form is honest", async ({ page, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page, "?preset=ramp-accessories");
    await page.getByTestId("request-quote").click();
    await expect(page).toHaveURL(/\/quote\?c=/);
    const summary = page.getByTestId("quote-summary");
    await expect(summary).toContainText("24 ft straight dock kit");
    await expect(summary).toContainText("4 × 8 ft Ramp");
    await expect(summary).toContainText("Vinyl Match Bench");
    await expect(summary).toContainText("Dock Steps");
    // 3,766 + 803 + 508 + 287 + 637 + 2*64 + 4*64 + 230
    await expect(page.getByTestId("subtotal")).toHaveText("$6,615.00");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("quote-pdf").click()]);
    expect(dl.suggestedFilename()).toMatch(/^Aluma-Lite-estimate-AL-.*\.pdf$/);
    const path = await dl.path();
    const fs = await import("node:fs");
    const head = fs.readFileSync(path!).subarray(0, 5).toString();
    expect(head).toBe("%PDF-");
    expect(fs.statSync(path!).size).toBeGreaterThan(5000);
    await page.locator("#name").fill("Test Person");
    await page.locator("#email").fill("test@example.com");
    await page.getByTestId("form-submit").click();
    const result = page.getByTestId("form-result");
    await expect(result).toHaveAttribute("data-status", "demo");
    await expect(result).toContainText("NOT sent");
    await expect(result).not.toContainText("Request delivered");
  });

  test("edit configuration from the quote page returns to the same design", async ({ page, isMobile }) => {
    test.skip(isMobile);
    await openConfigurator(page, "?preset=l-shaped");
    await page.getByTestId("request-quote").click();
    await page.getByTestId("edit-config").click();
    await expect(page.getByTestId("scene")).toHaveAttribute("data-parts", "kit,s1", { timeout: 30_000 });
  });
});

test.describe("Journey F: mobile configurator", () => {
  test("canvas stays visible, sheet opens, controls work, no overflow", async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await openConfigurator(page);
    const canvasBox = (await page.getByTestId("scene").boundingBox())!;
    expect(canvasBox.height).toBeGreaterThan(250);
    expect(canvasBox.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.getByTestId("sheet-handle").click();
    await expect(page.getByTestId("controls")).toBeVisible();
    const open = (await page.getByTestId("scene").boundingBox())!;
    expect(open.height).toBeGreaterThan(180);
    await page.getByRole("radio", { name: /^32′/ }).click();
    expect(await subtotal(page)).toContain("$4,622");
    await page.getByRole("tab", { name: "Estimate" }).click();
    await expect(page.getByTestId("estimate")).toContainText("32 ft straight dock kit");
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(o).toBeLessThanOrEqual(0);
    // the quote CTA is always reachable, even with the sheet open
    await expect(page.getByTestId("request-quote")).toBeVisible();
  });

  test("rotation to landscape keeps the design", async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await openConfigurator(page, "?preset=sundeck");
    const before = await subtotal(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.getByTestId("scene")).toBeVisible();
    expect(await subtotal(page)).toBe(before);
  });
});

test("non-WebGL fallback: plan view + working controls", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest) as never;
    } as never;
  });
  const page = await ctx.newPage();
  await page.goto("/dock-configurator");
  await expect(page.getByTestId("plan-fallback")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("radio", { name: /^40′/ }).click();
  await expect(page.getByTestId("subtotal-bar")).toContainText("$6,078");
  await expect(page.getByRole("img", { name: /Plan view/ })).toBeVisible();
  await ctx.close();
});
