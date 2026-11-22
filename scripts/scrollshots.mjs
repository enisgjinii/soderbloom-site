import { chromium } from "@playwright/test";
const [url, prefix, w = "1440", h = "900", ...ys] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await (await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 700, hasTouch: +w < 700 })).newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
await p.goto(url, { waitUntil: "networkidle" });
await p.waitForTimeout(2000);
for (const y of ys) {
  const target = y.endsWith("vh") ? (parseFloat(y) / 100) * +h : +y;
  await p.evaluate(async (t) => { const steps = 12; const start = scrollY; for (let i = 1; i <= steps; i++) { scrollTo(0, start + ((t - start) * i) / steps); await new Promise((r) => setTimeout(r, 60)); } }, target);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `${prefix}-${y}.png` });
}
console.log(errs.length ? errs.join("\n") : "no errors");
await b.close();
