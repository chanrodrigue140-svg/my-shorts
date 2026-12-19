/** carlo — Ang Dating Inaapi (1:09, Tagalog). Carlo (Jun's look, in a worn patched polo) is laughed at in class for being poor;
 *  at home his mother washes clothes for a living; he leaves school to work while she is sick; the bullies say sorry; later he
 *  defends a new kid laughed at for his old clothes. Places: Classroom (day) · Sala (dusk, laundry) · Kanto (noon, work).
 *  Cast: castPH (carloPoor, migs, santos, rosa, bunso) + two plain classmates. */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Classroom } from '../sets/Classroom';
import { Sala } from '../sets/Sala';
import { Kanto } from '../sets/Kanto';
import { Person } from '../style/Person';
import { TBox, TCyl, TSphere, Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const PI = Math.PI;
const between = (f: number, a: number, b: number) => f >= a && f < b;
const D = (d: Record<string, unknown>) => d as any;
/** rotY that turns someone at `a` to face `b` (Person faces +z at rotY 0) */
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);
/** half toward someone, half toward the lens: faces stay readable */
const faceMix = (a: V3, b: [number, number], cam: [number, number] = [0.2, 1.4]) => face(a, [(b[0] + cam[0]) / 2, (b[1] + cam[1]) / 2]);

// classmates (plain, muted: the leads stand out)
const MATE1 = { design: D({ troupe: 'standard', hair: 'pomp', garment: 'polo' }), skin: '#D8A070', color: '#C84A3A', pants: '#2A2A34', height: 1.45 };
const MATE2 = { design: D({ troupe: 'skinny', hair: 'ponytail', garment: 'blouse' }), skin: '#E8B890', color: '#E8C84A', pants: '#2A3A6A', height: 1.4 };
const MATE3 = { design: D({ troupe: 'small', hair: 'bob', garment: 'blouse', print: 'dots' }), skin: '#C89068', color: '#E07A9A', pants: '#2A2A34', height: 1.35 };
const NEWKID = { ...CAST.bunso, design: D({ troupe: 'small', hair: 'short', garment: 'polo', patch: '#B8E0A8', stain: true }), color: '#6E9A5A' };

const Bottle: React.FC = () => <group><TCyl r={0.035} h={0.2} pos={[0, 0.06, 0]} color="#BEE0F4" /><TCyl r={0.02} h={0.04} pos={[0, 0.18, 0]} color="#2E6FB8" /></group>;
const Lunchbox: React.FC = () => <TBox size={[0.2, 0.08, 0.14]} color="#E84A3C"><TBox size={[0.21, 0.02, 0.15]} pos={[0, 0.05, 0]} color="#F2C230" /></TBox>;
const Bag: React.FC = () => <TBox size={[0.3, 0.36, 0.14]} color="#4A5A7A"><TBox size={[0.2, 0.12, 0.03]} pos={[0, -0.06, 0.08]} color="#3A4A6A" /><TBox size={[0.04, 0.2, 0.02]} pos={[0.08, 0.12, -0.08]} color="#2A2A34" /></TBox>;
const Sack: React.FC = () => <TBox size={[0.4, 0.5, 0.3]} pos={[0, 0.2, 0.05]} color="#D8C8A0"><TBox size={[0.3, 0.12, 0.02]} pos={[0, 0.05, 0.16]} color="#3A7AC8" outline={0} /></TBox>;

/** the laundry corner: a big basin of soapy water, a pile of clothes, a wash board, a clothesline behind */
const Laundry: React.FC<{ f: number }> = ({ f }) => (
  <group position={[-0.6, 0, 0.9]}>
    <TCyl r={0.42} r2={0.34} h={0.26} pos={[0, 0.13, 0]} color="#3C8FE8" />
    <TCyl r={0.38} h={0.02} pos={[0, 0.24, 0]} color="#E8F2FA" outline={0} />
    {Array.from({ length: 9 }, (_, i) => <TSphere key={i} r={0.04 + (i % 3) * 0.015} pos={[Math.cos(i * 2.2) * 0.25, 0.26 + Math.sin(f / 9 + i) * 0.01, Math.sin(i * 2.2) * 0.25]} color="#FFFFFF" outline={0} />)}
    <TBox size={[0.3, 0.45, 0.03]} pos={[0.2, 0.3, -0.2]} rot={[-0.5, 0.3, 0]} color="#B8834E" />
    {['#E8A040', '#5A8AD0', '#E05A6A', '#F2F0E6'].map((c, i) => <TBox key={i} size={[0.35, 0.06, 0.3]} pos={[0.75 + (i % 2) * 0.1, 0.03 + i * 0.05, 0.1 - i * 0.04]} rot={[0, i * 0.5, 0]} color={c} />)}
  </group>
);

