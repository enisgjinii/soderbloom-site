import { chromium } from "@playwright/test";
const [url, prefix, w = "1440"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: +w, height: 900 } })).newPage();
await p.goto(url, { waitUntil: "networkidle" });
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
await p.waitForTimeout(1200);
const H = await p.evaluate(() => document.body.scrollHeight);
let i = 0;
for (let y = 0; y < H; y += 1500) { await p.screenshot({ path: `${prefix}-${i++}.png`, fullPage: true, clip: { x: 0, y, width: +w, height: Math.min(1500, H - y) } }); }
console.log(H, i);
await b.close();
