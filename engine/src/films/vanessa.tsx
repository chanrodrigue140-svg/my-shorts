/** vanessa — Ang Tagalinis na May-ari (2:55, Tagalog). The arrogant manager Vanessa bullies the new cleaner Aling Rosa: no lift,
 *  heavy boxes, no sitting, coffee poured on the clean floor, her bread thrown in the bin, a kind co-worker threatened.
 *  Next day a man in a suit and the directors come out of the lift, pass Vanessa and greet the cleaner: Ma'am, she is the
 *  real owner. The CCTV shows everything; Vanessa begs, is removed; Aling Rosa teaches respect; a new policy goes up.
 *  Place: Office (one floor all through). Cast: Aling Rosa (rosa, older, cleaner's uniform) · Vanessa (red blazer) ·
 *  the man in the suit (victor in navy) · directors (ben, santos) · employees bea (the kind one), jun, nena, migs. */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Office, PANTRY_SEAT } from '../sets/Office';
import { Person } from '../style/Person';
import { TBox, TCyl, TSphere, Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const PI = Math.PI;
const between = (f: number, a: number, b: number) => f >= a && f < b;
const D = (d: Record<string, unknown>) => d as any;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);

export const ROSA = { design: D({ troupe: 'standard', hair: 'bun', hairColor: '#9A9AA0', garment: 'blouse', collar: true, apron: true, wrinkles: true }), skin: '#DCA77E', color: '#4E8EA8', pants: '#2E3A48', height: 1.45 };
export const VANESSA = { design: D({ troupe: 'skinny', hair: 'long', hairColor: '#2A1A14', garment: 'blazer', inner: '#FFFFFF', lips: '#D0203A' }), skin: '#F0C49C', color: '#C8203A', pants: '#1E1E26', height: 1.55 };
export const SUIT = { ...CAST.victor, color: '#1E2A44', pants: '#1E2A44' };
const MIGS2 = { ...CAST.migs, design: D({ troupe: 'big', hair: 'undercut', garment: 'polo', collar: true }), color: '#E8E2D4' };

// props
const Mop: React.FC = () => (
  <group rotation={[0.25, 0, 0.1]}>
    <TCyl r={0.015} h={1.2} pos={[0, -0.3, 0]} color="#3A7AC8" />
    <TCyl r={0.1} r2={0.13} h={0.18} pos={[0, -0.95, 0]} color="#E8E4D4" />
  </group>
);
const Bucket: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}><TCyl r={0.17} r2={0.14} h={0.3} pos={[0, 0.15, 0]} color="#E8C030" /><TCyl r={0.15} h={0.02} pos={[0, 0.29, 0]} color="#BEDCEC" outline={0} /></group>
);
const Box: React.FC = () => <group position={[0, -0.1, 0.12]}><TBox size={[0.4, 0.34, 0.34]} color="#C8955A" /><TBox size={[0.41, 0.05, 0.35]} pos={[0, 0.05, 0]} color="#E8D8A8" outline={0} /></group>;
const MyBox: React.FC = () => (
  <group position={[0, -0.12, 0.12]}><TBox size={[0.42, 0.24, 0.3]} color="#D8B888" />
    <TBox size={[0.14, 0.18, 0.02]} pos={[-0.1, 0.18, 0]} rot={[0.2, 0, 0]} color="#C8203A" /><TCyl r={0.05} h={0.12} pos={[0.1, 0.16, 0]} color="#5AA84E" /></group>
);
const Cup: React.FC = () => <group><TCyl r={0.045} r2={0.035} h={0.12} color="#FFFFFF" /><TCyl r={0.047} h={0.03} pos={[0, 0.07, 0]} color="#5A3418" outline={0} /></group>;
const Bread: React.FC = () => <TSphere r={0.06} scale={[1.3, 0.8, 1]} color="#D8A050" />;

