/** look_rooms2 — one wide establishing still of each new place (Kwarto, Hapag, Palengke) for checking the kit */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Kwarto, Hapag, Palengke } from '../sets/Rooms2';

const World: React.FC<WorldProps> = ({ f }) => (f < 30 ? <Kwarto f={f} /> : f < 60 ? <Hapag f={f} /> : <Palengke f={f} />);
const film: FilmDef = {
  frames: 90, serye: true,
  shots: [
    { f: 0, from: { pos: [1.6, 1.7, 2.3], target: [-0.6, 1.1, -1.6], fov: 66 } },
    { f: 30, from: { pos: [1.7, 1.8, 2.5], target: [-0.1, 0.9, -0.6], fov: 66 } },
    { f: 60, from: { pos: [1.5, 1.6, 4.6], target: [-0.2, 1.2, -1.2], fov: 66 } },
  ],
  World,
};
export default film;
