/** katok_thumb — one staged frame for the thumbnail: three smiling neighbours with wrong shadows behind a scared Gio, on the morning street. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Kanto } from '../sets/Kanto';
import { Person } from '../style/Person';
import { Shadow } from '../style/toon';
import { CAST } from '../style/castPH';
import { GIO } from './katok';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  const wrong = (x: number, z: number) => <><Shadow pos={[x, 0.135, z + 0.75]} r={0.22} sy={3.4} opacity={0.62} /><Shadow pos={[x, 0.136, z + 1.55]} r={0.2} opacity={0.62} /></>;
  return (
    <>
      <Kanto f={g} time="morning" />
      {wrong(-1.1, -0.6)}{wrong(0, -0.5)}{wrong(1.1, -0.6)}
      <Person {...CAST.ben} pos={[-1.1, 0.12, -0.6]} rotY={0.1} frame={g} tOffset={1.1} track={{ beats: [{ f: 0, a: 'idle', ex: 'happy' }] }} />
      <Person {...CAST.nena} pos={[0, 0.12, -0.5]} rotY={0} frame={g} tOffset={1.6} track={{ beats: [{ f: 0, a: 'idle', ex: 'happy' }] }} />
      <Person {...CAST.berto} pos={[1.1, 0.12, -0.6]} rotY={-0.1} frame={g} tOffset={2.1} track={{ beats: [{ f: 0, a: 'idle', ex: 'happy' }] }} />
      <Person {...GIO} pos={[0.55, 0.12, 0.85]} rotY={-0.2} frame={g} tOffset={0.4} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
    </>
  );
};
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0.2, 1.7, 3.6], target: [0.1, 0.95, -0.6], fov: 60 } }], World: W };
export default film;
