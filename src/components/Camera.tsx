import { useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { atRest, flight, keepInside, leftToGo, ranges, roll, rubber, rubberZoom, soft, unrubber, widthOf, heightOf, zoomAbout, type Box, type Limits, type View } from '../camera.ts';
import { motion as timing } from '../tokens.ts';

export interface CameraOptions {
  /** Called on every frame. Move things here directly; rendering again would be too slow. */
  draw: (view: View) => void;
  /** The free part of the surface in px, for example without a header and a panel that lie on it. */
  frame: () => Box;
  limits: (view: View) => Limits;
  /** Let go while pulled well past the left or right edge. Return true if that leads somewhere, for example to a neighbour. */
  onSide?: (side: 'left' | 'right') => boolean;
  /** It came to a stop. */
  onRest?: (view: View) => void;
}
export interface Camera {
  readonly view: View;
  /** True while a finger, a flight or momentum moves it. */
  readonly moving: boolean;
  jump: (view: View) => void;
  /** Resolves to false if something else took over on the way. */
  fly: (view: View) => Promise<boolean>;
  zoomBy: (factor: number) => void;
  stop: () => void;
}

/** A flight lands so softly that the last bit of it, this many px, looks like standing still. */
const THERE = 12;

/** Everything that moves by itself: flights, momentum, springs. */
class Body implements Camera {
  view: View = { x: 0, y: 0, z: 1 };
  moving = false;
  now!: CameraOptions;
  still = false;
  private frameId = 0;
  private giveUp: (() => void) | null = null;
  private arrive: { to: View; done: () => void } | null = null;
  private readonly surface: RefObject<HTMLElement | null>;
  constructor(surface: RefObject<HTMLElement | null>) { this.surface = surface; }

  use(options: CameraOptions, still: boolean) { this.now = options; this.still = still; }
  show(next: View) { this.view = next; this.now.draw(next); }
  stop = () => { cancelAnimationFrame(this.frameId); this.moving = false; const g = this.giveUp; this.giveUp = this.arrive = null; g?.(); };
  catching() { this.moving = true; }
  private rest() { this.moving = false; this.now.onRest?.(this.view); }
  jump = (next: View) => { this.stop(); this.show(next); };
  fly = (to: View) => new Promise<boolean>(done => {
    this.stop();
    if (this.still) {
      this.show(to); this.rest(); done(true);
      this.surface.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], timing.fast);
      return;
    }
    const way = flight(this.view, to, this.now.frame()), start = performance.now();
    this.moving = true;
    this.giveUp = () => done(false);
    this.arrive = { to, done: () => { cancelAnimationFrame(this.frameId); this.giveUp = this.arrive = null; this.show(to); this.rest(); done(true); } };
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - start) / way.ms));
      if (t === 1) { this.arrive?.done(); return; }
      this.show(way.at(soft(t)));
      this.frameId = requestAnimationFrame(step);
    };
    this.frameId = requestAnimationFrame(step);
  });
  /** A finger comes down here. If a flight is as good as over, it is over, and the tap counts. */
  landUnder(x: number, y: number) { if (this.arrive && leftToGo(this.view, this.arrive.to, x, y) < THERE) this.arrive.done(); }
  /** Rolls on after letting go, and springs back from beyond an edge. `mid`: the point a pinch was about. */
  coast(vx: number, vy: number, mid?: { x: number; y: number }) {
    this.stop();
    const { view } = this, l = this.now.limits(view), f = this.now.frame();
    if (view.z < l.min || view.z > l.max) {
      const z = Math.min(l.max, Math.max(l.min, view.z)), at = mid ?? { x: (f.left + f.right) / 2, y: (f.top + f.bottom) / 2 };
      void this.fly(keepInside(zoomAbout(view, at.x, at.y, z), l, f));
      return;
    }
    const r = ranges(l, view.z, f);
    if (this.still) { this.show(keepInside(view, l, f)); this.rest(); return; }
    let x = { at: view.x, speed: vx }, y = { at: view.y, speed: vy }, last = performance.now();
    this.moving = true;
    const step = (time: number) => {
      const ms = Math.min(48, Math.max(0, time - last));
      last = time;
      x = roll(x, r.x, ms); y = roll(y, r.y, ms);
      this.show({ ...view, x: x.at, y: y.at });
      if (atRest(x, r.x) && atRest(y, r.y)) this.rest(); else this.frameId = requestAnimationFrame(step);
    };
    this.frameId = requestAnimationFrame(step);
  }
  zoomBy = (factor: number) => {
    const { view } = this, l = this.now.limits(view), f = this.now.frame();
    const to = zoomAbout(view, (f.left + f.right) / 2, (f.top + f.bottom) / 2, Math.min(l.max, Math.max(l.min, view.z * factor)));
    void this.fly(keepInside(to, this.now.limits(to), f));
  };
}

