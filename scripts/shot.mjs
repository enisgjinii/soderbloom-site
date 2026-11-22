// Usage: node scripts/shot.mjs <url> <out.png> [width] [height] [--actions='js'] [--wait=ms]
import { chromium } from "@playwright/test";
const [url, out, w = "1440", h = "900", ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split(/=(.*)/s)));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: +w < 700, isMobile: +w < 700 });
const page = await ctx.newPage();
const errs = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errs.push(`[${m.type()}] ${m.text().slice(0, 300)}`); });
page.on("pageerror", (e) => errs.push(`[pageerror] ${e.message.slice(0, 300)}`));
await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => errs.push("goto: " + e.message));
await page.waitForTimeout(+(opt.wait ?? 3500));
if (opt.actions) { await page.evaluate(opt.actions); await page.waitForTimeout(1800); }
await page.screenshot({ path: out });
console.log(errs.length ? errs.join("\n") : "no console errors");
await browser.close();
