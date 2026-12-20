/** lolo_thumb — one staged frame for the thumbnail: the nurses wheel Lola away, both crying and reaching for each other. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Ospital } from '../sets/Ospital';
import { Person } from '../style/Person';
import { WardBed, ANDOY_GOWN, PILAR_GOWN, NURSE1, NURSE2 } from './lolo';

const W: React.FC<WorldProps> = ({ f }) => (
  <>
    <Ospital f={f + 60} furnish={false} />
    <WardBed pos={[0.75, 0, -1.3]} blanket="#7FB0D8" />
    <Person {...ANDOY_GOWN} pos={[0.6, 0.15, -1.0]} rotY={-1.0} frame={f + 60} tOffset={1.3} track={{ beats: [{ f: 0, a: 'reach-flail', ex: 'crying' }] }} />
    <WardBed pos={[-0.85, 0, -0.9]} blanket="#E8B0C4" />
    <Person {...PILAR_GOWN} pos={[-0.7, 0.15, -0.6]} rotY={1.0} frame={f + 60} tOffset={0.6} track={{ beats: [{ f: 0, a: 'seat-offer', ex: 'crying' }] }} />
    <Person {...NURSE1} pos={[-1.75, 0, -1.6]} rotY={0.6} frame={f + 60} tOffset={0.9} track={{ beats: [{ f: 0, a: 'carry', ex: 'worried' }] }} />
    <Person {...NURSE2} pos={[-1.45, 0, 0.55]} rotY={2.6} frame={f + 60} tOffset={0.2} track={{ beats: [{ f: 0, a: 'carry', ex: 'sad' }] }} />
  </>
);
const film: FilmDef = {
  frames: 2,
  shots: [{ f: 0, from: { pos: [-0.05, 1.2, 2.4], target: [-0.1, 0.95, -0.8], fov: 62 } }],
  World: W,
};
export default film;
