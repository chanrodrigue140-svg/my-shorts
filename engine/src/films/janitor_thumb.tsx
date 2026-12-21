/** janitor_thumb — one staged frame for the thumbnail: the janitor stands proud under the school's name, the bullies in shock. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { SchoolFront, SchoolCar } from '../sets/SchoolFront';
import { Person } from '../style/Person';
import { TONY, BRIX, BIANCA, RICO, SUIT } from './janitor';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <SchoolFront f={g} />
      <SchoolCar pos={[0.3, 0, 5.2]} door={1} />
      <Person {...TONY} pos={[0, 0, 0]} rotY={0} frame={g} tOffset={1.3} track={{ beats: [{ f: 0, a: 'proud', ex: 'proud' }] }} />
      <Person {...SUIT} pos={[-1.15, 0, -0.35]} rotY={0.5} frame={g} tOffset={0.7} track={{ beats: [{ f: 0, a: 'present', ex: 'happy' }] }} />
      <Person {...BRIX} pos={[-0.7, 0, 0.75]} rotY={0.5} frame={g} tOffset={1.6} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
      <Person {...BIANCA} pos={[0.75, 0, 0.7]} rotY={-0.5} frame={g} tOffset={0.5} track={{ beats: [{ f: 0, a: 'horrified', ex: 'crying' }] }} />
      <Person {...RICO} pos={[1.25, 0, -0.2]} rotY={-0.6} frame={g} tOffset={2.2} track={{ beats: [{ f: 0, a: 'shocked-jump', ex: 'shocked' }] }} />
    </>
  );
};
const film: FilmDef = {
  frames: 2,
  shots: [{ f: 0, from: { pos: [0, 1.35, 3.6], target: [0, 1.45, 0], fov: 62 } }],
  World: W,
};
export default film;
