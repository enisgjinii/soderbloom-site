// Renders real stills of the 3D configurator scene into public/renders/*.jpg.
import { chromium } from "@playwright/test";
import fs from "node:fs";
const origin = process.env.DOCK_RENDER_ORIGIN ?? "http://localhost:3100";
const sceneAssets = [
  "/models/dock/panels/wood.glb",
  "/models/dock/hardware/roll-in-wheel.glb",
  "/models/dock/hardware/post-saddle.glb",
  "/models/dock/hardware/cast-cleat.glb",
  "/models/dock/hardware/hex-bolt.glb",
  "/models/dock/scene/norway-spruce.glb",
  "/models/dock/scene/common-reed.glb",
  "/models/dock/scene/basis/basis_transcoder.wasm",
  "/models/dock/wood-grain-normal.jpg",
  "/models/dock/radkow-lake-1k.hdr",
  "/models/dock/shore-ground.jpg",
  "/models/dock/shore-rocks/rock_moss_set_01.bin",
  "/models/dock/shore-rocks/textures/rock_moss_set_01_diff_1k.jpg",
  "/models/dock/shore-rocks/textures/rock_moss_set_01_nor_gl_1k.jpg",
  "/models/dock/shore-rocks/textures/rock_moss_set_01_rough_1k.jpg",
];
const jobs = [
  ...["straight-16", "straight-32", "l-shaped", "sundeck", "ramp-accessories"].map((id) => ({ name: id, url: `?preset=${id}` })),
  ...[8, 24, 40, 48, 56, 64].map((l) => ({ name: `kit-${l}`, url: "", len: l })),
];
jobs.push({ name: "kit-16", url: "?preset=straight-16" }, { name: "kit-32", url: "?preset=straight-32" });
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
for (const j of jobs) {
  const p = await ctx.newPage();
  await p.addInitScript(() => localStorage.clear());
  await p.goto(`${origin}/dock-configurator${j.url}`);
  const canvas = p.getByTestId("scene").locator("canvas");
  await canvas.waitFor();
  await p.locator('[data-testid="configurator"][data-ready="true"]').waitFor();
  await p.waitForFunction((assets) => assets.every((path) => performance.getEntriesByName(new URL(path, location.origin).href).length > 0), sceneAssets);
  await p.waitForLoadState("networkidle");
  if (j.len) await p.getByRole("radio", { name: new RegExp(`^${j.len}′`) }).click();
  await p.getByRole("button", { name: "Hide dimensions" }).click();
  const canoe = p.getByRole("button", { name: "Hide scale canoe" });
  if (await canoe.isVisible()) await canoe.click();
  const data = await canvas.evaluate((element) => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(element.toDataURL("image/jpeg", 0.9))));
  }));
  fs.writeFileSync(`public/renders/${j.name}.jpg`, Buffer.from(data.split(",")[1], "base64"));
  console.log(j.name);
  await p.close();
}
await b.close();
