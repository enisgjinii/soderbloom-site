import { chromium, devices } from "@playwright/test";
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices["Pixel 7"], viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
await p.goto("http://localhost:3100/about", { waitUntil: "networkidle" });
const res = {};
res.h = await p.evaluate(() => [document.body.scrollHeight, innerHeight, scrollY]);
for (const step of [500]) {
  await p.evaluate(async (st) => { for (let y = 0; y < document.body.scrollHeight; y += st) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 70)); } window.scrollTo({ top: 0, behavior: "instant" }); }, step);
  await p.waitForTimeout(2200);
  res["after" + step] = await p.evaluate(() => [scrollY, [...document.querySelectorAll("[data-reveal], main h2")].map((e) => getComputedStyle(e).opacity)]);
}
console.log(JSON.stringify(res));
await b.close();
