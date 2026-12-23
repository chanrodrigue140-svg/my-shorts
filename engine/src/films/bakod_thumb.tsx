/** bakod_thumb — one staged frame for the thumbnail: Nico on top of the giant wall at night, the legend's red eyes behind him. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Bakod, WALL_H } from '../sets/Bakod';
import { Person } from '../style/Person';
import { NICO } from './bakod';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <Bakod f={g} night focus={[2, WALL_H, 0]} giant={{ pos: [-3, -2, -10], eyes: 1 }} />
      <Person {...NICO} pos={[2.2, WALL_H, 0]} rotY={0.25} frame={g} tOffset={0.4} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] }} />
    </>
  );
};
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [3.6, 16.4, 5.2], target: [0.8, 18.6, -2], fov: 62 } }], World: W };
export default film;