/** Moves a view over a large drawing: drag, pinch, wheel, momentum, soft edges and flights. The surface needs `touch-action: none`. */
export function useCamera(surface: RefObject<HTMLElement | null>, options: CameraOptions): Camera {
  const reduced = useReducedMotion() ?? false;
  const [camera] = useState(() => new Body(surface));
  useLayoutEffect(() => camera.use(options, reduced));

  useEffect(() => {
    const el = surface.current;
    if (!el) return;
    const at = new Map<number, { x: number; y: number }>();
    /** What a drag or pinch is measured from. */
    let base: { x: number; y: number; view: View; apart: number } | null = null;
    let dragging = false, swallow = false, pinched = false, trail: { t: number; x: number; y: number }[] = [], tap = { t: 0, x: 0, y: 0 }, wheelEnd: ReturnType<typeof setTimeout> | undefined;
    const middle = () => { const all = [...at.values()]; const x = all.reduce((s, p) => s + p.x, 0) / all.length, y = all.reduce((s, p) => s + p.y, 0) / all.length; return { x, y, apart: all.length > 1 ? Math.max(24, Math.hypot(all[0]!.x - all[1]!.x, all[0]!.y - all[1]!.y)) : 0 }; };
    /** Starts measuring again whenever a finger is added or lifted. */
    const rebase = () => {
      if (!at.size) { base = null; return; }
      const { limits, frame } = camera.now, v = camera.view, r = ranges(limits(v), v.z, frame()), f = frame();
      base = { ...middle(), view: { ...v, x: unrubber(v.x, r.x, widthOf(f)), y: unrubber(v.y, r.y, heightOf(f)) } };
      trail = [];
    };
    /** Read once per touch: asking on every move would make the browser lay out the page every time. */
    let corner = { left: 0, top: 0 };
    const place = (e: PointerEvent | WheelEvent) => { if (!at.size) corner = el.getBoundingClientRect(); return { x: e.clientX - corner.left, y: e.clientY - corner.top }; };
    const down = (e: PointerEvent) => {
      if (e.button || at.size > 1 || (e.target as Element).closest?.('[data-no-pan]')) return;
      // A finger on a rolling map catches it. That isn't a tap, unless what it touches has practically arrived.
      if (!at.size) { const p = place(e); camera.landUnder(p.x, p.y); swallow = camera.moving; dragging = camera.moving; pinched = false; }
      camera.stop();
      at.set(e.pointerId, place(e));
      if (at.size > 1) { dragging = true; pinched = true; for (const id of at.keys()) el.setPointerCapture(id); }
      rebase();
    };
    const move = (e: PointerEvent) => {
      if (!base || !at.has(e.pointerId)) return;
      at.set(e.pointerId, place(e));
      const m = middle(), dx = m.x - base.x, dy = m.y - base.y;
      if (!dragging) { if (Math.hypot(dx, dy) < 7) return; dragging = true; el.setPointerCapture(e.pointerId); }
      swallow = true;
      camera.catching();
      trail = [...trail.filter(p => e.timeStamp - p.t < 90), { t: e.timeStamp, ...m }];
      const { limits, frame } = camera.now, f = frame(), l = limits(camera.view);
      if (base.apart) {
        const z = rubberZoom(base.view.z * (m.apart / base.apart), l.min, l.max);
        camera.show({ x: m.x - ((base.x - base.view.x) / base.view.z) * z, y: m.y - ((base.y - base.view.y) / base.view.z) * z, z });
      } else {
        const r = ranges(l, base.view.z, f);
        camera.show({ z: base.view.z, x: rubber(base.view.x + dx, r.x, widthOf(f)), y: rubber(base.view.y + dy, r.y, heightOf(f)) });
      }
    };
    const up = (e: PointerEvent) => {
      if (!at.delete(e.pointerId) || !base) return;
      const from = base, m = { x: from.x, y: from.y }, first = trail[0], last = trail.at(-1);
      if (at.size) { rebase(); return; }
      base = null;
      if (!dragging) {
        const p = place(e), again = e.timeStamp - tap.t < 320 && Math.hypot(p.x - tap.x, p.y - tap.y) < 28, bare = !(e.target as Element).closest?.('button, a, [role="button"]');
        tap = again || !bare ? { t: 0, x: 0, y: 0 } : { t: e.timeStamp, ...p };
        if (again && bare) { const v = camera.view, l = camera.now.limits(v), to = zoomAbout(v, p.x, p.y, Math.min(l.max, v.z * 2.2)); void camera.fly(keepInside(to, camera.now.limits(to), camera.now.frame())); }
        return;
      }
      dragging = false;
      const ms = first && last ? last.t - first.t : 0, fresh = last && e.timeStamp - last.t < 60 && ms > 0 && !pinched;
      const vx = fresh ? (last.x - first!.x) / ms : 0, vy = fresh ? (last.y - first!.y) / ms : 0;
      if (!pinched && e.type === 'pointerup') {
        const f = camera.now.frame(), v = camera.view, r = ranges(camera.now.limits(v), v.z, f), pulled = from.view.x + ((last?.x ?? m.x) - from.x), wide = widthOf(f), sideways = Math.abs(vx) > Math.abs(vy);
        const right = r.x[0] - pulled, left = pulled - r.x[1];
        if ((right > wide * 0.22 || (right > 24 && vx < -0.5 && sideways)) && camera.now.onSide?.('right')) return;
        if ((left > wide * 0.22 || (left > 24 && vx > 0.5 && sideways)) && camera.now.onSide?.('left')) return;
      }
      camera.coast(vx, vy, m);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.stop();
      const p = place(e), v = camera.view, l = camera.now.limits(v), f = camera.now.frame();
      const to = e.ctrlKey ? zoomAbout(v, p.x, p.y, Math.min(l.max, Math.max(l.min, v.z * Math.exp(-e.deltaY * 0.01)))) : { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY };
      camera.show(e.ctrlKey ? to : keepInside(to, l, f));
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(() => camera.coast(0, 0, p), 140);
    };
    const click = (e: MouseEvent) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } };
    const no = (e: Event) => e.preventDefault(); // Safari's own page zoom would fight with this one
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('click', click, true); el.addEventListener('gesturestart', no);
    return () => {
      camera.stop(); clearTimeout(wheelEnd);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel); el.removeEventListener('click', click, true); el.removeEventListener('gesturestart', no);
    };
  }, [surface, camera]);

  return camera;
}
