import { chromium } from "@playwright/test";
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
await p.goto("http://localhost:3100/dock-configurator?preset=l-shaped", { waitUntil: "networkidle" });
await p.waitForTimeout(5000);
const tests = { "noenv": (d) => { d.scene.environment = null; }, "nosun": (d) => { d.scene.traverse((o) => { if (o.isDirectionalLight) o.intensity = 0; }); }, "nohemi": (d) => { d.scene.traverse((o) => { if (o.isHemisphereLight) o.intensity = 0; }); } };
for (const [n, fn] of Object.entries(tests)) {
  await p.evaluate(`(${fn.toString()})(window.__dbg); window.__dbg.invalidate()`);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `/private/tmp/claude-501/e-${n}.png`, clip: { x: 0, y: 300, width: 700, height: 400 } });
}
await b.close();
