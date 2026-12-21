/** janitor — Si Sir Antonio (2:05, Tagalog). Three rich students mock the old school janitor Mang Tony every day: they make him
 *  clean their shoes, throw his food on the floor. A black car stops at the gate; a man in a suit calls him Sir Antonio: he is the
 *  founder and owner of the school. The three beg; he teaches them respect; they end up helping clean, and call him Sir Antonio.
 *  Place: SchoolFront (one courtyard all through; the hook flashes forward to the car at the gate).
 *  Cast: Mang Tony (berto's look, janitor polo, straw hat) · bullies Brix (migs in a school polo), Bianca, Rico · classmates ·
 *  the man in the suit. */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { SchoolFront, SchoolCar } from '../sets/SchoolFront';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const PI = Math.PI;
const between = (f: number, a: number, b: number) => f >= a && f < b;
const D = (d: Record<string, unknown>) => d as any;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);
const faceMix = (a: V3, b: [number, number], cam: [number, number] = [0.4, 4.0]) => face(a, [(b[0] + cam[0]) / 2, (b[1] + cam[1]) / 2]);

export const TONY = { ...CAST.berto, design: D({ troupe: 'big', hair: 'short', hairColor: '#B8B8B8', garment: 'polo', collar: true, stubble: true, wrinkles: true, patch: '#7A8A9A', stain: true }), color: '#5E6E80', pants: '#3A3A40' };
export const BRIX = { ...CAST.migs, design: D({ troupe: 'big', hair: 'undercut', garment: 'polo', collar: true }), color: '#F4F4F0', pants: '#22283A' };
export const BIANCA = { design: D({ troupe: 'skinny', hair: 'long', garment: 'blouse', collar: true, lips: '#D0405A' }), skin: '#F0C49C', color: '#E86A9A', pants: '#2A2A40', height: 1.48 };
export const RICO = { design: D({ troupe: 'standard', hair: 'side', garment: 'polo', collar: true }), skin: '#E8B48A', color: '#3A5AA8', pants: '#2A2A34', height: 1.5 };
const MATE1 = { design: D({ troupe: 'standard', hair: 'pomp', garment: 'polo' }), skin: '#D8A070', color: '#C84A3A', pants: '#2A2A34', height: 1.45 };
const MATE3 = { design: D({ troupe: 'small', hair: 'bob', garment: 'blouse', print: 'dots' }), skin: '#C89068', color: '#E0A040', pants: '#2A2A34', height: 1.38 };
export const SUIT = { design: D({ troupe: 'standard', hair: 'side', garment: 'blazer', inner: '#FFFFFF', accent: '#1A1A1A' }), skin: '#D8A070', color: '#1E2028', pants: '#1E2028', height: 1.62 };

const Broom: React.FC = () => (
  <group rotation={[0.2, 0, 0.15]}>
    <TCyl r={0.015} h={1.1} pos={[0, -0.25, 0]} color="#C8A060" />
    <TCyl r={0.09} r2={0.03} h={0.3} pos={[0, -0.9, 0]} color="#D8C078" />
  </group>
);
const Mop: React.FC = () => (
  <group rotation={[0.25, 0, 0.1]}>
    <TCyl r={0.015} h={1.2} pos={[0, -0.3, 0]} color="#3A7AC8" />
    <TCyl r={0.1} r2={0.13} h={0.18} pos={[0, -0.95, 0]} color="#E8E4D4" />
  </group>
);
const Bucket: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}><TCyl r={0.17} r2={0.14} h={0.3} pos={[0, 0.15, 0]} color="#E8C030" /><TCyl r={0.15} h={0.02} pos={[0, 0.29, 0]} color="#BEDCEC" outline={0} /></group>
);
const Lunchbox: React.FC = () => <TBox size={[0.22, 0.09, 0.15]} color="#3E8A5A"><TBox size={[0.23, 0.02, 0.16]} pos={[0, 0.055, 0]} color="#E8E4D4" /></TBox>;
const Hat: React.FC = () => (
  <group rotation={[1.2, 0, 0]}>
    <TCyl r={0.2} h={0.02} color="#E8C46A" /><TCyl r={0.09} r2={0.1} h={0.08} pos={[0, 0.05, 0]} color="#E3BC5E" /><TCyl r={0.101} h={0.03} pos={[0, 0.02, 0]} color="#C8302A" outline={0} />
  </group>
);

