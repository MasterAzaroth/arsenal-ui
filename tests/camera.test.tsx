import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { atRest, fitView, flight, keepInside, lookAt, PullUp, ranges, roll, rubber, rubberZoom, stopFor, unrubber, zoomAbout, type Box, type PullStop, type Rolling } from '../src/index.ts';

const frame: Box = { left: 0, top: 100, right: 400, bottom: 700 };
const world: Box = { left: 0, top: 0, right: 1000, bottom: 1000 };

describe('camera', () => {
  it('looks at a point, and shows a whole box as large as it fits', () => {
    expect(lookAt(10, 20, 2, frame)).toEqual({ x: 180, y: 360, z: 2 });
    expect(fitView(world, frame)).toEqual({ x: 0, y: 200, z: 0.4 });
    expect(fitView({ left: 0, top: 0, right: 10, bottom: 10 }, frame, 3).z).toBe(3);
  });
  it('zooms around the point under the fingers', () => {
    const v = { x: -50, y: 30, z: 0.5 }, to = zoomAbout(v, 120, 340, 2);
    expect((120 - to.x) / to.z).toBeCloseTo((120 - v.x) / v.z);
    expect((340 - to.y) / to.z).toBeCloseTo((340 - v.y) / v.z);
  });
  it('keeps the world in sight, and centres what is smaller than the frame', () => {
    const limits = { min: 0.2, max: 4, box: world };
    expect(ranges(limits, 0.2, frame).x).toEqual([100, 100]);
    expect(keepInside({ x: 900, y: 0, z: 1 }, limits, frame).x).toBe(0);
    expect(keepInside({ x: -9000, y: 0, z: 1 }, limits, frame).x).toBe(-600);
    expect(keepInside({ x: 0, y: 0, z: 99 }, limits, frame).z).toBe(4);
  });
  it('gives way at an edge like a rubber band, and finds the way back', () => {
    expect(rubber(50, [0, 100], 400)).toBe(50);
    expect(rubber(200, [0, 100], 400)).toBeLessThan(160);
    expect(rubber(9999, [0, 100], 400)).toBeLessThan(500);
    for (const v of [-220, 40, 330]) expect(unrubber(rubber(v, [0, 100], 400), [0, 100], 400)).toBeCloseTo(v);
    expect(rubberZoom(8, 1, 4)).toBeGreaterThan(4);
    expect(rubberZoom(8, 1, 4)).toBeLessThan(8);
  });
  it('rolls on after a flick, and comes back from beyond an edge without swinging', () => {
    const run = (from: Rolling, range: [number, number]) => { let r = from, low = Infinity, n = 0; while (!atRest(r, range) && n++ < 1000) { r = roll(r, range, 16); low = Math.min(low, r.at); } return { r, low, n }; };
    expect(run({ at: 0, speed: 1 }, [-5000, 5000]).r.at).toBeGreaterThan(200);
    const back = run({ at: 80, speed: 0 }, [-500, 0]);
    expect(back.r.at).toBeCloseTo(0, 0);
    expect(back.low).toBeGreaterThan(-1);
    expect(back.n).toBeLessThan(40);
  });
  it('flies from one view to another, out and in again', () => {
    const a = lookAt(100, 100, 2, frame), b = lookAt(900, 900, 2, frame), way = flight(a, b, frame);
    expect(way.at(0)).toEqual(a);
    expect(way.at(1)).toEqual(b);
    expect(way.at(0.5).z).toBeLessThan(2);
    expect(Math.abs(way.at(0.9999).x - b.x)).toBeLessThan(2);
    const zoom = flight(a, { ...lookAt(100, 100, 8, frame) }, frame);
    expect(zoom.at(0.5).z).toBeCloseTo(4);
    expect(way.ms).toBeLessThanOrEqual(900);
    expect(flight(a, a, frame).ms).toBeGreaterThanOrEqual(300);
  });
});

describe('a panel over a map', () => {
  it('stops where the push would carry it', () => {
    const h = { peek: 100, half: 400, full: 700 };
    expect(stopFor(120, 0, h)).toBe('peek');
    expect(stopFor(300, 0, h)).toBe('half');
    expect(stopFor(150, -2, h)).toBe('half');
    expect(stopFor(420, 2.4, h)).toBe('peek');
    expect(stopFor(600, -1, h)).toBe('full');
  });
  it('has a head that is always there, and a list that can only be reached when it is open', () => {
    const Demo = () => { const [stop, setStop] = useState<PullStop>('peek'); return <><button onClick={() => setStop('half')}>Open</button><PullUp label="Next" stop={stop} onStop={setStop} head={<p>First</p>}><p>Second</p></PullUp></>; };
    render(<Demo />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second').closest('[inert]')).not.toBeNull();
    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Second').closest('[inert]')).toBeNull();
    fireEvent.keyDown(screen.getByText('Second'), { key: 'Escape' });
    expect(screen.getByText('Second').closest('[inert]')).not.toBeNull();
  });
  it('says how tall it is only when that changes, not whenever the page is drawn again', () => {
    const told = vi.fn(), Page = ({ n }: { n: number }) => <PullUp label="Next" stop="peek" onStop={() => { /* stays */ }} onPeek={(...at) => { told(...at); }} head={<p>First {n}</p>} />;
    const { rerender } = render(<Page n={1} />), before = told.mock.calls.length;
    expect(before).toBeGreaterThan(0);
    rerender(<Page n={2} />); rerender(<Page n={3} />);
    expect(told).toHaveBeenCalledTimes(before);
  });
});
