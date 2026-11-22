/** Scene constants. 1 three.js unit = 1 foot. Water surface is y = 0. */
export const WATER_Y = 0;
export const DECK_Y = 1.25; // top of decking above the water
export const DECK_T = 1.5 / 12; // SunWalk Wood panel thickness
export const POLE_TOP = DECK_Y + 0.27;

/** Ground / lake-bed height as a function of distance out from the shore (x). */
export function groundY(x: number): number {
  if (x >= 0) return Math.max(-9, -0.1 - 0.14 * x);
  const a = -x;
  if (a < 20) return 0.06 * a;
  return Math.min(3.4, 1.2 + 0.1 * (a - 20));
}

/** Angle (about +Y) that rotates local +x onto plan direction (dx, dz). Local +z then maps to the walker's right. */
export const yawOf = (dir: [number, number]) => Math.atan2(-dir[1], dir[0]);

/** Shoreline wobble: straight near the dock (|z| small), meandering farther out. */
export function shoreOffset(z: number): number {
  const wob = 5 * Math.sin(z * 0.043) + 3 * Math.sin(z * 0.113 + 1.3) + 1.5 * Math.sin(z * 0.27);
  return wob * Math.min(1, Math.max(0, (Math.abs(z) - 14) / 40));
}
/** Ground height at a world point (uses the curved shoreline). */
export const terrainY = (x: number, z: number) => groundY(x - shoreOffset(z));
/** Cheap deterministic value noise in [0,1]. */
export function noise2(x: number, z: number): number {
  const v = Math.sin(x * 0.31 + Math.sin(z * 0.17) * 2.1) * 0.5 + Math.sin(z * 0.23 + Math.sin(x * 0.11) * 1.7) * 0.3 + Math.sin((x + z) * 0.6) * 0.2;
  return v * 0.5 + 0.5;
}
