"use client";

import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { SERIES, type SeriesId } from "@/data/catalog";

/** Shared, cached materials & procedural textures. Nothing here is rebuilt on a config change. */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const texCache = new Map<string, THREE.CanvasTexture>();
const matCache = new Map<string, THREE.Material>();

function makeTexture(series: SeriesId, hex: string): THREE.CanvasTexture {
  const size = 512;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const g = cv.getContext("2d")!;
  const r = rng(series.length * 977 + hex.length * 31);
  g.fillStyle = hex;
  g.fillRect(0, 0, size, size);

  const pixels = g.getImageData(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const groove = y % 64;
    const plank = Math.floor(y / 64);
    for (let x = 0; x < size; x++) {
      const grain = Math.sin(y * 1.8 + Math.sin(x * Math.PI / 128 + y * 0.15) * 1.5);
      const speckle = (r() - 0.5) * 11;
      const detail = series === "wood"
        ? grain * 3 + (plank % 3 - 1) * 3 + (groove < 2 ? -11 : groove === 2 ? 5 : 0)
        : 0;
      const i = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) pixels.data[i + c] += speckle + detail;
    }
  }
  g.putImageData(pixels, 0, 0);

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function useDeckMaterial(series: SeriesId, colorId: string): THREE.MeshStandardMaterial {
  const grain = useTexture("/models/dock/wood-grain-normal.jpg");
  const hex = SERIES[series].deckColors.find((c) => c.id === colorId)?.hex ?? SERIES[series].deckColors[0]!.hex;
  const key = `deck:${series}:${hex}`;
  let m = matCache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    let t = texCache.get(key);
    if (!t) {
      t = makeTexture(series, hex);
      texCache.set(key, t);
    }
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.anisotropy = 8;
    grain.repeat.set(2, 2);
    grain.needsUpdate = true;
    m = new THREE.MeshStandardMaterial({
      map: t,
      ...(series === "wood" && { normalMap: grain, normalScale: new THREE.Vector2(0.26, 0.26) }),
      roughness: series === "wood" ? 0.58 : 0.64,
    });
    matCache.set(key, m);
  }
  return m;
}

export function deckSwatchHex(series: SeriesId, colorId: string) {
  return SERIES[series].deckColors.find((c) => c.id === colorId)?.hex ?? SERIES[series].deckColors[0]!.hex;
}

function cached<T extends THREE.Material>(key: string, make: () => T): T {
  let m = matCache.get(key) as T | undefined;
  if (!m) {
    m = make();
    matCache.set(key, m);
  }
  return m;
}

export const aluminum = () => cached("al", () => new THREE.MeshStandardMaterial({ color: "#bfc6c8", metalness: 0.76, roughness: 0.32 }));
export const aluminumDark = () => cached("al-dark", () => new THREE.MeshStandardMaterial({ color: "#a4aaad", metalness: 0.7, roughness: 0.39 }));
export const rubber = () => cached("rubber", () => new THREE.MeshStandardMaterial({ color: "#242629", roughness: 0.68, metalness: 0 }));
export const hub = () => cached("hub", () => new THREE.MeshStandardMaterial({ color: "#8d9499", metalness: 0.8, roughness: 0.4 }));
export const capMat = () => cached("cap", () => new THREE.MeshStandardMaterial({ color: "#14181b", roughness: 0.6 }));

/** Tileable, low swell water normals shared by the lake render paths. */
let waterNormal: THREE.CanvasTexture | null = null;
export function waterNormalMap(): THREE.CanvasTexture {
  if (waterNormal) return waterNormal;
  const size = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const g = cv.getContext("2d")!;
  const img = g.createImageData(size, size);
  const hgt = (x: number, y: number) => {
    const u = (x / size) * Math.PI * 2;
    const v = (y / size) * Math.PI * 2;
    return Math.sin(u * 2 + Math.sin(v * 2) * 0.55) * 0.52
      + Math.sin(v * 3 + Math.sin(u) * 0.4) * 0.3
      + Math.sin((u - v) * 4) * 0.18;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = hgt(x + 1, y) - hgt(x - 1, y);
      const dy = hgt(x, y + 1) - hgt(x, y - 1);
      const i = (y * size + x) * 4;
      img.data[i] = 128 - dx * 42;
      img.data[i + 1] = 128 - dy * 42;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  waterNormal = new THREE.CanvasTexture(cv);
  waterNormal.wrapS = waterNormal.wrapT = THREE.RepeatWrapping;
  waterNormal.repeat.set(12, 12);
  return waterNormal;
}
