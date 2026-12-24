/** karakter — the numbered cast sheet for the user to pick from: the 12 people as they look in the videos. One frame. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { FilmDef, WorldProps } from '../film/film';
import { Lights } from '../style/kit';
import { TBox, Shadow } from '../style/toon';
import { Person } from '../style/Person';
import { CAST } from '../style/castPH';

const L: [string, string, string][] = [['jun', 'JUN', 'happy'], ['bea', 'ATE BEA', 'happy'], ['bunso', 'BUNSO', 'laughing'], ['migs', 'KUYA MIGS', 'smug'], ['rosa', 'NANAY ROSA', 'happy'], ['berto', 'MANG BERTO', 'happy'], ['mering', 'LOLA MERING', 'happy'], ['ben', 'LOLO BEN', 'happy'], ['nena', 'ALING NENA', 'laughing'], ['victor', 'VICTOR', 'smug'], ['santos', 'MAAM SANTOS', 'neutral'], ['reyes', 'DOK REYES', 'happy']];
const at = (i: number) => [-1.35 + (i % 3) * 1.35, 6.2 - Math.floor(i / 3) * 2.02] as const;
const World: React.FC<WorldProps> = ({ f }) => <><color attach="background" args={['#2E7A64']} /><Lights keyColor="#FFF0D8" keyPos={[2, 9, 9]} keyI={2.2} fill="#A8B8E8" fillI={1.1} amb={0.5} shadowBox={6} target={[0, 3.8, 0]} />
  <TBox size={[8, 12, 0.1]} pos={[0, 4, -0.8]} color="#2E7A64" outline={0} />{[0, 1, 2, 3].map((r) => <TBox key={r} size={[4.2, 0.1, 1.2]} pos={[0, at(r * 3)[1] - 0.05, 0]} color="#A86C44" />)}
  {L.map(([k, , ex], i) => { const [x, y] = at(i); return <group key={k} position={[x, y, 0]}><Shadow pos={[0, 0.01, 0]} r={0.32} /><Person {...CAST[k]} pos={[0, 0, 0]} frame={f + 40} tOffset={i * 0.6} track={{ beats: [{ f: 0, a: 'idle', ex }] as any }} /></group>; })}</>;
const Overlay: React.FC = () => <AbsoluteFill style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, color: '#FFF', textAlign: 'center' }}><div style={{ position: 'absolute', top: 18, width: '100%', fontSize: 50, WebkitTextStroke: '10px #111', paintOrder: 'stroke' }}>PUMILI NG TAUHAN</div>
  {L.map(([k, n], i) => <div key={k} style={{ position: 'absolute', left: 240 * (i % 3), width: 240, top: 356 + Math.floor(i / 3) * 297 }}><span style={{ display: 'inline-block', background: '#111', borderRadius: 14, padding: '3px 12px 5px', fontSize: 25, whiteSpace: 'nowrap' }}><span style={{ color: '#FFD24A' }}>{i + 1}</span> {n}</span></div>)}</AbsoluteFill>;
const film: FilmDef = { frames: 2, shots: [{ f: 0, from: { pos: [0, 3.75, 17], target: [0, 3.75, 0], fov: 28 } }], World, overlay: Overlay as any };
export default film;
