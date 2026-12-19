/** test_sala — engine check: two people in the Sala, mama scolds with lip-sync, 3 shots (dissolve + cut), captions + voice. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Sala } from '../sets/Sala';
import { Person } from '../style/Person';
import { Shadow } from '../style/toon';

const World: React.FC<WorldProps> = ({ f, voice }) => (
  <>
    <Sala f={f} />
    <Shadow pos={[-0.55, 0.03, 0.45]} r={0.32} opacity={0.5} />
    <Shadow pos={[0.65, 0.03, 0.35]} r={0.34} opacity={0.5} />
    <Person design={{ troupe: 'standard', hair: 'bun', garment: 'duster', print: 'floral', printColor: '#FCE6EE' } as any} skin="#C68A5E" color="#2E9C8E"
      pos={[-0.55, 0, 0.45]} rotY={0.45} height={1.5} frame={f}
      track={{ voice, beats: [{ f: 0, a: 'scold', ex: 'angry', say: 140, mood: 'angry', look: [0.8, 0] }, { f: 145, a: 'idle', ex: 'angry' }] }} />
    <Person design={{ troupe: 'skinny', hair: 'spiky', garment: 'polo' } as any} skin="#A8714A" color="#D8463C" pants="#2B3446" tOffset={1.3}
      pos={[0.65, 0, 0.35]} rotY={-0.5} height={1.6} frame={f}
      track={{ beats: [{ f: 0, a: 'idle', ex: 'nervous', look: [-0.8, -0.2] }, { f: 100, a: 'shrug', ex: 'embarrassed' }] }} />
  </>
);

const film: FilmDef = {
  frames: 180,
  // no voice files: the pack ships no one's voice; the mouth uses the syllable flap inside say
  shots: [
    { f: 0, from: { pos: [1.6, 2.2, 4.4], target: [0.0, 1.0, -0.2], fov: 66 }, to: { pos: [1.1, 2.0, 3.9], target: [0.0, 1.0, -0.2], fov: 66 } },   // wide high 3/4 of the room, people ~35 %
    { f: 70, from: { pos: [1.35, 0.75, 2.0], target: [-0.45, 1.25, 0.3], fov: 60 }, to: { pos: [0.95, 0.75, 2.0], target: [-0.45, 1.25, 0.3], fov: 60 } },   // low medium over the son's shoulder onto mama, lateral truck
    { f: 120, trans: 'cut', from: { pos: [-1.9, 1.7, 3.2], target: [0.5, 1.1, 0.2], fov: 70 } },                    // reverse wide from mama's side: the son small, the window behind
  ],
  World,
};
export default film;