const World: React.FC<WorldProps> = ({ f, voice }) => {
  // ───── HOME, DUSK (563–897): Nanay Rosa washes clothes; Carlo comes home ─────
  if (between(f, 563, 897)) {
    const cPath = (fr: number): V3 => keys3(fr, [[563, [2.3, 0, 1.6]], [640, [0.55, 0, 0.75]]]);
    return (
      <>
        <Sala f={f} time="dusk" />
        <Laundry f={f} />
        <Shadow pos={[-0.15, 0.03, 0.85]} r={0.3} opacity={0.5} />
        <Person {...CAST.rosa} pos={[-0.15, 0, 0.75]} rotY={f < 690 ? -0.9 : 0.7} frame={f} tOffset={1.1}
          track={{ voice, beats: [{ f: 563, a: 'crouch', ex: 'tired', tempo: 'cut', look: [-0.6, -0.7] }, { f: 600, a: 'scoop', ex: 'tired' }, { f: 650, a: 'sigh', ex: 'tired' }, { f: 690, a: 'idle', ex: 'teary', look: [0.8, 0] },
            { f: 700, a: 'pat', ex: 'teary', say: 806, mood: 'calm' }, { f: 820, a: 'idle', ex: 'teary', look: [0.8, 0.05] }] }} />
        <Person {...CAST.carloPoor} path={cPath} rotY={f < 640 ? -2.2 : -0.9} frame={f} tOffset={0.3} inHandR={<Bag />}
          track={{ voice, beats: [{ f: 563, a: 'walk', ex: 'tired' }, { f: 642, a: 'idle', ex: 'worried', look: [-0.8, -0.3] }, { f: 700, a: 'idle', ex: 'sad', look: [-0.8, -0.2] },
            { f: 822, a: 'idle', ex: 'forced', say: 897, mood: 'calm', look: [-0.8, -0.1] }] }} />
      </>
    );
  }
  // ───── WORK, NOON (1000–1130): Carlo carries sacks on the street ─────
  if (between(f, 1000, 1130)) {
    return (
      <>
        <Kanto f={f} time="noon" />
        <Person {...CAST.carloPoor} path={(fr) => keys3(fr, [[1000, [-3.2, 0.12, 0.2]], [1130, [1.4, 0.12, 0.3]]])} rotY={PI / 2} frame={f} tOffset={0.3}
          inHandR={<Sack />} track={{ beats: [{ f: 1000, a: 'walk', ex: 'tired', tempo: 'cut' }] }} />
      </>
    );
  }
  // ───── CLASSROOM ─────
  const empty = between(f, 897, 1000);
  // the back of the room (open floor z 2.6..3.8) is the stage: Carlo in the middle, the bullies and classmates around
  const isNew = f >= 1497;                                   // the new kid's scene
  const carloPos: V3 = f < 297 ? [0.25, 0, 3.05] : f < 563 ? [0.8, 0, 0.3] : isNew ? keys3(f, [[1600, [1.0, 0, 2.7]], [1660, [-0.45, 0, 2.9]]]) : [0.25, 0, 3.05];
  const carloRot = f >= 1850 ? PI : f < 297 ? face(carloPos, [0.3, 1.2]) : f < 563 ? PI / 2 : isNew ? (f < 1600 ? faceMix(carloPos, [-1.15, 3.0]) : f < 1660 ? -PI / 2 : f < 1785 ? face(carloPos, [1.3, 2.0]) : faceMix(carloPos, [-1.15, 3.0], [0.6, 1.9])) : faceMix(carloPos, [1.25, 2.85], [-0.4, 1.6]);
  const carloBeats = [
    { f: 0, a: 'idle', ex: 'embarrassed' as const, look: [0.6, -0.4] as [number, number] },
    { f: 120, a: 'sigh', ex: 'sad' as const },
    { f: 225, a: 'idle', ex: 'nervous' as const, look: [0.8, -0.6] as [number, number] },
    { f: 300, a: 'drink', ex: 'sad' as const },
    { f: 420, a: 'idle', ex: 'embarrassed' as const, look: [0.8, 0] as [number, number] },
    { f: 505, a: 'horrified', ex: 'horrified' as const, tempo: 'snap' as const },
    { f: 1130, a: 'walk', ex: 'neutral' as const },
    { f: 1150, a: 'idle', ex: 'neutral' as const, look: [0.8, 0] as [number, number] },
    { f: 1300, a: 'pat', ex: 'happy' as const, say: 1393, mood: 'calm' as const },
    { f: 1400, a: 'proud', ex: 'proud' as const },
    { f: 1500, a: 'idle', ex: 'worried' as const, look: [0.8, 0] as [number, number] },
    { f: 1600, a: 'walk', ex: 'angry' as const },
    { f: 1665, a: 'palm-out', ex: 'angry' as const, say: 1770, mood: 'shout' as const },
    { f: 1785, a: 'beckon', ex: 'happy' as const, say: 1832, mood: 'calm' as const },
    { f: 1850, a: 'idle', ex: 'happy' as const, look: [0.7, 0] as [number, number] },
  ];
  const migsPos: V3 = isNew ? [1.9, 0, 3.55] : [1.25, 0, 2.85];
  const migsBeats = [
    { f: 0, a: 'laugh', ex: 'laughing' as const },
    { f: 215, a: 'point', ex: 'smug' as const, say: 296, mood: 'laugh' as const },
    { f: 300, a: 'idle', ex: 'smug' as const, look: [-0.8, 0] as [number, number] },
    { f: 470, a: 'grab', ex: 'smug' as const },
    { f: 500, a: 'give', ex: 'laughing' as const },
    { f: 1150, a: 'embarrassed', ex: 'embarrassed' as const },
    { f: 1222, a: 'idle', ex: 'teary' as const, say: 1290, mood: 'calm' as const, look: [-0.8, -0.2] as [number, number] },
    { f: 1300, a: 'idle', ex: 'happy' as const, look: [-0.8, 0] as [number, number] },
    { f: 1497, a: 'idle', ex: 'worried' as const, look: [-0.8, 0] as [number, number] },
  ];
  const m1Pos: V3 = f < 297 ? [-0.75, 0, 3.15] : f < 563 ? [1.6, 0, 0.95] : isNew ? [0.6, 0, 3.55] : [-0.7, 0, 2.95];
  const m1Beats = [
    { f: 0, a: 'laugh', ex: 'laughing' as const },
    { f: 300, a: 'eat', ex: 'happy' as const },
    { f: 410, a: 'point', ex: 'smug' as const, say: 500, mood: 'laugh' as const },
    { f: 1150, a: 'embarrassed', ex: 'embarrassed' as const },
    { f: 1497, a: 'laugh', ex: 'laughing' as const },
    { f: 1665, a: 'idle', ex: 'shocked' as const, look: [-0.8, 0] as [number, number], tempo: 'snap' as const },
    { f: 1750, a: 'idle', ex: 'embarrassed' as const, look: [-0.8, -0.3] as [number, number] },
  ];
  const newPath = (fr: number): V3 => keys3(fr, [[1795, [-1.15, 0, 3.0]], [1840, [-0.95, 0, 3.0]]]);
  const bagThrow = (): V3 | null => {   // the bag flies from Migs' hands to the floor
    if (!between(f, 503, 563)) return f >= 563 ? [2.5, 0.07, 1.0] : null;
    const u = Math.min(1, (f - 503) / 16);
    return [1.6 + u * 0.9, 1.0 + Math.sin(u * PI) * 0.5 - u * 0.93, 0.95 + u * 0.05];
  };
  const bt = bagThrow();
  return (
    <>
      <Classroom f={f} emptyDesk={empty} />
      {!empty && <Person {...CAST.carloPoor} pos={carloPos} rotY={carloRot} frame={f} tOffset={0.3}
        inHandR={between(f, 297, 505) ? <Bottle /> : undefined} track={{ voice, beats: carloBeats }} />}
      {empty && <Person {...CAST.santos} pos={[0.6, 0, -2.4]} rotY={0.2} frame={f} tOffset={0.8} track={{ beats: [{ f: 897, a: 'idle', ex: 'worried', tempo: 'cut', look: [0, 0] }, { f: 930, a: 'present', ex: 'sad' }] }} />}
      {(f < 563 || f >= 1130) && <Person {...CAST.migs} pos={f >= 297 && f < 563 ? [1.6, 0, 0.0] : migsPos} rotY={f >= 1850 ? PI : f >= 297 && f < 563 ? face([1.6, 0, 0], [0.8, 0.3]) : isNew ? faceMix(migsPos, [-1.15, 3.0]) : faceMix(migsPos, [0.25, 3.05], [1.3, 1.5])} frame={f} tOffset={1.4}
        inHandR={between(f, 470, 503) ? <Bag /> : undefined} track={{ voice, beats: migsBeats, pace: 1.1 }} />}
      <Person {...MATE1} pos={empty ? [-1.6, 0, 0.95] : m1Pos} rotY={empty || f >= 1850 ? PI : f < 297 || !isNew && f >= 1130 ? faceMix(m1Pos, [0.25, 3.05]) : f < 563 ? face(m1Pos, [0.8, 0.3]) : faceMix(m1Pos, [-1.15, 3.0])} frame={f} tOffset={2.0}
        inHandR={between(f, 297, 563) ? <Lunchbox /> : undefined} track={{ voice, beats: empty ? [{ f: 897, a: 'idle', ex: 'worried', tempo: 'cut', look: [0, 0.3] }] : m1Beats }} />
      <Person {...MATE2} pos={empty ? [1.6, 0, 0.95] : f < 297 ? [-1.25, 0, 2.6] : f < 563 ? [-1.6, 0, 0.95] : isNew ? [1.3, 0, 3.35] : [1.05, 0, 3.6]} rotY={empty || f >= 1850 ? PI : f < 297 ? faceMix([-1.25, 0, 2.6], [0.25, 3.05]) : f < 563 ? 0.9 : isNew ? faceMix([1.3, 0, 3.35], [-1.15, 3.0]) : faceMix([1.05, 0, 3.6], [0.25, 3.05])} frame={f} tOffset={0.6}
        inHandR={between(f, 297, 563) ? <Lunchbox /> : undefined}
        track={{ beats: [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 300, a: 'eat', ex: 'happy' }, { f: 897, a: 'idle', ex: 'sad', tempo: 'cut' }, { f: 1150, a: 'idle', ex: 'happy', look: [-0.8, 0] }, { f: 1497, a: 'laugh', ex: 'laughing' }, { f: 1665, a: 'idle', ex: 'shocked', look: [-0.8, 0] }, { f: 1850, a: 'wave', ex: 'happy' }] }} />
      <Person {...MATE3} pos={empty ? [0.0, 0, 2.45] : [-1.9, 0, 3.5]} rotY={empty || f >= 1850 ? PI : faceMix([-1.9, 0, 3.5], isNew ? [-1.15, 3.0] : [0.25, 3.05])} frame={f} tOffset={1.7}
        track={{ beats: [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 897, a: 'idle', ex: 'teary', tempo: 'cut' }, { f: 1150, a: 'idle', ex: 'happy', look: [0.8, 0] }, { f: 1497, a: 'idle', ex: 'worried', look: [0.8, 0] }, { f: 1850, a: 'idle', ex: 'beam' }] }} />
      {isNew && <Person {...NEWKID} path={newPath} rotY={f >= 1850 ? PI : f >= 1665 ? faceMix([-1.15, 0, 3.0], [-0.45, 2.9]) : face([-1.15, 0, 3.0], [0.0, 1.4])} frame={f} tOffset={0.9}
        track={{ beats: [{ f: 1497, a: 'idle', ex: 'sad', tempo: 'cut', look: [0.6, -0.4] }, { f: 1560, a: 'sigh', ex: 'teary' }, { f: 1670, a: 'idle', ex: 'shocked', look: [0.8, 0.1] }, { f: 1800, a: 'walk', ex: 'teary' }, { f: 1845, a: 'idle', ex: 'beam', look: [0.8, 0.1] }] }} />}
      {bt && <group position={bt} rotation={[f * 0.3, 0.4, 0.2]}><Bag /></group>}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans'], fly?: boolean): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}), ...(fly ? { fly } : {}) });

