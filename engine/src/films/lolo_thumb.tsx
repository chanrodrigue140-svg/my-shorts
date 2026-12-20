/** lolo_thumb — one frame for the thumbnail: the two beds side by side at night, hand in hand. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { World } from './lolo';

const AT = 1930;
const W: React.FC<WorldProps> = (p) => <World {...p} f={p.f + AT} />;
const film: FilmDef = {
  frames: 2,
  shots: [{ f: 0, from: { pos: [0.2, 1.05, 1.25], target: [0.15, 1.05, -1.25], fov: 64 } }],
  World: W,
};
export default film;
