/** look_rooms2 — two stills of each place (Kwarto, Hapag, Palengke; frames 15,45,75 and 105,135,165) for checking the kit */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Kwarto, Hapag, Palengke } from '../sets/Rooms2';

const World: React.FC<WorldProps> = ({ f }) => (f % 90 < 30 ? <Kwarto f={f} /> : f % 90 < 60 ? <Hapag f={f} /> : <Palengke f={f} />);
const film: FilmDef = {
  frames: 180, serye: true,
  shots: [
    { f: 0, from: { pos: [1.6, 1.7, 2.3], target: [-0.6, 1.1, -1.6], fov: 66 } },
    { f: 30, from: { pos: [1.7, 1.8, 2.5], target: [-0.1, 0.9, -0.6], fov: 66 } },
    { f: 60, from: { pos: [1.5, 1.6, 4.6], target: [-0.2, 1.2, -1.2], fov: 66 } },
    { f: 90, from: { pos: [-1.7, 1.7, -1.3], target: [1.6, 1.1, 0.9], fov: 70 } },
    { f: 120, from: { pos: [-1.5, 1.6, 1.6], target: [1.3, 1.2, -1.9], fov: 60 } },
    { f: 150, from: { pos: [-3.6, 1.5, 2.6], target: [0.4, 1.2, -1.2], fov: 66 } },
  ],
  World,
};
export default film;
