/** demo_gabi — 10 s look demo: night; mama waits at the window, her son sneaks in through the kitchen door, she turns. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Sala } from '../sets/Sala';
import { Person } from '../style/Person';
import { Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';

type V3 = [number, number, number];
const MAMA: V3 = [0.9, 0, -0.55];
const sonPos = (f: number): V3 => keys3(f, [[0, [3.8, 0, 1.5]], [80, [1.9, 0, 1.3]], [200, [1.9, 0, 1.3]], [238, [1.55, 0, 0.5]]], (x) => x);
const sonRot = (f: number) => keys(f, [[0, -Math.PI / 2], [80, -Math.PI / 2], [96, -2.6]]);
const mamaRot = (f: number) => keys(f, [[0, Math.PI * 0.82], [118, Math.PI * 0.82], [130, 0.6]]);

const World: React.FC<WorldProps> = ({ f }) => {
  const sp = sonPos(f);
  return (
    <>
      <Sala f={f} time="night" />
      <Shadow pos={[MAMA[0], 0.03, MAMA[2]]} r={0.3} opacity={0.5} />
      <Shadow pos={[sp[0], 0.03, sp[2]]} r={0.3} opacity={0.5} />
      <Person design={{ troupe: 'standard', hair: 'claw', garment: 'cardigan', inner: '#F4E9D8' } as any} skin="#B8805A" color="#8C5AD6" pants="#3A3048"
        pos={MAMA} rotY={mamaRot(f)} height={1.5} frame={f}
        track={{ beats: [{ f: 0, a: 'idle', ex: 'worried', look: [0, 0.3] }, { f: 118, a: 'double-take', ex: 'shocked' }, { f: 170, a: 'scold', ex: 'angry', say: 230, mood: 'angry' }, { f: 245, a: 'sigh', ex: 'teary' }] }} />
      <Person design={{ troupe: 'skinny', hair: 'undercut', garment: 'polo' } as any} skin="#9C6A44" color="#2E6FB8" pants="#26262E" tOffset={2.1}
        path={sonPos} rotY={sonRot(f)} height={1.62} frame={f}
        track={{ beats: [{ f: 0, a: 'walk', ex: 'nervous' }, { f: 82, a: 'idle', ex: 'nervous', look: [0.6, 0] }, { f: 130, a: 'shocked-jump', ex: 'scared' }, { f: 150, a: 'embarrassed', ex: 'embarrassed' }, { f: 200, a: 'walk', ex: 'sad' }, { f: 240, a: 'idle', ex: 'sad', look: [0, -0.6] }] }} />
    </>
  );
};

const film: FilmDef = {
  frames: 300,
  shots: [
    { f: 0, from: { pos: [-1.8, 0.75, 3.8], target: [1.6, 1.1, 0.4], fov: 66 }, to: { pos: [-1.3, 0.75, 3.4], target: [1.9, 1.1, 0.8], fov: 66 } },               // low wide across the sofa: mama at the window, the son sneaks in at the right
    { f: 84, trans: 'cut', from: { pos: [0.35, 1.75, -0.95], target: [2.0, 1.2, 1.3], fov: 56 }, to: { pos: [0.25, 1.7, -0.75], target: [2.0, 1.2, 1.3], fov: 56 } },   // over mama's shoulder: the son frozen at the doorway
    { f: 128, trans: 'cut', from: { pos: [2.0, 1.2, 1.1], target: [0.9, 1.25, -0.55], fov: 46 }, to: { pos: [1.85, 1.2, 0.9], target: [0.9, 1.25, -0.55], fov: 44 } },   // 1.4 s punch-in: her face turns
    { f: 170, trans: 'cut', from: { pos: [-2.2, 2.9, 4.6], target: [1.3, 0.9, 0.3], fov: 68 }, to: { pos: [-1.9, 2.7, 4.2], target: [1.3, 0.9, 0.3], fov: 68 } },   // high wide of the night room: the scolding, lamp against moonlight
    { f: 240, from: { pos: [-1.8, 0.8, 1.7], target: [1.2, 1.15, 0.0], fov: 56 }, to: { pos: [-1.4, 0.8, 1.45], target: [1.2, 1.15, 0.0], fov: 56 } },               // low medium two-shot square to their line (both seen), slow push: the quiet after
  ],
  World,
};
export default film;