const shots: Shot[] = [
  S(0, [0.3, 1.0, 1.25], [0.25, 1.05, 3.1], 60, [[0.3, 1.05, 1.55], [0.25, 1.1, 3.1]]),                  // hook: low over the last desk, Carlo ringed by laughing kids
  S(90, [-1.9, 2.4, 0.9], [0.3, 0.9, 3.1], 64, [[-1.6, 2.3, 1.1], [0.3, 0.9, 3.1]]),                       // high wide: the room, the circle laughing
  S(220, [1.35, 0.75, 1.75], [1.0, 1.2, 2.9], 58, [[1.3, 0.75, 1.9], [0.95, 1.25, 2.9]], 'cut'),               // low on Migs pointing at the shoes
  S(297, [0.6, 2.0, -0.7], [1.0, 0.9, 0.5], 58, [[0.65, 1.95, -0.55], [1.0, 0.9, 0.5]], 'cut'),             // lunch: Carlo with water only, the others with lunchboxes
  S(410, [0.0, 1.25, 1.6], [1.0, 1.15, 0.4], 56, [[0.1, 1.25, 1.45], [1.0, 1.2, 0.4]]),                   // over Carlo's shoulder: wala ka na namang baon
  S(500, [2.9, 1.3, 2.6], [1.9, 0.6, 0.9], 60, [[2.8, 1.25, 2.4], [2.0, 0.5, 0.9]], 'cut'),                // hook: the bag flies and lands
  S(563, [1.6, 2.1, 3.6], [0.4, 0.8, 0.3], 64, [[1.2, 1.9, 3.2], [0.3, 0.8, 0.4]], 'cut'),                 // home at dusk: Nanay at the basin, Carlo walks in
  S(690, [1.1, 1.2, 2.0], [-0.2, 0.9, 0.7], 56, [[0.95, 1.2, 1.85], [-0.2, 0.9, 0.7]]),                   // over Carlo: pasensya na anak
  S(820, [-1.0, 1.0, 2.0], [0.5, 1.15, 0.7], 54, [[-0.85, 1.0, 1.85], [0.5, 1.15, 0.7]]),                  // Carlo: okay lang po, Nay
  S(897, [0.5, 1.2, 1.6], [0.0, 0.7, 0.3], 54, [[0.45, 1.25, 1.75], [0.0, 0.7, 0.3]], 'cut'),               // hook: Carlo's empty desk
  S(950, [-1.5, 1.6, 3.2], [0.4, 1.3, -2.3], 62, [[-1.2, 1.6, 3.0], [0.5, 1.3, -2.3]]),                    // Ma'am Santos tells the class
  S(1000, [-2.4, 1.3, 2.6], [-3.0, 1.0, 0.2], 60, [[1.8, 1.3, 2.6], [1.3, 1.0, 0.3]], 'cut'),              // Carlo carries sacks on the street
  S(1130, [0.4, 1.3, 1.3], [0.6, 1.1, 3.0], 58, [[0.4, 1.3, 1.55], [0.6, 1.1, 3.0]], 'cut'),                // back in class: the bullies say sorry
  S(1290, [-0.5, 1.2, 1.65], [0.3, 1.15, 3.05], 54, [[-0.4, 1.2, 1.8], [0.3, 1.2, 3.05]]),                  // Carlo forgives them
  S(1392, [-0.4, 0.8, 1.75], [0.25, 1.3, 3.05], 58, [[-0.35, 0.82, 1.9], [0.25, 1.4, 3.05]], 'cut'),            // hook: low on Carlo, proud
  S(1497, [-0.2, 1.5, 1.4], [-1.1, 1.0, 3.1], 58, [[-0.3, 1.45, 1.6], [-1.1, 1.0, 3.1]], 'cut'),             // the new kid laughed at
  S(1600, [0.9, 1.3, 1.5], [0.2, 1.1, 2.85], 62, [[0.85, 1.3, 1.7], [-0.35, 1.1, 2.9]]),                    // Carlo steps in: tama na
  S(1770, [0.2, 1.2, 1.75], [-0.75, 1.05, 2.95], 56, [[0.1, 1.2, 1.9], [-0.75, 1.05, 2.95]], 'cut'),             // halika, dito ka sa tabi ko
  S(1850, [-0.5, 1.2, 2.2], [-0.6, 1.0, 3.1], 56, [[-0.2, 2.6, -0.6], [-0.4, 0.9, 2.6], 64], undefined, true), // pull back and up: the two side by side, the class
];

const film: FilmDef = {
  frames: 2078,
  voice: 'carlo-voice.wav',
  words: 'carlo-words.json',
  mouth: 'carlo-mouth.json',
  sfx: 'carlo-sfx.wav',
  shots,
  World,
};
export default film;
