/** demo_tindahan — 10 s look demo: a kid buys at the sari-sari store at noon (walk-in, pay, receive, happy walk away). */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Tindahan } from '../sets/Tindahan';
import { Person } from '../style/Person';
import { Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';

type V3 = [number, number, number];
const kidPos = (f: number): V3 => keys3(f, [[0, [-3.2, 0.12, 0.2]], [62, [-0.35, 0.12, -0.95]], [235, [-0.35, 0.12, -0.95]], [300, [1.6, 0.12, 0.6]]], (x) => x);
const kidRot = (f: number) => keys(f, [[0, 1.75], [58, 1.75], [70, Math.PI], [228, Math.PI], [242, 0.9]]);

const World: React.FC<WorldProps> = ({ f }) => {
  const kp = kidPos(f);
  return (
    <>
      <Tindahan f={f} />
      <Shadow pos={[kp[0], 0.13, kp[2]]} r={0.22} opacity={0.5} />
      <Person design={{ troupe: 'small', hair: 'bob', garment: 'sando', print: 'stripes', printColor: '#FFFFFF' } as any} skin="#B07850" color="#F08A2C" pants="#2E5AA8"
        path={kidPos} rotY={kidRot(f)} height={1.15} frame={f}
        track={{ beats: [{ f: 0, a: 'walk', ex: 'excited' }, { f: 64, a: 'idle', ex: 'excited', look: [0, 0.4] }, { f: 82, a: 'pay', ex: 'excited' }, { f: 140, a: 'receive', ex: 'excited' }, { f: 185, a: 'hyped', ex: 'beam' }, { f: 236, a: 'walk', ex: 'beam' }] }} />
      <Person design={{ troupe: 'standard', hair: 'perm', garment: 'blouse', print: 'dots', printColor: '#FFE9F0' } as any} skin="#C08A62" color="#D63C8C" pants="#3A3A42" tOffset={0.7}
        pos={[0.1, 0, -2.15]} rotY={-0.15} height={1.5} frame={f}
        track={{ beats: [{ f: 0, a: 'idle', ex: 'tired', look: [-0.5, -0.2] }, { f: 70, a: 'idle', ex: 'excited', look: [-0.6, -0.5] }, { f: 112, a: 'give', ex: 'excited', say: 150, mood: 'calm' }, { f: 175, a: 'laugh', ex: 'beam' }, { f: 240, a: 'wave', ex: 'excited' }] }} />
    </>
  );
};

const film: FilmDef = {
  frames: 300,
  shots: [
    { f: 0, from: { pos: [-3.6, 0.9, 3.2], target: [-2.6, 0.9, -0.2], fov: 64 }, to: { pos: [-1.0, 0.9, 3.0], target: [-0.4, 1.1, -1.0], fov: 64 } },             // low wide lateral truck with the kid: street, store, sky (parallax)
    { f: 72, trans: 'cut', from: { pos: [1.5, 0.7, 0.9], target: [-0.2, 1.35, -1.6], fov: 58 }, to: { pos: [1.25, 0.75, 0.6], target: [-0.2, 1.35, -1.6], fov: 58 } },  // low medium two-shot from the side: kid pays up through the grille
    { f: 132, trans: 'cut', from: { pos: [0.75, 1.15, -0.2], target: [-0.1, 1.1, -1.55], fov: 46 }, to: { pos: [0.65, 1.15, -0.35], target: [-0.1, 1.1, -1.55], fov: 44 } },   // 1.6 s punch-in from the side: hands meet over the counter, the store keeper's face behind the grille
    { f: 180, trans: 'cut', from: { pos: [2.8, 3.4, 3.6], target: [-0.2, 0.9, -1.2], fov: 66 }, to: { pos: [2.3, 3.1, 3.2], target: [-0.2, 0.9, -1.2], fov: 66 } },   // high 3/4 wide: store, street, wires, the kid's happy jump
    { f: 236, from: { pos: [2.6, 0.6, 2.6], target: [0.6, 1.0, -0.4], fov: 68 }, to: { pos: [2.9, 0.6, 3.1], target: [1.1, 1.0, -0.2], fov: 68 } },               // low wide: the kid walks toward us, the store keeper waves behind
  ],
  World,
};
export default film;
