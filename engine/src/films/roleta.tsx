/** roleta — the Christmas money roulette (20 s; the person is Bunso, picked by the user): the long arm jumps to a new amount again and again, the viewer stops the video to see theirs.
 *  After the user's reference. No voice, no sound (the user adds it). WHO picks the person. */
import React from 'react';
import type { FilmDef, WorldProps } from '../film/film';
import { Pasko, STAGE_Y } from '../sets/Pasko';
import { Person } from '../style/Person';
import { TBox, TCyl, TSphere, Shadow } from '../style/toon';
import { Sign } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
export const WHO: string = 'bunso';
const CZ = 0.75, FEET = 1.4, TALL = 1.52;   // he stands on a big gift in the middle of the ring
/** clockwise from the top left, as in the reference: [amount, x, y] */
const CARDS: [string, number, number][] = [['20', -0.6, 3.66], ['1,000', 0, 3.74], ['20', 0.6, 3.66], ['500', 0.9, 3.28], ['20', 0.94, 2.86], ['1,000', 0.85, 2.44], ['20', 0.94, 2.02], ['1,000', 0.85, 1.6], ['20', 0.62, 1.16], ['500', 0, 1.02], ['20', -0.62, 1.16], ['1,000', -0.85, 1.6], ['20', -0.94, 2.02], ['500', -0.9, 2.44], ['20', -0.94, 2.86], ['1,000', -0.84, 3.28]];
const LOOKS: Record<string, [string, string]> = { '20': ['#E8743A', '#FFFFFF'], '500': ['#E8B820', '#2A1A0A'], '1,000': ['#2E62C8', '#FFFFFF'] };
/** a fixed shuffle: every card comes, never the same or a next-door one twice in a row; the last leads back to the first */
const ORDER = [15, 7, 2, 11, 5, 13, 9, 0, 6, 12, 3, 10, 1, 8, 14, 4];
const STEP = 2;   // frames on each card
const pick = (f: number) => ORDER[Math.floor(f / STEP) % ORDER.length];

const Arm: React.FC<{ from: V3; to: V3; sleeve: string }> = ({ from, to, sleeve }) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - Math.PI / 2;
  return <group position={from} rotation={[0, 0, a]}>
    <TSphere r={0.085} color={sleeve} /><TCyl r={0.062} r2={0.08} h={L * 0.86} pos={[0, L * 0.43, 0]} color={sleeve} /><TCyl r={0.082} h={0.07} pos={[0, L * 0.86, 0]} color="#FFFFFF" />
    <group position={[0, L * 0.86 + 0.13, 0]}><TSphere r={0.105} scale={[1, 0.95, 0.8]} color="#FFFFFF" /><TCyl r={0.036} h={0.2} pos={[-0.035, 0.15, 0.01]} color="#FFFFFF" /><TSphere r={0.037} pos={[-0.035, 0.25, 0.01]} color="#FFFFFF" />
      {[0.015, 0.06].map((x) => <TSphere key={x} r={0.036} pos={[x + 0.01, 0.075, 0.05]} color="#FFFFFF" />)}<TCyl r={0.03} h={0.11} pos={[-0.1, 0.02, 0.05]} rot={[0, 0, 0.7]} color="#FFFFFF" /></group>
  </group>;
};
export const Roleta: React.FC<{ f: number; who: string }> = ({ f, who }) => {
  const c = CAST[who], i = pick(f), [, tx, ty] = CARDS[i], sx = 0.17, sy = FEET + TALL * 0.44, d = Math.hypot(tx - sx, ty - sy), k0 = Math.max(0.45, d - 0.54) / d;
  return <>
    <Pasko f={f} />
    {CARDS.map(([t, x, y], k) => { const on = k === i, [bg, fg] = LOOKS[t], w = t.length > 3 ? 0.62 : t.length > 2 ? 0.5 : 0.42; return <group key={k} position={[x, y, CZ - 0.05 + (on ? 0.08 : 0)]} scale={on ? 1.14 : 1}>
      <TBox size={[w, 0.3, 0.05]} color={on ? '#FFFFFF' : '#1A1420'} round={0.03} /><Sign text={`₱${t}`} pos={[0, 0, 0.035]} w={w - 0.04} h={0.26} bg={bg} fg={fg} border={on ? '#FFFFFF' : bg} size={0.7} /></group>; })}
    <TBox size={[1.0, FEET - STAGE_Y, 0.9]} pos={[0, (FEET + STAGE_Y) / 2, 0]} color="#C8202E" /><TBox size={[1.08, 0.2, 0.98]} pos={[0, FEET - 0.1, 0]} color="#E0343E" /><TBox size={[0.18, FEET - STAGE_Y + 0.012, 0.92]} pos={[0, (FEET + STAGE_Y) / 2, 0]} color="#FFD24A" outline={0} />
    <Shadow pos={[0, FEET + 0.012, 0]} r={0.36} /><Person {...c} height={TALL} pos={[0, FEET, 0]} hat="santa" noArm="R" frame={f} tOffset={0.4} track={{ beats: [{ f: 0, a: 'idle', ex: 'smug' }] as any }} />
    <Arm from={[sx, sy, 0.8]} to={[sx + (tx - sx) * k0, sy + (ty - sy) * k0, 0.8]} sleeve={c.color} />
    <Sign text="MERRY CHRISTMAS" pos={[0, 0.42, 1.0]} w={2.2} h={0.4} bg="#C8202E" fg="#FFFFFF" border="#FFD24A" size={0.62} />
  </>;
};
const W: React.FC<WorldProps> = ({ f }) => <Roleta f={f} who={WHO} />;
const film: FilmDef = { frames: 600, grade: { bloom: 0.06, vignette: 0.1 } as any, shots: [{ f: 0, from: { pos: [0, 2.1, 9.3], target: [0, 2.03, 0], fov: 29 }, to: { pos: [0, 2.1, 9.3], target: [0, 2.03, 0], fov: 29 } }], World: W };
export default film;
