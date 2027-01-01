/** The sums behind a map you can walk around in: where the view is, how far it may go, how it flies. No drawing here, so all of it can be tested. */

/** screen = world × z + (x, y) */
export interface View { x: number; y: number; z: number }
export interface Box { left: number; top: number; right: number; bottom: number }
/** How far the view may go: the zoom, and the part of the world that has to stay in sight. */
export interface Limits { min: number; max: number; box: Box }

export const widthOf = (b: Box): number => b.right - b.left;
export const heightOf = (b: Box): number => b.bottom - b.top;
const between = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** The view that shows a point of the world in the middle of the frame. */
export const lookAt = (x: number, y: number, z: number, frame: Box): View => ({ x: (frame.left + frame.right) / 2 - x * z, y: (frame.top + frame.bottom) / 2 - y * z, z });
/** The view that shows a whole box, as large as `max` allows. */
export function fitView(box: Box, frame: Box, max = Infinity): View {
  const z = Math.min(max, widthOf(frame) / widthOf(box), heightOf(frame) / heightOf(box));
  return lookAt((box.left + box.right) / 2, (box.top + box.bottom) / 2, z, frame);
}
/** Zooms so that what lies under a point of the screen stays there. */
export const zoomAbout = (v: View, sx: number, sy: number, z: number): View => ({ x: sx - ((sx - v.x) / v.z) * z, y: sy - ((sy - v.y) / v.z) * z, z });

export type Range = [lo: number, hi: number];
/** Where x and y may be at this zoom. Something smaller than the frame sits in its middle. */
export function ranges({ box }: Limits, z: number, frame: Box): { x: Range; y: Range } {
  const axis = (a: number, b: number, from: number, to: number): Range => {
    const spare = to - from - (b - a) * z;
    return spare >= 0 ? [from + spare / 2 - a * z, from + spare / 2 - a * z] : [to - b * z, from - a * z];
  };
  return { x: axis(box.left, box.right, frame.left, frame.right), y: axis(box.top, box.bottom, frame.top, frame.bottom) };
}
export function keepInside(v: View, limits: Limits, frame: Box): View {
  const middle = { x: (frame.left + frame.right) / 2, y: (frame.top + frame.bottom) / 2 };
  const at = zoomAbout(v, middle.x, middle.y, between(v.z, limits.min, limits.max)), r = ranges(limits, at.z, frame);
  return { x: between(at.x, ...r.x), y: between(at.y, ...r.y), z: at.z };
}

/** Past the edge everything follows more and more slowly, like a rubber band. `size`: of the frame, in px. */
export function rubber(value: number, [lo, hi]: Range, size: number): number {
  const past = value < lo ? lo - value : value > hi ? value - hi : 0;
  if (!past) return value;
  const give = (1 - 1 / ((past * 0.55) / size + 1)) * size;
  return value < lo ? lo - give : hi + give;
}
/** The way back: where the finger has to be for the band to stand here. */
export function unrubber(value: number, [lo, hi]: Range, size: number): number {
  const give = value < lo ? lo - value : value > hi ? value - hi : 0;
  if (!give) return value;
  const past = ((1 / (1 - Math.min(0.98, give / size)) - 1) * size) / 0.55;
  return value < lo ? lo - past : hi + past;
}
/** The same for the zoom. */
export const rubberZoom = (z: number, min: number, max: number): number => (z < min ? min * (z / min) ** 0.35 : z > max ? max * (z / max) ** 0.35 : z);

export interface Rolling { at: number; speed: number }
/** One frame of rolling on after letting go. Past the edge a spring pulls it back. `speed` in px per ms. */
export function roll({ at, speed }: Rolling, [lo, hi]: Range, ms: number): Rolling {
  const edge = at < lo ? lo : at > hi ? hi : null;
  if (edge === null) { const next = speed * 0.9965 ** ms; return { at: at + ((speed + next) / 2) * ms, speed: next }; }
  // Critically damped, in small steps so a slow frame can't make it swing.
  let x = at - edge, v = speed;
  for (let left = ms; left > 0; left -= 4) { const dt = Math.min(4, left); v += (-0.00022 * x - 0.03 * v) * dt; x += v * dt; }
  return { at: edge + x, speed: v };
}
/** Stands still, inside its range. */
export const atRest = ({ at, speed }: Rolling, [lo, hi]: Range): boolean => Math.abs(speed) < 0.012 && at > lo - 0.4 && at < hi + 0.4;

/**
 * The way from one view to another: out, across and in again, so it never feels like a jump (van Wijk and Nuij, 2003).
 * `at(0)` is the start and `at(1)` the goal, both exactly. `ms` is longer the further it goes, within reason.
 */
export function flight(from: View, to: View, frame: Box): { ms: number; at: (t: number) => View } {
  const RHO = 1.3, size = Math.max(1, Math.min(widthOf(frame), heightOf(frame)));
  const cx = (frame.left + frame.right) / 2, cy = (frame.top + frame.bottom) / 2;
  const point = (v: View) => [(cx - v.x) / v.z, (cy - v.y) / v.z] as const;
  const [x0, y0] = point(from), [x1, y1] = point(to), w0 = size / from.z, w1 = size / to.z, far = Math.hypot(x1 - x0, y1 - y0);
  const near = far < 1e-6 * w0 || far < 1e-6;
  const b = (w: number, sign: number) => (w1 * w1 - w0 * w0 + sign * RHO ** 4 * far * far) / (2 * w * RHO * RHO * far);
  const r = (n: number) => Math.log(Math.sqrt(n * n + 1) - n);
  const r0 = near ? 0 : r(b(w0, 1)), length = near ? Math.abs(Math.log(w1 / w0)) / RHO : (r(b(w1, -1)) - r0) / RHO;
  const at = (t: number): View => {
    if (t <= 0) return from;
    if (t >= 1) return to;
    const s = t * length;
    if (near) return lookAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, size / (w0 * Math.exp(Math.sign(w1 - w0) * RHO * s)), frame);
    const along = (w0 / (RHO * RHO * far)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));
    return lookAt(x0 + along * (x1 - x0), y0 + along * (y1 - y0), size / ((w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0)), frame);
  };
  return { ms: between(260 + length * 170, 300, 900), at };
}
/** How far what lies under a point of the screen still has to go, in px, on the way from one view to another. */
export const leftToGo = (v: View, to: View, x: number, y: number): number => Math.hypot(((x - v.x) / v.z) * to.z + to.x - x, ((y - v.y) / v.z) * to.z + to.y - y);
/** Starts and lands softly. */
export const soft = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
