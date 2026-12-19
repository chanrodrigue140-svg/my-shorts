/** demo_flat — demo_sermon with the 2D flat-sheet characters (style kept 2026-12-16);: mama scolds her son in the sala at dusk (DP rules: wide, 3 layers, new angle + size every 2–4 s). */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Sala } from '../sets/Sala';
import { Person } from '../style/Person';
import { Shadow } from '../style/toon';

const MAMA: [number, number, number] = [-0.55, 0, 0.45], ANAK: [number, number, number] = [0.65, 0, 0.35];

const World: React.FC<WorldProps> = ({ f }) => (
  <>
    <Sala f={f} />
    <Shadow pos={[MAMA[0], 0.03, MAMA[2]]} r={0.32} opacity={0.5} />
    <Shadow pos={[ANAK[0], 0.03, ANAK[2]]} r={0.3} opacity={0.5} />
    <Person design={{ troupe: 'big', hair: 'bun', garment: 'duster', print: 'floral', printColor: '#FCE6EE' } as any} skin="#C68A5E" color="#2E9C8E"
      pos={MAMA} rotY={0.5} height={1.5} frame={f}
      track={{ beats: [{ f: 0, a: 'scold', ex: 'angry', say: 120, mood: 'angry', look: [0.8, 0] }, { f: 130, a: 'fist-shake', ex: 'angry', say: 170, mood: 'shout' }, { f: 185, a: 'idle', ex: 'bitter' }, { f: 250, a: 'sigh', ex: 'tired' }] }} />
    <Person design={{ troupe: 'skinny', hair: 'spiky', garment: 'hoodie' } as any} skin="#A8714A" color="#D8463C" pants="#2B3446" tOffset={1.3}
      pos={ANAK} rotY={-0.6} height={1.6} frame={f}
      track={{ beats: [{ f: 0, a: 'idle', ex: 'nervous', look: [-0.8, -0.3] }, { f: 140, a: 'embarrassed', ex: 'embarrassed' }, { f: 200, a: 'shrug', ex: 'forced' }, { f: 255, a: 'idle', ex: 'teary', look: [0, -0.6] }] }} />
  </>
);

const film: FilmDef = {
  frames: 300,
  characters: 'flat',
  shots: [
    { f: 0, from: { pos: [1.9, 2.4, 4.6], target: [0, 1.0, 0], fov: 66 }, to: { pos: [1.3, 2.15, 4.0], target: [0, 1.0, 0], fov: 66 } },                       // wide high 3/4: the whole sala, push-in
    { f: 75, from: { pos: [1.55, 0.8, 1.9], target: [-0.5, 1.3, 0.4], fov: 58 }, to: { pos: [1.15, 0.8, 2.0], target: [-0.5, 1.3, 0.4], fov: 58 } },          // low medium over the son's shoulder onto mama, lateral truck
    { f: 132, trans: 'cut', from: { pos: [0.45, 1.05, 2.0], target: [-0.55, 1.2, 0.45], fov: 46 }, to: { pos: [0.3, 1.05, 1.8], target: [-0.55, 1.2, 0.45], fov: 44 } },   // 1.5 s punch-in: her shout
    { f: 178, trans: 'cut', from: { pos: [-2.3, 1.9, 2.9], target: [0.55, 1.0, 0.2], fov: 70 }, to: { pos: [-2.0, 1.8, 3.3], target: [0.55, 1.0, 0.2], fov: 70 } },   // reverse high wide from her side: the son small, kitchen door behind
    { f: 245, from: { pos: [0.3, 0.55, 3.6], target: [0.1, 1.2, 0.2], fov: 64 }, to: { pos: [0.3, 0.6, 3.0], target: [0.1, 1.2, 0.2], fov: 62 } },              // low wide two-shot, slow push: the silence after
  ],
  World,
};
export default film;
