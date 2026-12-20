/** ethan_thumb — one wide frame for the thumbnail: Ethan gives pandesal to the old man, Kevin laughing beside them. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { World } from './ethan';

const AT = 410;
const W: React.FC<WorldProps> = (p) => <World {...p} f={p.f + AT} />;
const film: FilmDef = {
  frames: 2,
  shots: [{ f: 0, from: { pos: [-0.75, 1.05, 2.5], target: [-1.0, 1.05, -0.6], fov: 66 } }],
  World: W,
};
export default film;