// time helpers: the value of the last segment that has started; a segment is a fixed value or eased keys
type Seg<T> = [number, T | [number, T][]];
const segP = (f: number, list: Seg<V3>[]): V3 => {
  let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v;
  return (Array.isArray(cur[0]) ? keys3(f, cur as [number, V3][]) : cur) as V3;
};
const segN = (f: number, list: [number, number][]) => { let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v; return cur; };

const HOOK = 259;

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const hook = f < HOOK;
  const lift = hook ? 0 : f < 4400 ? keys(f, [[2540, 0], [2575, 1], [2700, 1], [2740, 0]]) : keys(f, [[4640, 0], [4680, 1]]);
  const spill = hook ? (f < 100 ? 1 : 0) : between(f, 1240, 2417) ? keys(f, [[1240, 0], [1300, 1]]) : 0;
  const papers = !hook && between(f, 960, 1094);

  // ── Aling Rosa
  const rPos = segP(f, [[0, [-0.3, 0, -0.3]], [100, [-0.5, 0, -2.6]], [HOOK, [-3.0, 0, -3.3]],
    [701, [[705, [-0.7, 0, -3.6]], [755, [0.5, 0, -1.6]]]], [760, [0.5, 0, -1.5]], [832, [0.0, 0, -0.6]], [1094, [-0.6, 0, -0.4]],
    [1405, [-0.05, 0, 0.15]], [1547, [PANTRY_SEAT[0], 0.02, PANTRY_SEAT[2]]], [2417, [-0.8, 0, -2.2]], [2818, [-0.6, 0, -2.6]],
    [3531, [4.1, 0, 2.3]], [3982, [3.0, 0, 1.9]], [4443, [3.2, 0, 1.6]], [4709, [-0.4, 0, -1.0]], [4991, [0.4, 0, -3.0]]]);
  const rRot = segN(f, [[0, 0.5], [100, 0.1], [HOOK, 0.6], [701, 0.9], [760, -0.4], [832, -0.3], [1094, 0.7], [1405, 0.3], [1547, 0],
    [2417, 0.4], [2566, -0.7], [2818, -0.5], [2943, -0.6], [3071, 0.2], [3531, -1.7], [3982, -1.3], [4122, -1.9], [4255, -1.3], [4443, -1.6], [4709, 0], [4991, 0]]);
  const rBeats = hook ? [{ f: 0, a: 'sweep', ex: 'sad' }, { f: 100, a: 'idle', ex: 'neutral' }] : [
    { f: HOOK, a: 'sweep', ex: 'sad' }, { f: 300, a: 'idle', ex: 'scared', tempo: 'snap' }, { f: 420, a: 'sigh', ex: 'sad' }, { f: 577, a: 'idle', ex: 'embarrassed' },
    { f: 701, a: 'carry', ex: 'tired' }, { f: 760, a: 'sweep', ex: 'tired' }, { f: 832, a: 'sigh', ex: 'tired' }, { f: 870, a: 'idle', ex: 'sad' },
    { f: 905, a: 'sweep', ex: 'tired' }, { f: 958, a: 'idle', ex: 'shocked', tempo: 'snap' }, { f: 1010, a: 'idle', ex: 'sad' },
    { f: 1094, a: 'idle', ex: 'worried' }, { f: 1250, a: 'shocked-jump', ex: 'shocked' }, { f: 1309, a: 'idle', ex: 'sad' },
    { f: 1405, a: 'crouch', ex: 'sad' }, { f: 1547, a: 'eat', ex: 'happy' }, { f: 1760, a: 'idle', ex: 'embarrassed' }, { f: 1905, a: 'idle', ex: 'shocked', tempo: 'snap' }, { f: 1960, a: 'idle', ex: 'teary' },
    { f: 2220, a: 'idle', ex: 'sad' }, { f: 2417, a: 'sweep', ex: 'neutral' }, { f: 2566, a: 'idle', ex: 'confused' }, { f: 2818, a: 'idle', ex: 'neutral' },
    { f: 3071, a: 'proud', ex: 'neutral' }, { f: 3531, a: 'idle', ex: 'neutral' }, { f: 3741, a: 'idle', ex: 'sad' }, { f: 3982, a: 'proud', ex: 'neutral' },
    { f: 4255, a: 'idle', ex: 'neutral' }, { f: 4318, a: 'palm-out', ex: 'neutral', say: 4442, mood: 'calm' }, { f: 4443, a: 'idle', ex: 'sad' },
    { f: 4709, a: 'idle', ex: 'happy' }, { f: 4795, a: 'present', ex: 'happy', say: 4985, mood: 'calm' }, { f: 4991, a: 'idle', ex: 'beam' }, { f: 5150, a: 'wave', ex: 'beam' }];
  const rHand = hook ? (f < 100 ? <Mop /> : undefined)
    : between(f, HOOK, 701) || between(f, 760, 1094) || between(f, 2417, 2818) ? <Mop /> : between(f, 701, 760) ? <Box /> : between(f, 1547, 1905) ? <Bread /> : undefined;

  // ── Vanessa
  const vOn = f < 4709;
  const vPos = segP(f, [[0, [0.7, 0, 0.1]], [100, [-1.7, 0, -1.6]], [HOOK, [-1.7, 0, -2.6]], [701, [-1.3, 0, -2.3]], [760, [-0.4, 0, -2.6]],
    [832, [-0.9, 0, -0.1]], [905, [-0.8, 0, 0.0]], [1094, [0.6, 0, 0.0]], [1405, [0.9, 0, 0.4]], [1547, [1.0, 0, -0.4]],
    [1740, [[1740, [-0.6, 0, 1.2]], [1770, [-2.5, 0, 2.5]]]], [1925, [[1925, [-2.5, 0, 2.5]], [1945, [-2.8, 0, 2.85]]]], [2002, [-2.0, 0, 2.7]], [2281, [[2281, [-2.0, 0, 2.7]], [2300, [-2.3, 0, 2.2]]]],
    [2417, [0.8, 0, 0.2]], [2689, [[2700, [0.8, 0, 0.2]], [2760, [-1.7, 0, -1.6]]]], [3531, [1.7, 0, 1.4]], [4122, [2.1, 0, 1.6]],
    [4443, [[4460, [2.1, 0, 1.6]], [4640, [-2.6, 0, -3.4]]]]]);
  const vRot = segN(f, [[0, -1.6], [100, 0.4], [HOOK, -1.2], [701, -0.3], [760, 0.6], [832, 1.0], [905, 0.6], [1094, -0.9], [1309, -0.2], [1405, -1.1], [1547, 0],
    [1740, -2.2], [1772, 0.3], [1925, -0.6], [1960, 0.3], [2002, 0.5], [2281, 0.6], [2417, 0], [2689, -2.2], [2762, -0.4], [2900, 0.3], [3531, 1.2], [3741, -1.85], [4122, 1.25],
    [4443, -2.4], [4709, 0]]);
  const vBeats = hook ? [{ f: 0, a: 'point', ex: 'laughing' }, { f: 100, a: 'horrified', ex: 'horrified' }] : [
    { f: HOOK, a: 'scold', ex: 'angry', say: 385, mood: 'shout' }, { f: 386, a: 'smug', ex: 'smug' }, { f: 500, a: 'point', ex: 'smug' }, { f: 577, a: 'scold', ex: 'angry' },
    { f: 701, a: 'point', ex: 'smug' }, { f: 760, a: 'smug', ex: 'smug' }, { f: 832, a: 'palm-out', ex: 'angry' }, { f: 905, a: 'smug', ex: 'smug' },
    { f: 950, a: 'give', ex: 'smug', tempo: 'snap' }, { f: 1000, a: 'laugh', ex: 'laughing' },
    { f: 1094, a: 'hold-up', ex: 'smug' }, { f: 1240, a: 'give', ex: 'smug' }, { f: 1300, a: 'point', ex: 'angry', say: 1400, mood: 'shout' }, { f: 1405, a: 'laugh', ex: 'laughing' },
    { f: 1547, a: 'idle', ex: 'smug' }, { f: 1740, a: 'walk', ex: 'smug' }, { f: 1772, a: 'laugh', ex: 'laughing', say: 1885, mood: 'laugh' },
    { f: 1900, a: 'grab', ex: 'smug' }, { f: 1935, a: 'give', ex: 'smug', tempo: 'snap' }, { f: 1965, a: 'laugh', ex: 'laughing' },
    { f: 2002, a: 'smug', ex: 'smug' }, { f: 2230, a: 'double-take', ex: 'angry' }, { f: 2281, a: 'scold', ex: 'angry', say: 2352, mood: 'shout' }, { f: 2360, a: 'smug', ex: 'smug' },
    { f: 2417, a: 'idle', ex: 'smug' }, { f: 2566, a: 'double-take', ex: 'shocked' }, { f: 2689, a: 'embarrassed', ex: 'happy' }, { f: 2705, a: 'walk', ex: 'beam' },
    { f: 2762, a: 'offer', ex: 'beam' }, { f: 2900, a: 'idle', ex: 'confused' }, { f: 3071, a: 'shocked-jump', ex: 'shocked', tempo: 'snap' }, { f: 3110, a: 'idle', ex: 'shocked' },
    { f: 3225, a: 'idle', ex: 'confused', say: 3292, mood: 'calm' }, { f: 3300, a: 'idle', ex: 'worried' }, { f: 3434, a: 'horrified', ex: 'horrified' },
    { f: 3531, a: 'idle', ex: 'nervous' }, { f: 3741, a: 'idle', ex: 'panic' }, { f: 3910, a: 'idle', ex: 'scared' },
    { f: 4122, a: 'crouch', ex: 'crying', say: 4250, mood: 'calm' }, { f: 4300, a: 'crouch', ex: 'teary' }, { f: 4443, a: 'walk', ex: 'crying' }];
  const vHand = hook ? undefined : between(f, 1094, 1290) ? <Cup /> : between(f, 1905, 1950) ? <Bread /> : f >= 4443 ? <MyBox /> : undefined;

  // ── the man in the suit, the directors
  const suitOn = hook ? f >= 100 : f >= 2560;
  const sPos = hook ? [-1.2, 0, -2.4] as V3 : segP(f, [[0, [-3.4, 0, -4.6]], [2566, [[2566, [-3.4, 0, -4.6]], [2650, [-2.7, 0, -3.0]]]],
    [2818, [[2818, [-2.7, 0, -3.0]], [2900, [-1.2, 0, -2.4]]]], [3531, [4.1, 0, -0.5]], [4709, [0.0, 0, -2.4]], [4991, [1.4, 0, -3.2]]]);
  const sRot = hook ? -1.2 : segN(f, [[0, 0.3], [2818, 1.6], [2900, 1.4], [3071, 0.6], [3294, 1.1], [3531, -1.6], [4709, 0], [4991, -0.3]]);
  const sBeats = hook ? [{ f: 0, a: 'present', ex: 'happy' }] : [{ f: 2560, a: 'walk', ex: 'neutral' }, { f: 2650, a: 'idle', ex: 'neutral' }, { f: 2818, a: 'walk', ex: 'neutral' },
    { f: 2900, a: 'present', ex: 'happy' }, { f: 2943, a: 'idle', ex: 'happy', say: 3066, mood: 'calm' }, { f: 3100, a: 'idle', ex: 'neutral' },
    { f: 3335, a: 'present', ex: 'neutral', say: 3428, mood: 'calm' }, { f: 3531, a: 'present', ex: 'neutral' }, { f: 3646, a: 'point', ex: 'neutral' }, { f: 3741, a: 'idle', ex: 'deadpan' },
    { f: 4709, a: 'idle', ex: 'happy' }, { f: 5160, a: 'wave', ex: 'beam' }];
  const dirOn = !hook && f >= 2575;
  const d1Pos = segP(f, [[0, [-3.4, 0, -4.6]], [2575, [[2580, [-3.4, 0, -4.6]], [2670, [-3.7, 0, -3.3]]]], [3531, [2.7, 0, 0.15]], [4709, [-1.0, 0, -2.6]], [4991, [-2.6, 0, -3.6]]]);
  const d2Pos = segP(f, [[0, [-3.4, 0, -4.6]], [2575, [[2590, [-3.4, 0, -4.6]], [2680, [-2.0, 0, -3.6]]]], [3531, [4.0, 0, 3.6]], [4709, [1.0, 0, -2.7]], [4991, [2.6, 0, -3.2]]]);
  const dBeats = (k: number) => [{ f: 2575, a: 'walk', ex: 'neutral' }, { f: 2680, a: 'idle', ex: 'neutral' }, { f: 3071, a: 'idle', ex: 'deadpan' },
    { f: 3335, a: 'idle', ex: k ? 'proud' : 'neutral' }, { f: 3741, a: 'idle', ex: 'angry' }, { f: 4122, a: 'idle', ex: 'deadpan' }, { f: 4709, a: 'idle', ex: 'happy' }, { f: 5170 + k * 12, a: 'wave', ex: 'beam' }];

  // ── employees: they stand at their desks until the CCTV
  const emp = (desk: V3, cctv: V3, talk: V3, end: V3): V3 => (f >= 4991 ? end : f >= 4709 ? talk : f >= 3531 ? cctv : desk);
  const ePos = {
    bea: hook ? [1.9, 0, -1.1] as V3 : between(f, 2002, 2417) ? segP(f, [[2002, [[2140, [1.9, 0, -1.1]], [2215, [-2.6, 0, 1.5]]]], [2345, [[2345, [-2.6, 0, 1.5]], [2370, [-2.0, 0, 1.0]]]]])
      : emp([1.9, 0, -1.1], [3.5, 0, 1.3], [0.7, 0, -0.7], [-1.8, 0, -3.2]),
    jun: emp([3.5, 0, -1.1], [3.9, 0, 0.5], [-1.5, 0, -0.7], [-3.4, 0, -2.9]),
    nena: emp([1.9, 0, -2.7], [3.3, 0, 0.2], [-2.3, 0, -1.2], [1.2, 0, -2.9]),
    migs: emp([3.5, 0, -2.7], [2.8, 0, 3.7], [1.4, 0, -1.4], [-0.2, 0, -2.5]),
  };
  const eRot = (p: V3, base: number) => (f >= 4991 ? 0 : f >= 4709 ? face(p, [rPos[0], rPos[2] + 2.5]) : f >= 3531 ? (f >= 3741 && f < 4709 ? face(p, [vPos[0], vPos[2]]) : PI / 2 - 0.2) : base);
  const eBeats = (k: number) => (hook ? [{ f: 0, a: 'laugh', ex: 'laughing' }, { f: 100, a: 'idle', ex: 'shocked' }] : [
    { f: HOOK, a: 'idle', ex: 'neutral' }, { f: 1000 + k * 9, a: 'laugh', ex: 'laughing' }, { f: 1094, a: 'idle', ex: 'smug' }, { f: 1405 + k * 7, a: 'laugh', ex: 'laughing' },
    { f: 1547, a: 'idle', ex: 'neutral' }, { f: 2566 + k * 5, a: 'double-take', ex: 'shocked' }, { f: 2700, a: 'idle', ex: 'confused' },
    { f: 3335 + k * 4, a: 'shocked-jump', ex: 'shocked' }, { f: 3400, a: 'idle', ex: 'shocked' }, { f: 3531, a: 'idle', ex: 'shocked' },
    { f: 3741, a: 'idle', ex: k % 2 ? 'angry' : 'bitter' }, { f: 4122, a: 'idle', ex: 'sad' }, { f: 4709, a: 'idle', ex: 'happy' },
    { f: 4991, a: 'laugh', ex: 'beam' }, { f: 5140 + k * 10, a: 'wave', ex: 'beam' }]);
  const beaBeats = hook ? eBeats(0) : between(f, 2002, 2417) ? [{ f: 2002, a: 'idle', ex: 'worried' }, { f: 2140, a: 'walk', ex: 'worried' }, { f: 2215, a: 'offer', ex: 'worried' },
    { f: 2281, a: 'idle', ex: 'scared', tempo: 'snap' }, { f: 2345, a: 'walk', ex: 'sad' }, { f: 2370, a: 'idle', ex: 'sad' }] : eBeats(0);
  const beaRot = between(f, 2002, 2417) ? (f < 2215 ? -2.0 : f < 2345 ? -1.3 : -0.3) : eRot(ePos.bea, 0);

  return (
    <>
      <Office f={f} lift={lift} cctv={!hook && f >= 3646 && f < 4122} spill={spill} spillAt={[0.15, 0, 0.35]} papers={papers} policy={!hook && f >= 5000} />
      {(hook ? f < 100 : between(f, HOOK, 701) || between(f, 760, 1547) || between(f, 2417, 2818)) && <Bucket pos={hook || f < 701 ? (hook ? [-0.9, 0, -0.1] : [-3.6, 0, -2.9]) : f < 2417 ? [-0.5, 0, -1.6] : [-1.3, 0, -2.0]} />}
      <Shadow pos={[rPos[0], 0.02, rPos[2]]} r={0.32} opacity={0.3} />
      <Person {...ROSA} pos={rPos} rotY={rRot} frame={f} tOffset={1.3} inHandR={rHand} track={{ voice, beats: rBeats as any }} />
      {vOn && <><Shadow pos={[vPos[0], 0.02, vPos[2]]} r={0.3} opacity={0.3} />
        <Person {...VANESSA} pos={vPos} rotY={vRot} frame={f} tOffset={0.6} inHandR={vHand} track={{ voice, beats: vBeats as any }} /></>}
      {suitOn && <Person {...SUIT} pos={sPos} rotY={sRot} frame={f} tOffset={0.8} track={{ voice, beats: sBeats as any }} />}
      {dirOn && <>
        <Person {...CAST.ben} pos={d1Pos} rotY={f >= 4991 ? 0 : f >= 3531 && f < 4709 ? 1.3 : 0.5} frame={f} tOffset={2.1} track={{ beats: dBeats(0) as any }} />
        <Person {...CAST.santos} pos={d2Pos} rotY={f >= 4991 ? -0.2 : f >= 3531 && f < 4709 ? -1.6 : -0.2} frame={f} tOffset={1.7} track={{ beats: dBeats(1) as any }} />
      </>}
      <Person {...CAST.bea} pos={ePos.bea} rotY={beaRot} frame={f} tOffset={0.4} track={{ beats: beaBeats as any }} />
      <Person {...CAST.jun} pos={ePos.jun} rotY={eRot(ePos.jun, -0.2)} frame={f} tOffset={2.4} track={{ beats: eBeats(1) as any }} />
      <Person {...CAST.nena} pos={ePos.nena} rotY={eRot(ePos.nena, 0.2)} frame={f} tOffset={1.1} track={{ beats: eBeats(2) as any }} />
      <Person {...MIGS2} pos={ePos.migs} rotY={eRot(ePos.migs, -0.1)} frame={f} tOffset={2.8} track={{ beats: eBeats(3) as any }} />
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });

