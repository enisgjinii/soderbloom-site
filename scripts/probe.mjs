// Usage: node scripts/probe.mjs <url> '<js expression>' [width height]
import { chromium } from "@playwright/test";
const [url, expr, w = "1440", h = "900"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: +w, height: +h } })).newPage();
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(3000);
console.log(JSON.stringify(await page.evaluate(expr), null, 1));
await browser.close();
