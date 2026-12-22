/** salamin_thumb — one staged frame for the thumbnail: the boy horrified before the mirror, his reflection smiling and reaching out. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Pasilyo } from '../sets/Pasilyo';
import { Person } from '../style/Person';
import { JUN } from './salamin';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <Pasilyo f={g} door={0.85} />
      <Person {...JUN} pos={[0.75, 0, -2.6]} rotY={0.5} frame={g} tOffset={0.4} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
      <Person {...JUN} pos={[-0.05, 0, -4.95]} rotY={0.15} frame={g} tOffset={0.9} track={{ beats: [{ f: 0, a: 'grab', ex: 'smug' }] }} />
    </>
  );
};
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0.5, 1.45, -0.3], target: [0.25, 1.15, -4.4], fov: 60 } }], World: W };
export default film;
