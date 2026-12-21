/** vanessa_thumb — one staged frame for the thumbnail: by the lifts, the suit bows to the cleaner, Vanessa in shock, coffee on the floor. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Office } from '../sets/Office';
import { Person } from '../style/Person';
import { CAST } from '../style/castPH';
import { ROSA, VANESSA, SUIT } from './vanessa';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <Office f={g} spill={1} spillAt={[0.55, 0, -1.6]} lift={1} />
      <Person {...ROSA} pos={[0.05, 0, -2.2]} rotY={0} frame={g} tOffset={1.3} track={{ beats: [{ f: 0, a: 'proud', ex: 'proud' }] }} />
      <Person {...SUIT} pos={[-0.85, 0, -2.5]} rotY={0.9} frame={g} tOffset={0.8} track={{ beats: [{ f: 0, a: 'present', ex: 'happy' }] }} />
      <Person {...VANESSA} pos={[0.95, 0, -1.3]} rotY={-0.5} frame={g} tOffset={0.6} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
      <Person {...CAST.bea} pos={[-1.5, 0, -1.6]} rotY={0.4} frame={g} tOffset={0.4} track={{ beats: [{ f: 0, a: 'shocked-jump', ex: 'shocked' }] }} />
    </>
  );
};
const film: FilmDef = {
  frames: 2,
  shots: [{ f: 0, from: { pos: [0, 1.35, 1.9], target: [0, 1.35, -2.0], fov: 62 } }],
  World: W,
};
export default film;
