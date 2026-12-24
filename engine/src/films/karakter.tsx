/** karakter — the numbered cast sheets for the user: frames 0-1 people 1–7, 2-3 people 8–13, 4-5 the feelings. Names are added by tools/karakter_sheet.py. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Lights } from '../style/kit';
import { Floor, Wall, TBox, Shadow } from '../style/toon';
import { Person } from '../style/Person';
import { CAST } from '../style/castPH';
import { SIGNATURE } from '../style/signature';

const PAGES: [string, string, number, number, string][][] = [
  [['jun', 'happy', -0.74, 0, 'wave'], ['bea', 'happy', 0.74, 0, 'give'], ['bunso', 'laughing', -0.74, 1, 'hold-up'], ['migs', 'smug', 0.74, 1, 'give'], ['rosa', 'happy', -1.12, 2, 'give'], ['ramon', 'happy', 0, 2, 'give'], ['berto', 'happy', 1.1, 2, 'idle']],
  [['mering', 'happy', -0.74, 0, 'give'], ['ben', 'happy', 0.74, 0, 'idle'], ['nena', 'laughing', -0.74, 1, 'idle'], ['victor', 'smug', 0.74, 1, 'idle'], ['santos', 'neutral', -0.74, 2, 'give'], ['reyes', 'happy', 0.74, 2, 'give']]];
const FEEL: [string, string, string][] = [['jun', 'happy', 'idle'], ['bea', 'laughing', 'laugh'], ['migs', 'angry', 'scold'], ['bunso', 'crying', 'idle'], ['nena', 'shocked', 'shocked'], ['victor', 'smug', 'proud'], ['mering', 'worried', 'idle'], ['jun', 'embarrassed', 'pat'], ['rosa', 'beam', 'excited']];
const Y = [4.0, 2.0, 0];
const World: React.FC<WorldProps> = ({ f }) => { const pg = Math.min(2, Math.floor(f / 2)); return <><color attach="background" args={['#F6D8A8']} />
  <Lights keyColor="#FFF4E0" keyPos={[1.6, 5, 9]} keyI={1.5} fill="#C8D0F0" fillI={1.1} amb={0.5} shadowBox={6} target={[0, 2.8, 0]} />
  <Wall kind="wallpaper" a="#F4C878" b="#EEBC66" size={[9, 12]} pos={[0, 3.6, -0.75]} repeat={[9, 12]} />{Y.map((y) => <group key={y}><TBox size={[3.7, 0.12, 1.3]} pos={[0, y - 0.06, 0]} color="#B8743E" /><TBox size={[3.72, 0.2, 0.05]} pos={[0, y - 0.13, 0.65]} color="#9A5C30" /></group>)}<Floor kind="planks" a="#9A6440" b="#885636" size={[6, 2]} pos={[0, -1, 0]} />
  {pg < 2 ? PAGES[pg].map(([k, ex, x, r, a], i) => <group key={k} position={[x, Y[r], 0.1]}><Shadow pos={[0, 0.01, 0]} r={0.32} /><Person {...CAST[k]} pos={[0, 0, 0]} frame={40} tOffset={i * 0.6} inHandR={SIGNATURE[k]} track={{ beats: [{ f: 0, a, ex }] as any }} /></group>)
    : FEEL.map(([k, ex, a], i) => <group key={i} position={[((i % 3) - 1) * 1.06, Y[Math.floor(i / 3)], 0.1]}><Shadow pos={[0, 0.01, 0]} r={0.3} /><Person {...CAST[k]} height={CAST[k].height * 0.95} pos={[0, 0, 0]} frame={36} tOffset={i * 0.5} track={{ beats: [{ f: 0, a, ex }] as any }} /></group>)}</>; };
const film: FilmDef = { frames: 6, shots: [{ f: 0, from: { pos: [0, 2.75, 14], target: [0, 2.75, 0], fov: 25.5 }, to: { pos: [0, 2.75, 14], target: [0, 2.75, 0], fov: 25.5 } }], World };
export default film;
