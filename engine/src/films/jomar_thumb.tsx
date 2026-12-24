/** jomar_thumb — one staged frame for the thumbnail: Jomar shows his new phone, Carlo barely looks, the old album glows. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Reunion, RTABLE_Y } from '../sets/Reunion';
import { SmartPhone, PhotoAlbum } from '../style/props3';
import { Actor } from '../style/actor';
import { Sign } from '../style/kit';
import { JNEW, CARLO } from './jomar';

const W: React.FC<WorldProps> = ({ f }) => { const g = f + 60; return (
  <>
    <Reunion f={g} clear />
    <Actor c={JNEW} p={[-0.52, 0, -0.75]} r={0.1} f={g} b={[{ f: 0, a: 'horrified', ex: 'horrified' }]} /><Actor c={CARLO} p={[0.6, 0, -0.8]} r={0.7} f={g} t={1.2} b={[{ f: 0, a: 'idle', ex: 'deadpan' }]} />
    <SmartPhone pos={[-0.02, RTABLE_Y + 0.24, 0.3]} rot={[-0.08, Math.PI - 0.15, 0]} s={2.3} /><PhotoAlbum pos={[-0.52, RTABLE_Y - 0.08, 0.62]} rot={[-0.15, 0.2, 0]} s={1.05} />
    <Sign text="₱4,700" sub="KADA BUWAN" pos={[0.42, RTABLE_Y - 0.12, 0.6]} rot={[-0.05, -0.05, 0.04]} w={0.62} h={0.36} bg="#D8302A" fg="#FFF" border="#FFF" size={0.42} />
  </>); };
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0, 1.65, 3.5], target: [0, 1.36, -0.5], fov: 50 } }], World: W };
export default film;
