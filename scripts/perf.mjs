import { chromium } from "@playwright/test";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const [name, w, h, mobile] of [["desktop", 1440, 900, false], ["mobile", 390, 844, true]]) {
  for (const path of ["/", "/docks", "/dock-configurator", "/gallery"]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__m = { cls: 0, lcp: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__m.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => { const e = l.getEntries().at(-1); window.__m.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto("http://localhost:3100" + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
      const res = performance.getEntriesByType("resource");
      const js = res.filter((e) => e.name.includes("/_next/static") && e.name.endsWith(".js")).reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0);
      return { fcp: Math.round(fcp), lcp: Math.round(window.__m.lcp), cls: +window.__m.cls.toFixed(3), domReady: Math.round(nav.domContentLoadedEventEnd), jsKB: Math.round(js / 1024) };
    });
    console.log(name.padEnd(8), path.padEnd(20), JSON.stringify(r));
    await ctx.close();
  }
}
await browser.close();
