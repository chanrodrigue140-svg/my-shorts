/** tonyo_thumb — one staged frame for the thumbnail: Tonyo proud with his tin and tricycle, Edwin beside a tower of debt. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Terminal } from '../sets/Terminal';
import { BiscuitTin } from '../sets/BahayTsuper';
import { Tricycle } from '../style/vehicles';
import { Person } from '../style/Person';
import { TBox, Shadow } from '../style/toon';
import { Sign } from '../style/kit';
import { TONYO, EDWIN, T_TRIKE } from './tonyo';

const W: React.FC<WorldProps> = ({ f }) => {
  const g = f + 60;
  return (
    <>
      <Terminal f={g} time="day" focus={[0, 0.8, 4]} />
      <Tricycle pos={[1.5, 0, 2.5]} rotY={0.3} f={g} {...T_TRIKE} />
      <Shadow pos={[0.82, 0.02, 4.6]} r={0.34} /><Shadow pos={[-0.26, 0.02, 4.6]} r={0.34} />
      <Person {...TONYO} pos={[0.82, 0, 4.6]} rotY={-0.1} frame={g} tOffset={0.4} inHandL={<BiscuitTin pos={[0, -0.05, 0.12]} s={1.4} fill={1} />} track={{ beats: [{ f: 0, a: 'give', ex: 'beam' }] as any }} />
      <Person {...EDWIN} pos={[-0.26, 0, 4.6]} rotY={0.1} frame={g} tOffset={1.2} track={{ beats: [{ f: 0, a: 'horrified', ex: 'horrified' }] as any }} />
      {['8,000', '9,200', '12,167', '18,504', '42,800'].map((t, i) => <group key={t} position={[-1.06 + (i % 2) * 0.05, 0.2 + i * 0.4, 3.6]}><TBox size={[0.95, 0.38, 0.5]} color={['#F2D070', '#F0B04A', '#F08A3A', '#E0483A', '#B01C1C'][i]} /><Sign text={t} pos={[0, 0, 0.24]} w={0.85} h={0.3} bg={['#F2D070', '#F0B04A', '#F08A3A', '#E0483A', '#B01C1C'][i]} border="#111" fg={i > 2 ? '#FFF' : '#111'} size={0.8} /></group>)}
    </>
  );
};
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0, 1.5, 9.0], target: [0, 1.55, 4], fov: 54 } }], World: W };
export default film;
