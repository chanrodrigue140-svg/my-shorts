/** ana_thumb — one staged frame for the thumbnail: the twins side by side in Lola's sala, the mother scared behind, Lola worried. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { LumangBahay } from '../sets/LumangBahay';
import { Person } from '../style/Person';
import { CAST } from '../style/castPH';
import { ANA, MARIA } from './ana';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <LumangBahay f={g} />
      <Person {...ANA} pos={[0.35, 0, -1.4]} rotY={0.15} frame={g} tOffset={0.4} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
      <Person {...MARIA} pos={[1.45, 0, -1.4]} rotY={-0.15} frame={g} tOffset={1.0} track={{ beats: [{ f: 0, a: 'idle', ex: 'smug' }] }} />
      <Person {...CAST.rosa} pos={[-0.55, 0, -2.5]} rotY={0.4} frame={g} tOffset={1.3} track={{ beats: [{ f: 0, a: 'palm-out', ex: 'scared' }] }} />
      <Person {...CAST.mering} pos={[2.4, 0, -2.5]} rotY={-0.4} frame={g} tOffset={2.0} track={{ beats: [{ f: 0, a: 'idle', ex: 'worried' }] }} />
    </>
  );
};
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0.9, 1.6, 2.7], target: [0.9, 1.1, -2.0], fov: 62 } }], World: W };
export default film;
