import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  "/", "/docks", "/docks/16-ft-aluminum-dock-kit", "/accessories", "/accessories/aluminum-bench", "/ice-houses", "/ice-houses/6x10",
  "/prop-repair", "/dealers", "/tube-lights", "/gallery", "/about", "/contact", "/quote", "/faq", "/shipping", "/privacy", "/terms",
];

async function noOverflow(page: Page) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(o, "horizontal overflow").toBeLessThanOrEqual(0);
}

test.describe("Journey A/G: site routes", () => {
  for (const path of ROUTES) {
    test(`route ${path} renders with one h1, no overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).toBeVisible();
      await noOverflow(page);
      expect(errors).toEqual([]);
    });
  }

  test("home: primary CTAs and nav reach real destinations", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(page.getByTestId("demo-banner")).toContainText("concept demo");
    await page.getByTestId("hero-build").click();
    await expect(page).toHaveURL(/dock-configurator/);
    await page.goto("/");
    if (isMobile) {
      await page.getByTestId("menu-open").click();
      await expect(page.getByTestId("mobile-menu")).toBeVisible();
      await page.getByRole("dialog").getByRole("link", { name: "Dealers" }).click();
    } else {
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Dealers" }).click();
    }
    await expect(page).toHaveURL(/\/dealers/);
  });

  test("mobile menu opens, closes with Escape and button", async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await page.goto("/");
    await page.getByTestId("menu-open").click();
    await expect(page.getByTestId("mobile-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("mobile-menu")).toBeHidden();
    await page.getByTestId("menu-open").click();
    await page.getByTestId("menu-close").click();
    await expect(page.getByTestId("mobile-menu")).toBeHidden();
  });

  test("404 page is useful", async ({ page }) => {
    const res = await page.goto("/definitely-not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("isn’t on this dock");
    await expect(page.getByRole("link", { name: "Build your dock" }).first()).toBeVisible();
    const bad = await page.goto("/docks/13-ft-aluminum-dock-kit");
    expect(bad?.status()).toBe(404);
  });

  test("theme toggle switches data-theme", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).click();
    const t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    expect(["dark", "light"]).toContain(t);
  });

  test("accessories: category filter and search", async ({ page }) => {
    await page.goto("/accessories");
    const total = await page.getByTestId("acc-card").count();
    expect(total).toBe(18);
    await page.getByTestId("filter-wheels").click();
    await expect(page.getByTestId("acc-card")).toHaveCount(2);
    await page.getByTestId("filter-all").click();
    await page.getByLabel("Search accessories").fill("ladder");
    await expect(page.getByTestId("acc-card")).toHaveCount(1);
    await page.getByLabel("Search accessories").fill("zzzz");
    await expect(page.getByText("Nothing matches")).toBeVisible();
  });

  test("dealers: search by name, filter by state, call/directions links", async ({ page }) => {
    await page.goto("/dealers");
    await expect(page.getByTestId("dealer-card")).toHaveCount(21);
    await page.getByTestId("dealer-search").fill("duluth");
    await expect(page.getByTestId("dealer-card")).toHaveCount(1);
    const card = page.getByTestId("dealer-card").first();
    await expect(card.getByRole("link", { name: /\(218\) 348-3625/ })).toHaveAttribute("href", "tel:+12183483625");
    await expect(card.getByRole("link", { name: /Directions/ })).toHaveAttribute("href", /google\.com\/maps/);
    await page.getByTestId("dealer-search").fill("");
    await page.getByTestId("dealer-state").selectOption("ND");
    await expect(page.getByTestId("dealer-card")).toHaveCount(4);
    await page.getByTestId("dealer-search").fill("nonexistent");
    await expect(page.getByText("No dealers match")).toBeVisible();
  });

  test("gallery: filter and lightbox", async ({ page }) => {
    await page.goto("/gallery");
    const all = await page.getByTestId("gallery-item").count();
    expect(all).toBeGreaterThan(40);
    await page.getByTestId("gallery-filter-interiors").click();
    const n = await page.getByTestId("gallery-item").count();
    expect(n).toBeLessThan(all);
    await page.getByTestId("gallery-item").first().click();
    await expect(page.getByTestId("lightbox")).toBeVisible();
    await page.getByRole("button", { name: "Next photo" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("lightbox")).toBeHidden();
  });

  test("ice houses: table links to model detail, inquiry carries the model", async ({ page }) => {
    await page.goto("/ice-houses");
    await expect(page.getByTestId("ice-model")).toHaveCount(11);
    await page.getByTestId("ice-model").nth(2).click();
    await expect(page).toHaveURL(/ice-houses\/6x10/);
    await expect(page.getByText("$8,576").first()).toBeVisible();
    await page.getByTestId("ice-inquire").click();
    await expect(page.locator("#message")).toHaveValue(/6×10/);
    await expect(page.locator("#topic")).toHaveValue("ice-house");
  });

  test("prop repair shows verified prices", async ({ page }) => {
    await page.goto("/prop-repair");
    await expect(page.getByText("$450").first()).toBeVisible();
    await expect(page.getByRole("table").first()).toContainText("$35.00");
  });

  test("faq accordion toggles", async ({ page }) => {
    await page.goto("/faq");
    const first = page.locator("details").first();
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");
  });
});

test.describe("contact + quote forms", () => {
  test("contact form validates, then reports demo mode honestly", async ({ page }) => {
    await page.goto("/contact");
    await page.getByTestId("form-submit").click();
    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    await page.locator("#name").fill("Test Person");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#message").fill("Interested in a 24 ft dock for my cabin.");
    await page.getByTestId("form-submit").click();
    const result = page.getByTestId("form-result");
    await expect(result).toBeVisible();
    await expect(result).toHaveAttribute("data-status", "demo");
    await expect(result).toContainText("not sent");
    await expect(result).not.toContainText("delivered");
  });

  test("api rejects bad payloads and ignores client-supplied totals", async ({ request }) => {
    const bad = await request.post("/api/contact", { data: { name: "x" } });
    expect(bad.status()).toBe(422);
    const base = { name: "Test Person", email: "t@example.com", topic: "dock", website: "" };
    const code = Buffer.from(JSON.stringify({ v: 1, s: "wood", c: "cedar", l: 16, x: [], a: [], h: [], n: 1 })).toString("base64url");
    const ok = await request.post("/api/quote", { data: { ...base, code, total: 1, subtotal: 1 } });
    expect(ok.status()).toBe(200);
    const j = await ok.json();
    expect(j.status).toBe("demo");
    expect(j.quote.subtotal).toBe(231100);
    const honeypot = await request.post("/api/quote", { data: { ...base, code, website: "spam.example" } });
    expect(honeypot.status()).toBe(422);
    const tampered = await request.post("/api/quote", { data: { ...base, code: Buffer.from(JSON.stringify({ v: 1, s: "wood", c: "cedar", l: 24, x: [["s1", "SUNDECK", "kit", "shore"]], a: [], h: [], n: 2 })).toString("base64url") } });
    expect(tampered.status()).toBe(422);
  });
});

test.describe("motion", () => {
  test("GSAP reveals finish: nothing is left invisible after scrolling the home page", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.dataset.motion === "ready"); // reveal observers attached
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 90));
      }
    });
    await page.waitForTimeout(2500);
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal], [data-stagger] > *")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).map((e) => e.textContent?.slice(0, 30)));
    expect(hidden).toEqual([]);
  });

  test("inner pages: headings and CTA titles are never left hidden (scroll down fast, then back up)", async ({ page }) => {
    for (const path of ["/about", "/prop-repair", "/accessories", "/tube-lights"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.documentElement.dataset.motion === "ready");
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 70));
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      await page.waitForTimeout(2200);
      const hidden = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2, main .lead, [data-reveal]")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).map((e) => e.textContent?.slice(0, 30)));
      expect(hidden, path).toEqual([]);
    }
  });

  test("anime.js counters end on the real values", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.dataset.motion === "ready");
    await page.getByLabel("At a glance").scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    await expect(page.getByLabel("At a glance")).toContainText("21");
    await expect(page.getByLabel("At a glance")).toContainText("64 ft");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("content is fully visible with no animation", async ({ page }) => {
    await page.goto("/");
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal], [data-hero], .word")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
  });
});
