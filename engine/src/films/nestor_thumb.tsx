/** nestor_thumb — one staged frame for the thumbnail: the tap has shot off, Nestor soaked with teflon tape in his hair, Lorna shouting. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { O, CamCtx, PI } from '../style/ocast';
import { TBox, TTorus } from '../style/toon';
import { Kusina, Tulo, Liyabe } from '../sets/Kusina';
const CAM: [number, number, number] = [0, 1.5, 2.35];
const W: React.FC<WorldProps> = ({ f }) => { const g = f + 77; return (
  <CamCtx.Provider value={CAM}><Kusina f={g} tap="off" jet={1} water={0.12} crack party={false} oras={12} />
    <O k="tatay" seed={7} p={[-0.3, 0, -0.5]} f={g} b={[[0, 'terrified', { R: 'fist' }]]} hand={<Liyabe p={[0, 0.05, 0.03]} s={1.25} rot={[0, 0, -0.2]} />} tint="#FAF8F5" res={1.9}
      top={<group><TTorus R={0.17} r={0.02} pos={[0.01, -0.1, 0]} rot={[PI / 2 - 0.3, 0.22, 0]} color="#FFFFFF" /><TBox size={[0.03, 0.24, 0.008]} pos={[0.18, -0.14, 0.06]} rot={[0, 0, 0.3]} color="#FFFFFF" /></group>} />
    <O k="dalaga" seed={4} p={[0.4, 0, -0.65]} f={g} b={[[0, 'shout', { L: 'hang', R: 'hang' }]]} tint="#FAF8F5" res={1.9} />
    <Tulo p={[-0.3, 0, -0.5]} f={g} n={40} />
  </CamCtx.Provider>); };
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: CAM, target: [0.02, 1.5, -0.6], fov: 50 } }], World: W };
export default film;