// the stage
const T0: V3 = [0, 0, 0.3];
const B1: V3 = [1.05, 0, 0.9];
const B2: V3 = [1.65, 0, 0.2];
const B3: V3 = [0.55, 0, 1.45];
const KNEEL: Record<string, V3> = { b1: [0.75, 0, 1.15], b2: [-0.15, 0, 1.3], b3: [0.3, 0, 1.6] };

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const hook = f < 243;
  const carIn = hook ? (f >= 95) : f >= 1785;
  const carX = hook ? keys(f, [[95, -3.0], [150, 0.3]]) : keys(f, [[1785, -12], [1880, 0.3]]);
  const door = hook ? 0 : keys(f, [[1890, 0], [1912, 1]]);
  const kneeling = hook ? f >= 185 : between(f, 2858, 3390);
  const atGate = hook ? f >= 110 : between(f, 1720, 2155);   // everyone turned to the gate

  // Mang Tony
  const tPos: V3 = between(f, 1336, 1450) ? keys3(f, [[1380, T0], [1410, [0.7, 0, 0.55]]]) : between(f, 1450, 1720) ? keys3(f, [[1450, [0.7, 0, 0.55]], [1480, T0]]) : T0;
  const tRot = atGate ? 0.2 : between(f, 1400, 1450) ? face(tPos, [B1[0], B1[2]]) : f >= 2155 ? 0.15 : faceMix(T0, [1.1, 0.8]);
  const hatOn = f < 2350 || hook;
  const tBeats = hook ? [{ f: 0, a: 'sweep', ex: 'sad' }, { f: 110, a: 'idle', ex: 'neutral', look: [0, 0.1] }] : [
    { f: 243, a: 'sweep', ex: 'tired' }, { f: 620, a: 'idle', ex: 'embarrassed', look: [0.8, -0.3] }, { f: 830, a: 'sigh', ex: 'sad' },
    { f: 950, a: 'sweep', ex: 'happy' }, { f: 1100, a: 'wave', ex: 'beam' }, { f: 1160, a: 'sweep', ex: 'happy' },
    { f: 1218, a: 'idle', ex: 'neutral', look: [0.8, 0] }, { f: 1412, a: 'crouch', ex: 'sad' },
    { f: 1480, a: 'idle', ex: 'happy', look: [0.8, 0] }, { f: 1545, a: 'idle', ex: 'shocked', tempo: 'snap', look: [0.6, -0.4] }, { f: 1640, a: 'crouch', ex: 'sad' },
    { f: 1720, a: 'idle', ex: 'confused', look: [0, 0.1] }, { f: 2060, a: 'idle', ex: 'neutral', look: [0.2, 0.1] }, { f: 2160, a: 'idle', ex: 'neutral' },
    { f: 2320, a: 'proud', ex: 'neutral' }, { f: 2440, a: 'idle', ex: 'proud' }, { f: 2700, a: 'idle', ex: 'happy' },
    { f: 2900, a: 'idle', ex: 'neutral', look: [0.3, -0.3] }, { f: 3130, a: 'idle', ex: 'happy', say: 3368, mood: 'calm', look: [0.3, -0.3] }, { f: 3300, a: 'pat', ex: 'happy' },
    { f: 3390, a: 'idle', ex: 'beam', look: [0.6, -0.2] }, { f: 3640, a: 'wave', ex: 'beam' }];
  const tHand = hook || f < 950 ? <Broom /> : f < 1336 ? <Mop /> : between(f, 1450, 1505) ? <Lunchbox /> : between(f, 1700, 2350) ? undefined : !hatOn && f < 2700 ? <Hat /> : undefined;

  // the three
  const kb = (k: string, p: V3) => (kneeling ? KNEEL[k] : f >= 3570 ? (k === 'b1' ? [0.75, 0, 0.45] : k === 'b2' ? [-0.75, 0, 0.45] : [1.4, 0, 0.1]) as V3 : f >= 3390 && f < 3570 ? (k === 'b1' ? [-1.6, 0, 0.9] : k === 'b2' ? [1.9, 0, -0.2] : [-0.6, 0, -1.2]) as V3 : p);
  const p1 = kb('b1', B1), p2 = kb('b2', between(f, 1490, 1560) ? keys3(f, [[1490, B2], [1505, [0.6, 0, 0.55]], [1560, [0.6, 0, 0.55]]]) : B2), p3 = kb('b3', B3);
  const bRot = (p: V3) => (atGate ? 0.1 : kneeling ? face(p, [T0[0], T0[2]]) : f >= 3570 ? 0 : faceMix(p, [T0[0], T0[2]]));
  const bully = (base: any[]) => (hook ? [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 110, a: 'double-take', ex: 'shocked', tempo: 'snap' }, { f: 185, a: 'crouch', ex: 'horrified' }] : base);
  const b1Beats = bully([{ f: 243, a: 'point', ex: 'smug' }, { f: 330, a: 'laugh', ex: 'laughing' }, { f: 620, a: 'laugh', ex: 'laughing' }, { f: 830, a: 'point', ex: 'laughing' },
    { f: 1218, a: 'smug', ex: 'smug' }, { f: 1336, a: 'point', ex: 'smug', say: 1452, mood: 'laugh' }, { f: 1460, a: 'laugh', ex: 'laughing' },
    { f: 1720, a: 'double-take', ex: 'confused' }, { f: 2160, a: 'idle', ex: 'confused', look: [-0.6, 0] }, { f: 2440, a: 'horrified', ex: 'horrified' },
    { f: 2858, a: 'crouch', ex: 'crying' }, { f: 3390, a: 'sweep', ex: 'happy' }, { f: 3570, a: 'wave', ex: 'beam' }]);
  const b2Beats = bully([{ f: 243, a: 'laugh', ex: 'laughing' }, { f: 450, a: 'scold', ex: 'smug' }, { f: 620, a: 'laugh', ex: 'laughing' }, { f: 830, a: 'laugh', ex: 'laughing' },
    { f: 1218, a: 'smug', ex: 'smug' }, { f: 1490, a: 'walk', ex: 'smug' }, { f: 1506, a: 'grab', ex: 'smug' }, { f: 1538, a: 'give', ex: 'laughing', tempo: 'snap' }, { f: 1580, a: 'laugh', ex: 'laughing' },
    { f: 1720, a: 'double-take', ex: 'shocked' }, { f: 2160, a: 'idle', ex: 'confused', look: [-0.6, 0] }, { f: 2440, a: 'horrified', ex: 'shocked' },
    { f: 2858, a: 'crouch', ex: 'crying' }, { f: 2930, a: 'crouch', ex: 'crying', say: 3022, mood: 'calm' }, { f: 3390, a: 'sweep', ex: 'happy' }, { f: 3570, a: 'wave', ex: 'beam' }]);
  const b3Beats = bully([{ f: 243, a: 'laugh', ex: 'laughing' }, { f: 620, a: 'point', ex: 'laughing' }, { f: 830, a: 'laugh', ex: 'laughing' }, { f: 1218, a: 'smug', ex: 'smug' },
    { f: 1580, a: 'laugh', ex: 'laughing' }, { f: 1720, a: 'double-take', ex: 'confused' }, { f: 2200, a: 'thinking', ex: 'confused', say: 2312, mood: 'calm' }, { f: 2440, a: 'horrified', ex: 'horrified' },
    { f: 2858, a: 'crouch', ex: 'crying' }, { f: 3390, a: 'scoop', ex: 'happy' }, { f: 3570, a: 'wave', ex: 'beam' }]);

  // the lunchbox thrown on the floor
  const box: V3 | null = between(f, 1450, 1506) ? null : between(f, 1506, 1542) ? [0.62, 0.95, 0.75] : between(f, 1542, 1560)
    ? (() => { const u = (f - 1542) / 18; return [0.62 - u * 0.4, 0.95 + Math.sin(u * PI) * 0.3 - u * 0.9, 0.75 - u * 0.2] as V3; })() : between(f, 1560, 1665) ? [0.22, 0.05, 0.55] : null;

  // the man in the suit
  const sPath = (fr: number): V3 => keys3(fr, [[1900, [-0.7, 0, 6.3]], [1950, [-0.1, 0, 4.2]], [2010, [0.15, 0, 2.6]], [2045, [0.2, 0, 1.55]], [2700, [0.2, 0, 1.55]], [2760, [0.85, 0, 0.0]]]);
  const suitIn = hook ? false : f >= 1900;

  return (
    <>
      <SchoolFront f={f} />
      <Bucket pos={[-0.55, 0, 0.6]} />
      {carIn && <SchoolCar pos={[carX, 0, 5.2]} door={door} />}
      <Shadow pos={[tPos[0], 0.02, tPos[2]]} r={0.35} opacity={0.35} />
      <Person {...TONY} hat={hatOn ? 'straw' : undefined} pos={tPos} rotY={tRot} frame={f} tOffset={1.3} inHandR={tHand}
        track={{ voice, beats: tBeats as any }} />
      <Person {...BRIX} pos={p1} rotY={between(f, 1336, 1720) ? face(p1, [0.3, 1.9]) : bRot(p1)} frame={f} tOffset={1.6} inHandR={f >= 3390 && f < 3570 ? <Broom /> : undefined} track={{ voice, beats: b1Beats as any }} />
      <Person {...BIANCA} pos={p2} rotY={between(f, 1490, 1560) ? face(p2, [T0[0], T0[2]]) : bRot(p2)} frame={f} tOffset={0.5}
        inHandR={between(f, 1506, 1542) ? <Lunchbox /> : f >= 3390 && f < 3570 ? <Mop /> : undefined} track={{ voice, beats: b2Beats as any }} />
      <Person {...RICO} pos={between(f, 1336, 1720) ? [1.85, 0, 1.25] as V3 : p3} rotY={between(f, 2155, 2440) ? face(p3, [1.3, 2.4]) : bRot(p3)} frame={f} tOffset={2.2} track={{ voice, beats: b3Beats as any }} />
      <Person {...MATE1} pos={[-1.7, 0, 0.9]} rotY={atGate ? 0.2 : f >= 3570 ? 0.9 : faceMix([-1.7, 0, 0.9], [0, 0.3])} frame={f} tOffset={0.9}
        track={{ beats: (hook ? [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 110, a: 'idle', ex: 'shocked' }, { f: 185, a: 'crouch', ex: 'shocked' }]
          : [{ f: 243, a: 'idle', ex: 'neutral', look: [0.8, 0] }, { f: 830, a: 'laugh', ex: 'laughing' }, { f: 1100, a: 'wave', ex: 'happy' }, { f: 1160, a: 'idle', ex: 'happy' },
            { f: 1720, a: 'idle', ex: 'shocked', look: [0, 0.1] }, { f: 2440, a: 'idle', ex: 'mindblow' }, { f: 2858, a: 'idle', ex: 'teary' }, { f: 3570, a: 'wave', ex: 'beam' }]) as any }} />
      <Person {...MATE3} pos={[-2.4, 0, -0.2]} rotY={atGate ? 0.3 : 0.9} frame={f} tOffset={2.6}
        track={{ beats: (hook ? [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 185, a: 'crouch', ex: 'shocked' }]
          : [{ f: 243, a: 'idle', ex: 'neutral' }, { f: 830, a: 'laugh', ex: 'laughing' }, { f: 1100, a: 'wave', ex: 'happy' }, { f: 1720, a: 'idle', ex: 'shocked' }, { f: 2440, a: 'idle', ex: 'shocked' }, { f: 3570, a: 'wave', ex: 'beam' }]) as any }} />
      <Person {...CAST.bunso} pos={[2.6, 0, -0.9]} rotY={atGate ? 0 : -0.9} frame={f} tOffset={1.1}
        track={{ beats: (hook ? [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 185, a: 'crouch', ex: 'shocked' }]
          : [{ f: 243, a: 'idle', ex: 'neutral' }, { f: 830, a: 'laugh', ex: 'laughing' }, { f: 1720, a: 'idle', ex: 'shocked' }, { f: 2440, a: 'idle', ex: 'shocked' }, { f: 3570, a: 'wave', ex: 'beam' }]) as any }} />
      {(suitIn || (hook && f >= 150)) && <Person {...SUIT} path={hook ? () => [0.4, 0, 4.4] : sPath} rotY={hook ? PI : f < 2045 ? face([-0.7, 0, 6.3], [0.2, 1.55]) : f < 2155 ? PI + 0.3 : f < 2700 ? PI + 0.9 : f < 2760 ? face([0.2, 0, 1.55], [0.85, 0.0]) : 0.3} frame={f} tOffset={0.7}
        track={{ voice, beats: (hook ? [{ f: 150, a: 'idle', ex: 'neutral' }] : [{ f: 1900, a: 'walk', ex: 'neutral' }, { f: 2046, a: 'present', ex: 'happy', say: 2126, mood: 'calm' },
          { f: 2160, a: 'idle', ex: 'neutral' }, { f: 2440, a: 'embarrassed', ex: 'happy' }, { f: 2600, a: 'present', ex: 'happy' }, { f: 2700, a: 'walk', ex: 'happy' }, { f: 2760, a: 'idle', ex: 'happy' }]) as any }} />}
      {box && <group position={box} rotation={[between(f, 1542, 1560) ? f * 0.4 : 0.15, 0.4, 0]}><Lunchbox /></group>}
      {between(f, 1560, 1665) && [0, 1, 2, 3, 4, 5].map((i) => <TCyl key={i} r={0.035} h={0.015} pos={[0.1 + i * 0.07, 0.01, 0.45 + (i % 2) * 0.1]} color="#F2F2E6" outline={0} />)}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });

const shots: Shot[] = [
  S(0, [0.6, 1.3, 3.2], [0.6, 1.05, 0.5], 60, [[0.5, 1.25, 2.9], [0.6, 1.05, 0.5]]),                      // hook: the three laugh at the janitor
  S(100, [-1.6, 1.6, -1.6], [0.4, 0.9, 4.4], 58, [[-1.4, 1.5, -1.3], [0.4, 0.9, 4.6]], 'cut'),             // flash: the black car at the gate, all drop to their knees
  S(243, [-1.4, 2.6, 4.2], [0.4, 0.8, 0.2], 60, [[-0.6, 2.0, 3.6], [0.5, 0.9, 0.4]], 'dissolve'),           // every day: the courtyard, the janitor sweeping, the three
  S(620, [1.8, 1.2, 2.6], [0.4, 1.1, 0.5], 56, [[1.6, 1.2, 2.4], [0.3, 1.1, 0.4]]),                         // laughed at
  S(830, [-0.4, 1.5, 3.4], [0.3, 1.0, 0.3], 62, [[-0.2, 1.5, 3.1], [0.3, 1.0, 0.3]]),                       // shamed in front of everyone
  S(950, [-2.5, 1.3, 2.4], [-0.3, 1.0, 0.0], 58, [[-1.6, 1.25, 2.2], [0.0, 1.0, 0.2]], 'dissolve'),         // Mang Tony cleans, smiling
  S(1218, [1.4, 0.8, 2.4], [1.1, 1.3, 0.8], 60, [[1.2, 0.8, 2.6], [1.1, 1.3, 0.8]]),                        // the three, low angle
  S(1336, [0.1, 1.45, 3.0], [0.8, 0.9, 0.75], 54, [[0.2, 1.35, 2.8], [0.8, 0.75, 0.75]]),                       // clean our shoes
  S(1450, [-0.6, 1.3, 2.4], [0.5, 0.9, 0.5], 58, [[-0.5, 1.2, 2.2], [0.4, 0.6, 0.5]]),                      // the food thrown on the floor
  S(1710, [-1.6, 1.6, -1.6], [0.2, 0.9, 4.4], 60, [[-1.4, 1.6, -1.4], [0.3, 0.9, 4.6]], 'cut'),             // something happens: all turn to the gate, the car arrives
  S(1890, [1.6, 1.3, 2.8], [-0.4, 1.0, 5.6], 54, [[1.4, 1.3, 2.4], [0.0, 1.1, 3.2]]),                      // the man in the suit steps out
  S(2010, [-1.7, 1.5, -0.2], [0.2, 1.2, 1.5], 50, [[-1.6, 1.5, -0.1], [0.2, 1.25, 1.5]]),                     // Sir Antonio
  S(2155, [1.6, 1.3, 2.7], [0.5, 1.15, 1.35], 54, [[1.5, 1.3, 2.5], [0.5, 1.2, 1.35]]),                       // Sir? the students puzzled
  S(2313, [-1.4, 1.4, 2.3], [0.0, 1.3, 0.3], 54, [[-1.25, 1.4, 2.1], [0.0, 1.35, 0.3], 50]),                // he takes off the old hat
  S(2440, [0.5, 2.3, 3.6], [0.0, 2.2, -3.6], 58, [[0.2, 2.1, 3.2], [0.0, 2.6, -4.0], 54]),                 // the truth: the school's own name above him
  S(2700, [-1.2, 1.3, 3.0], [0.2, 1.1, 0.6], 58, [[-1.0, 1.3, 2.8], [0.2, 1.1, 0.6]]),
  S(2858, [-3.2, 1.5, 2.8], [0.3, 0.75, 0.8], 46, [[-3.0, 1.45, 2.6], [0.3, 0.7, 0.8]], 'cut'),               // they beg on their knees
  S(3056, [-1.6, 1.1, 1.8], [0.0, 1.1, 0.4], 54, [[-1.4, 1.1, 1.6], [0.0, 1.15, 0.4]]),                    // his answer
  S(3390, [-0.2, 2.2, 3.4], [0.0, 0.7, -0.2], 64, [[0.4, 1.8, 3.2], [0.1, 0.8, -0.2]], 'dissolve'),         // from then on: they help clean
  S(3570, [0.2, 1.2, 3.2], [0.1, 1.1, 0.4], 56, [[0.3, 2.6, 3.4], [0.0, 1.6, -2.0], 62]),                 // Sir Antonio
];

const film: FilmDef = {
  frames: 3760,
  voice: 'janitor-voice.wav',
  words: 'janitor-words.json',
  mouth: 'janitor-mouth.json',
  sfx: 'janitor-sfx.wav',
  shots,
  World,
};
export default film;
