import { chromium } from "@playwright/test";
import fs from "node:fs";
const pages = process.argv.slice(2);
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
for (const path of pages) {
  await p.goto("http://localhost:3100" + path, { waitUntil: "networkidle" });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 70)); } scrollTo({ top: 0, behavior: "instant" }); });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `/private/tmp/claude-501/i${path.replace(/\//g, "_")}.png`, fullPage: true });
}
await b.close();