const shots: Shot[] = [
  S(0, [0.3, 1.4, 3.4], [0.0, 1.0, -0.1], 58, [[0.2, 1.35, 3.0], [0.0, 1.0, -0.1]]),                       // hook: she laughs at the cleaner
  S(100, [-0.9, 1.4, 1.4], [-1.3, 1.1, -2.3], 56, [[-0.9, 1.35, 1.0], [-1.3, 1.15, -2.3], 52], 'cut'),        // flash: the suit bows to the cleaner, Vanessa horrified
  S(HOOK, [-1.2, 1.4, 0.8], [-2.4, 1.1, -3.1], 56, [[-1.4, 1.35, 0.5], [-2.4, 1.1, -3.1]], 'cut'),            // HOY! no lift
  S(386, [1.2, 2.3, 2.4], [-2.2, 1.0, -3.0], 58, [[0.6, 2.0, 1.8], [-2.3, 1.0, -3.1]], 'dissolve'),          // the manager and the new cleaner
  S(577, [-1.9, 1.35, -0.6], [-2.8, 1.05, -3.3], 54, [[-2.1, 1.3, -0.9], [-2.8, 1.05, -3.3]]),                // like a slave
  S(701, [-1.2, 1.4, 1.4], [-0.2, 1.0, -2.6], 56, [[-0.9, 1.4, 1.2], [0.3, 1.0, -1.8]], 'cut'),               // heavy boxes
  S(760, [-0.8, 1.5, 2.0], [1.2, 1.0, -1.4], 58, [[-0.6, 1.5, 1.8], [1.0, 1.0, -1.4]], 'cut'),                // cleaning the office
  S(832, [-0.2, 1.3, 2.6], [-0.4, 1.0, -0.4], 56, [[-0.3, 1.3, 2.3], [-0.4, 1.05, -0.4]], 'cut'),             // no sitting
  S(905, [1.3, 1.3, 2.4], [-0.4, 0.8, -0.2], 58, [[1.1, 1.25, 2.2], [-0.4, 0.7, -0.2]], 'cut'),               // the floor dirtied on purpose
  S(1094, [0.1, 1.45, 2.1], [0.5, 1.2, 0.0], 50, [[0.15, 1.4, 1.8], [0.5, 1.2, 0.0]], 'cut'),                 // a cup of coffee
  S(1208, [-1.4, 1.1, 2.3], [0.2, 0.6, 0.2], 56, [[-1.2, 1.0, 2.1], [0.2, 0.5, 0.3]], 'cut'),                 // poured on the clean floor
  S(1309, [1.7, 1.3, 2.1], [0.4, 1.2, 0.0], 54, [[1.5, 1.3, 1.9], [0.4, 1.25, 0.0]], 'cut'),                  // clean it up!
  S(1405, [-1.6, 1.4, 2.7], [1.0, 0.9, -1.2], 58, [[-1.4, 1.4, 2.5], [0.8, 0.8, -1.0]], 'cut'),               // they laugh, she scrubs
  S(1547, [-1.6, 1.3, 4.4], [-3.2, 0.9, 2.0], 54, [[-1.8, 1.25, 4.2], [-3.2, 0.9, 2.0]], 'dissolve'),         // the pantry, simple bread
  S(1740, [-0.8, 1.4, 4.3], [-2.8, 1.0, 2.2], 56, [[-1.0, 1.4, 4.1], [-2.8, 1.05, 2.3]], 'cut'),              // Grabe!
  S(1887, [-1.0, 1.2, 4.2], [-2.6, 0.8, 2.6], 56, [[-1.2, 1.15, 4.0], [-2.5, 0.7, 2.8]], 'cut'),              // into the bin
  S(2002, [-0.4, 1.4, 4.3], [-2.4, 1.0, 1.8], 58, [[-0.6, 1.4, 4.1], [-2.4, 1.0, 1.7]], 'dissolve'),          // a co-worker wants to help
  S(2281, [-1.0, 1.3, 3.8], [-2.2, 1.2, 1.7], 52, [[-1.1, 1.3, 3.5], [-2.2, 1.25, 1.7]], 'cut'),              // threatened
  S(2417, [1.4, 2.2, 2.6], [-2.6, 1.2, -4.0], 58, [[0.8, 1.9, 2.0], [-2.8, 1.2, -4.2]], 'dissolve'),          // the next day: the lift
  S(2566, [-1.6, 1.3, -0.4], [-3.2, 1.2, -3.8], 56, [[-1.7, 1.3, -0.7], [-3.0, 1.15, -3.4]], 'cut'),          // the suit and the directors
  S(2689, [-0.3, 1.3, 1.3], [-1.6, 1.1, -1.8], 56, [[-0.5, 1.3, 1.0], [-1.7, 1.15, -1.8]], 'cut'),            // she smiles, offers her hand
  S(2818, [0.9, 1.4, 0.8], [-1.3, 1.1, -2.4], 56, [[0.7, 1.4, 0.6], [-1.1, 1.1, -2.5]], 'cut'),               // he walks past her to the cleaner
  S(2943, [-0.5, 1.4, 0.4], [-0.8, 1.2, -2.5], 50, [[-0.5, 1.35, 0.1], [-0.8, 1.2, -2.5]], 'cut'),            // Ma'am, the meeting is ready
  S(3071, [-1.4, 1.4, 0.7], [-1.7, 1.3, -1.6], 48, [[-1.45, 1.38, 0.4], [-1.7, 1.3, -1.6]], 'cut'),           // she freezes
  S(3225, [-2.7, 1.4, 0.7], [-1.2, 1.1, -2.2], 54, [[-2.6, 1.4, 0.5], [-1.2, 1.1, -2.2]], 'cut'),             // why Ma'am?
  S(3294, [0.3, 1.3, 0.5], [-0.9, 1.2, -2.4], 54, [[0.2, 1.3, 0.2], [-0.9, 1.2, -2.4]], 'cut'),               // she is the real owner
  S(3434, [-1.4, 1.4, 0.5], [-1.7, 1.3, -1.6], 50, [[-1.5, 1.38, 0.2], [-1.7, 1.3, -1.6], 44], 'cut'),        // she can't believe it
  S(3531, [0.2, 1.7, 3.6], [4.5, 1.5, 0.9], 56, [[0.5, 1.7, 3.4], [4.6, 1.5, 0.9]], 'dissolve'),              // the CCTV
  S(3741, [0.6, 1.4, -0.4], [3.0, 1.2, 1.6], 58, [[0.8, 1.4, -0.3], [3.0, 1.2, 1.6]], 'cut'),                   // everyone sees what she did
  S(3910, [0.3, 1.4, 1.0], [1.7, 1.3, 1.4], 50, [[0.45, 1.38, 1.05], [1.7, 1.3, 1.4]], 'cut'),                  // nothing to explain
  S(3982, [2.0, 1.5, 3.6], [3.0, 1.2, 1.9], 56, [[2.0, 1.45, 3.4], [3.0, 1.2, 1.9]], 'cut'),                  // the one she called useless decides
  S(4122, [1.4, 1.2, 3.6], [2.5, 0.9, 1.7], 54, [[1.5, 1.2, 3.4], [2.5, 0.9, 1.7]], 'cut'),                   // forgive me
  S(4255, [1.9, 1.4, 4.4], [3.0, 1.2, 1.7], 52, [[2.0, 1.4, 4.2], [3.1, 1.25, 1.7]], 'cut'),                // you don't need to know who I am
  S(4443, [-1.4, 1.5, 2.6], [1.4, 1.0, 1.0], 58, [[-1.2, 1.5, 2.3], [-2.4, 1.1, -3.4]], 'dissolve'),          // removed: she leaves with her box
  S(4709, [-0.4, 1.4, 2.9], [-0.4, 1.15, -1.0], 58, [[-0.4, 1.4, 2.6], [-0.4, 1.2, -1.0]], 'cut'),            // no job lowers a person
  S(4885, [-0.4, 1.35, 1.5], [-0.4, 1.3, -1.0], 50, [[-0.4, 1.35, 1.3], [-0.4, 1.3, -1.0]], 'cut'),
  S(4991, [-0.5, 1.6, 0.8], [-0.6, 1.5, -4.4], 56, [[-0.4, 1.8, 1.4], [-0.5, 1.4, -3.4], 60], 'dissolve'),    // the new policy
];

const film: FilmDef = {
  frames: 5262,
  voice: 'vanessa-voice.wav',
  words: 'vanessa-words.json',
  mouth: 'vanessa-mouth.json',
  sfx: 'vanessa-sfx.wav',
  shots,
  World,
};
export default film;
