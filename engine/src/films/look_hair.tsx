/** look_hair — hair check: 12 styles in two lineups (frames 0–29 then 30–59), seen from the front, 3/4 and behind. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Sala } from '../sets/Sala';
import { Person } from '../style/Person';

const SETS = [['short', 'spiky', 'pomp'], ['long', 'bun', 'ponytail'], ['shaggy', 'curly', 'bald'], ['bob', 'wavy', 'claw']];
const COL = ['#1F1A17', '#3A2418', '#1F1A17', '#2B1B10', '#5A3A22', '#1F1A17'];
const SHIRT = ['#D8463C', '#2E9C8E', '#F2C230', '#3B6FB6', '#8E5AA8', '#E07A3A'];

const World: React.FC<WorldProps> = ({ f }) => {
  const set = SETS[Math.min(3, Math.floor(f / 30))];
  return (
    <>
      <Sala f={f} />
      {set.map((h, i) => (
        <Person key={h} design={{ troupe: i % 2 ? 'skinny' : 'standard', hair: h, hairColor: COL[i], garment: i % 3 ? 'hoodie' : 'polo' } as any}
          skin={i % 2 ? '#C68A5E' : '#A8714A'} color={SHIRT[i]} pos={[-0.75 + i * 0.75, 0, 0.5]} rotY={f % 30 >= 10 && f % 30 < 20 ? 0.6 : 0} height={1.55} frame={f} tOffset={i * 0.7}
          track={{ beats: [{ f: 0, a: 'idle', ex: i % 2 ? 'happy' : 'neutral' }] }} />
      ))}
    </>
  );
};

const front = { pos: [0, 1.45, 4.0] as [number, number, number], target: [0, 1.25, 0.5] as [number, number, number], fov: 42 };
const quarter = { pos: [1.2, 1.55, 3.6] as [number, number, number], target: [0, 1.3, 0.5] as [number, number, number], fov: 40 };
const back = { pos: [0.0, 1.75, -1.6] as [number, number, number], target: [0, 1.3, 0.5] as [number, number, number], fov: 58 };
const film: FilmDef = {
  frames: 120,
  shots: [0, 30, 60, 90].flatMap((o) => [
    { f: o, trans: 'cut' as const, from: front },
    { f: o + 10, trans: 'cut' as const, from: quarter },
    { f: o + 20, trans: 'cut' as const, from: back },
  ]),
  World,
};
export default film;
