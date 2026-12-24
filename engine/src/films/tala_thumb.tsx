/** tala_thumb — one staged frame for the thumbnail: Tala finds her own brother inside a jar while the seller smiles behind the counter. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { O, CamCtx } from '../style/ocast';
import { TBox } from '../style/toon';
import { Loob, Jar } from '../sets/Limot';
const CAM: [number, number, number] = [0, 1.5, 2.95];
const W: React.FC<WorldProps> = ({ f }) => { const g = f + 60; return (
  <CamCtx.Provider value={CAM}><Loob f={g} clear book={false} />
    <O k="lola" seed={9} p={[0.42, 0.3, -0.45]} f={g} b={[[0, 'creepy']]} tint="#FFF0DC" res={1.8} />
    <O k="bea" v={1} seed={7} p={[-0.24, 0.02, 0.55]} f={g} b={[[0, 'shock', { R: 'point' }]]} tint="#FFF6EC" res={1.8} />
    <TBox size={[3, 0.1, 0.7]} pos={[0, 0.79, 1.05]} color="#8A4E2C" /><TBox size={[3, 0.02, 0.03]} pos={[0, 0.8, 1.41]} color="#E8B84A" /><Jar p={[0.24, 0.84, 1.05]} s={2.1} f={g} inside="lead" label="KUYA" />
  </CamCtx.Provider>); };
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: CAM, target: [0, 1.36, 0], fov: 46 } }], World: W };
export default film;
