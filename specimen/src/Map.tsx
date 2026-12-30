/** `?view=map`: a map that moves under the finger, with a panel over it. The places are made up. */
import { useRef, useState } from 'react';
import { type Box, Button, fitView, Group, IconButton, lookAt, PullUp, type PullStop, Row, useCamera, type View } from '../../src/index.ts';

const WORLD: Box = { left: 0, top: 0, right: 900, bottom: 700 };
const PLACES = ['Harbour', 'Old mill', 'Lighthouse', 'Market', 'Orchard', 'Quarry'].map((name, i) => ({ name, x: 150 + (i % 3) * 300, y: 180 + Math.floor(i / 3) * 320 }));

export function MapParts() {
  const surface = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), [stop, setStop] = useState<PullStop>('peek'), [peek, setPeek] = useState(0);
  const frame = (): Box => ({ left: 0, top: 0, right: surface.current?.clientWidth ?? 393, bottom: (surface.current?.clientHeight ?? 800) - peek });
  const whole = () => fitView(WORLD, frame(), 1);
  const draw = (v: View) => { if (world.current) world.current.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.z})`; };
  const camera = useCamera(surface, { draw, frame, limits: () => ({ min: whole().z, max: 3, box: WORLD }) });
  const go = (p: (typeof PLACES)[number]) => { setStop('peek'); void camera.fly(lookAt(p.x, p.y, 1.6, frame())); };
  return (
    <>
      <div ref={surface} className="fixed inset-0 touch-none overflow-hidden bg-page">
        <div ref={world} className="absolute top-0 left-0 size-0" style={{ transformOrigin: '0 0' }}>
          {PLACES.map(p => <button key={p.name} type="button" onClick={() => go(p)} className="absolute grid size-24 -translate-1/2 place-items-center rounded-full bg-surface-2 text-footnote" style={{ left: p.x, top: p.y }}>{p.name}</button>)}
        </div>
      </div>
      <div className="fixed top-4 right-4 z-10 flex gap-2">
        <IconButton icon="minus" label="Zoom out" onClick={() => camera.zoomBy(1 / 1.6)} /><IconButton icon="plus" label="Zoom in" onClick={() => camera.zoomBy(1.6)} />
        <Button onClick={() => void camera.fly(whole())}>Everything</Button>
      </div>
      <PullUp stop={stop} onStop={setStop} label="Places" below="0px" onPeek={p => { setPeek(p); camera.jump(whole()); }} head={<p className="px-4 pb-4 text-headline">Six places</p>}>
        <div className="px-4 pb-6"><Group>{PLACES.map(p => <Row key={p.name} as="button" title={p.name} onClick={() => go(p)} chevron />)}</Group></div>
      </PullUp>
    </>
  );
}
