/** ana — Sino si Ana? (2:23, Tagalog mystery). Cleaning Lola's old house, Ana finds a family picture with a third girl in it.
 *  Her mother turns pale, drops her glass, hides the photo. On its back: Para sa anak naming si Maria. At night Lola's diary:
 *  twins, Ana and Maria, born 2005; Lola, crying, says Maria went missing as a child. Next day a girl who looks exactly like Ana
 *  knocks: Maria. Mother hugs her. Maria shows another photo: Dalawa ang anak namin. Pero isa lang ang tunay na nakauwi.
 *  Lola: hindi si Maria ang nawawala. So who is Ana?
 *  Place: LumangBahay (sala, Lola's room, the front door) + an INSERT TABLE far away at x 30 for the photo / diary close-ups.
 *  Cast: Ana (bea), Maria (bea's face, mustard top), Nanay (rosa), Lola (mering). */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { LumangBahay } from '../sets/LumangBahay';
import { Person } from '../style/Person';
import { TBox, TCyl, TSphere, Shadow, useCanvasTex } from '../style/toon';
import { Glow, keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);

export const ANA = CAST.bea;
export const MARIA = { ...CAST.bea, color: '#E0A84A' };
const NANAY = CAST.rosa;
const LOLA = CAST.mering;

// ── the old family picture: father, mother, and THREE children, the girl in the middle
const drawFamily = (c: CanvasRenderingContext2D, W: number, H: number, circle: number) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#D8C29A'); g.addColorStop(1, '#B49568'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#C4A878'; c.fillRect(0, H * 0.62, W, H * 0.38);
  const person = (x: number, y: number, r: number, body: string, hair: string, long = false) => {
    c.fillStyle = body; c.beginPath(); c.ellipse(x, y + r * 2.5, r * 1.25, r * 1.8, 0, 0, 7); c.fill();
    c.fillStyle = hair; if (long) { c.beginPath(); c.ellipse(x, y + r * 0.6, r * 1.15, r * 1.5, 0, 0, 7); c.fill(); }
    c.fillStyle = '#E8CFA6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = hair; c.beginPath(); c.arc(x, y - r * 0.3, r * 1.03, Math.PI * 1.05, -0.05); c.fill();
    c.fillStyle = '#3A2A1C'; c.beginPath(); c.arc(x - r * 0.35, y + r * 0.05, r * 0.1, 0, 7); c.arc(x + r * 0.35, y + r * 0.05, r * 0.1, 0, 7); c.fill();
    c.strokeStyle = '#3A2A1C'; c.lineWidth = Math.max(2, r * 0.08); c.beginPath(); c.arc(x, y + r * 0.35, r * 0.3, 0.3, Math.PI - 0.3); c.stroke();
  };
  person(W * 0.33, H * 0.2, W * 0.07, '#6A5640', '#2A1E14');          // father
  person(W * 0.67, H * 0.22, W * 0.065, '#8A6E52', '#2A1E14', true);  // mother
  person(W * 0.2, H * 0.5, W * 0.05, '#9A8466', '#2A1E14', true);     // girl left
  person(W * 0.5, H * 0.52, W * 0.05, '#A08060', '#2A1E14', true);    // THE GIRL IN THE MIDDLE
  person(W * 0.8, H * 0.5, W * 0.05, '#7A6A54', '#2A1E14');           // boy right
  c.fillStyle = 'rgba(90,60,30,0.22)'; for (let i = 0; i < 90; i++) c.fillRect((i * 97) % W, (i * 53) % H, 3, 2);
  c.strokeStyle = 'rgba(255,250,235,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.05, H * 0.9); c.lineTo(W * 0.4, H * 0.75); c.stroke();
  c.strokeStyle = '#F4EEDC'; c.lineWidth = W * 0.03; c.strokeRect(0, 0, W, H);
  if (circle > 0) {
    c.strokeStyle = '#E8261E'; c.lineWidth = W * 0.012; c.globalAlpha = Math.min(1, circle);
    c.beginPath(); c.ellipse(W * 0.5, H * 0.6, W * 0.11, H * 0.3, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, circle)); c.stroke(); c.globalAlpha = 1;
  }
};
const drawNote = (c: CanvasRenderingContext2D, W: number, H: number, lines: string[], kind: 'back' | 'diary') => {
  if (kind === 'back') {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#EDE0C2'); g.addColorStop(1, '#D8C49C'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(120,90,50,0.18)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 131) % W, (i * 71) % H, 6 + (i % 5) * 3, 0, 7); c.fill(); }
  } else {
    c.fillStyle = '#F2E8CC'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#B8C8D8'; c.lineWidth = 2; for (let y = 90; y < H; y += 56) { c.beginPath(); c.moveTo(30, y); c.lineTo(W - 20, y); c.stroke(); }
    c.strokeStyle = '#D88A8A'; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, H); c.stroke();
    c.fillStyle = 'rgba(120,90,50,0.12)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 131) % W, (i * 71) % H, 8 + (i % 5) * 3, 0, 7); c.fill(); }
  }
  c.fillStyle = '#2A2A5A'; c.textAlign = 'left';
  let size = Math.round(H / (lines.length + 2.2)); c.font = `italic bold ${size}px serif`;
  while (Math.max(...lines.map((l) => c.measureText(l).width)) > W * 0.84 && size > 12) { size -= 2; c.font = `italic bold ${size}px serif`; }
  lines.forEach((l, i) => c.fillText(l, kind === 'diary' ? 90 : W * 0.08, (kind === 'diary' ? 80 : H * 0.18) + (i + 0.8) * size * 1.35));
};

const FamilyPhoto: React.FC<{ w: number; circle?: number }> = ({ w, circle = 0 }) => {
  const tex = useCanvasTex(640, 480, (c) => drawFamily(c, 640, 480, circle), [Math.round(circle * 30)]);
  return <mesh><planeGeometry args={[w, w * 0.75]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>;
};
const Note: React.FC<{ w: number; h: number; lines: string[]; kind: 'back' | 'diary' }> = ({ w, h, lines, kind }) => {
  const tex = useCanvasTex(800, Math.round(800 * h / w), (c) => drawNote(c, 800, Math.round(800 * h / w), lines, kind), [lines.join('|')]);
  return <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>;
};

// held props
const SmallPhoto: React.FC = () => <group rotation={[0, 0, 0]} position={[0, 0.02, 0.06]}><FamilyPhoto w={0.16} /></group>;
const Diary: React.FC = () => <group position={[0, 0.02, 0.06]}><TBox size={[0.18, 0.24, 0.04]} color="#6A2A2A" /><TBox size={[0.17, 0.22, 0.03]} pos={[0.01, 0, 0.005]} color="#F2E8CC" outline={0} /></group>;
const Glass: React.FC = () => <TCyl r={0.035} r2={0.03} h={0.11} color="#BEDCEC" opacity={0.6} />;
const Broom: React.FC = () => (
  <group rotation={[0.2, 0, 0.15]}><TCyl r={0.015} h={1.1} pos={[0, -0.25, 0]} color="#C8A060" /><TCyl r={0.1} r2={0.04} h={0.32} pos={[0, -0.9, 0]} color="#D8C078" /></group>
);
const PhotoBox: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <TBox size={[0.5, 0.26, 0.38]} pos={[0, 0.13, 0]} color="#B8895A" />
    <TBox size={[0.5, 0.02, 0.2]} pos={[0, 0.3, -0.24]} rot={[-1.2, 0, 0]} color="#A87A4C" />
    {[0, 1, 2, 3, 4].map((i) => <TBox key={i} size={[0.13, 0.002, 0.1]} pos={[-0.15 + i * 0.075, 0.24 + (i % 2) * 0.01, -0.05 + (i % 3) * 0.06]} rot={[0, i * 0.5, 0]} color={i % 2 ? '#D8C29A' : '#C4A878'} outline={0} />)}
    {[0, 1, 2].map((i) => <TBox key={i} size={[0.13, 0.002, 0.1]} pos={[0.35 + i * 0.06, 0.003, 0.1 - i * 0.12]} rot={[0, i * 0.8, 0]} color="#D8C29A" outline={0} />)}
  </group>
);

/** the insert table at x 30: a lamp-lit narra tabletop and an old wall, with one hero item standing on a little easel */
const IX = 30;
const InsertTable: React.FC<{ f: number; item: React.ReactNode; night?: boolean }> = ({ item, night }) => (
  <group>
    <group position={[IX, 0, 0]}>
      <TBox size={[3, 0.08, 1.6]} pos={[0, 0.76, -0.2]} color="#6A4028" />
      <TBox size={[4, 3, 0.1]} pos={[0, 1.5, -1.0]} color={night ? '#3A2A1E' : '#8A5A36'} />
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <TBox key={x} size={[0.04, 3, 0.02]} pos={[x, 1.5, -0.94]} color="#5A3A22" outline={0} />)}
      <TBox size={[0.06, 0.4, 0.06]} pos={[0, 0.98, -0.12]} rot={[0.35, 0, 0]} color="#3A2414" />
      <group position={[0, 1.3, 0]}>{item}</group>
      <TCyl r={0.05} h={0.14} pos={[-0.42, 0.87, 0.12]} color="#E8E0D0" /><TSphere r={0.016} pos={[-0.42, 0.95, 0.12]} color="#FFD070" emissive="#FFB040" emissiveIntensity={2} outline={0} />
      <Glow pos={[-0.42, 0.97, 0.15]} size={0.4} color="#FFC060" opacity={0.6} />
      <pointLight position={[-0.3, 1.6, 0.8]} color="#FFE2B8" intensity={night ? 3 : 4} distance={4} />
    </group>
  </group>
);

type Seg<T> = [number, T | [number, T][]];
const segP = (f: number, list: Seg<V3>[]): V3 => {
  let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v;
  return (Array.isArray(cur[0]) ? keys3(f, cur as [number, V3][]) : cur) as V3;
};
const segN = (f: number, list: [number, number][]) => { let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v; return cur; };

const NIGHT = [1494, 2675];
const INSERTS: [number, number][] = [[0, 110], [503, 679], [1215, 1313], [1814, 2000], [3612, 3740]];

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const night = between(f, NIGHT[0], NIGHT[1]);
  const ins = INSERTS.find(([a, b]) => between(f, a, b));
  const insItem = !ins ? null
    : ins[0] === 0 ? <FamilyPhoto w={0.62} circle={keys(f, [[50, 0], [95, 1]])} />
    : ins[0] === 503 ? <FamilyPhoto w={0.62} circle={keys(f, [[600, 0], [650, 1]])} />
    : ins[0] === 1215 ? <Note w={0.62} h={0.465} kind="back" lines={['Para sa anak', 'naming si Maria.']} />
    : ins[0] === 1814 ? <Note w={0.5} h={0.66} kind="diary" lines={['Taong 2005.', 'Ipinanganak ang', 'kambal kong apo.', 'Si Ana at Maria.']} />
    : <Note w={0.62} h={0.465} kind="back" lines={['Dalawa ang anak namin.', 'Pero isa lang ang', 'tunay na nakauwi.']} />;

  // ── Ana
  const aPos = segP(f, [[0, [0.0, 0, -0.6]], [203, [-0.5, 0, -0.8]], [332, [-0.05, 0, -0.65]], [679, [0.0, 0, -0.6]],
    [1000, [[1040, [0.0, 0, -0.6]], [1095, [2.2, 0, -3.85]]]], [1494, [[1494, [-1.4, 0, 0.4]], [1590, [-3.7, 0, -1.6]]]],
    [2675, [0.4, 0, -0.2]], [2800, [[2800, [0.4, 0, -0.2]], [2900, [3.2, 0, 2.3]]]]]);
  const aRot = segN(f, [[0, 0.2], [203, 0.6], [332, -0.5], [433, 0.3], [679, 0.4], [730, 0.9], [1040, 2.6], [1100, 0.2],
    [1494, -2.3], [1590, -0.5], [1685, 0.3], [2000, 0.3], [2275, 0.9], [2675, 0.9], [2800, 1.2], [2900, 0.4], [3338, 0.9],
    [3487, 0.3], [3740, 0.9], [3915, -1.4], [4112, -2.4]]);
  const aBeats = [{ f: 0, a: 'hold-up', ex: 'horrified' }, { f: 203, a: 'sweep', ex: 'neutral' }, { f: 332, a: 'crouch', ex: 'confused' },
    { f: 433, a: 'hold-up', ex: 'confused' }, { f: 525, a: 'hold-up', ex: 'shocked', tempo: 'snap' }, { f: 679, a: 'wave', ex: 'worried' }, { f: 730, a: 'present', ex: 'confused' },
    { f: 850, a: 'shocked-jump', ex: 'shocked' }, { f: 900, a: 'idle', ex: 'confused' }, { f: 1000, a: 'idle', ex: 'thinking', look: [0.6, -0.2] },
    { f: 1040, a: 'walk', ex: 'nervous' }, { f: 1095, a: 'grab', ex: 'nervous' }, { f: 1111, a: 'hold-up', ex: 'confused' }, { f: 1313, a: 'thinking', ex: 'confused' },
    { f: 1494, a: 'walk', ex: 'nervous' }, { f: 1595, a: 'point', ex: 'confused' }, { f: 1650, a: 'grab', ex: 'confused' }, { f: 1685, a: 'hold-up', ex: 'thinking' },
    { f: 2000, a: 'hold-up', ex: 'mindblow', tempo: 'snap' }, { f: 2070, a: 'hold-up', ex: 'shocked' }, { f: 2158, a: 'hold-up', ex: 'worried' },
    { f: 2240, a: 'double-take', ex: 'scared', tempo: 'snap' }, { f: 2300, a: 'idle', ex: 'teary' }, { f: 2500, a: 'idle', ex: 'crying' },
    { f: 2675, a: 'idle', ex: 'confused', look: [0.8, 0] }, { f: 2800, a: 'walk', ex: 'confused' }, { f: 2900, a: 'idle', ex: 'shocked' },
    { f: 3067, a: 'idle', ex: 'confused' }, { f: 3338, a: 'idle', ex: 'confused' }, { f: 3487, a: 'hold-up', ex: 'confused' },
    { f: 3700, a: 'hold-up', ex: 'horrified' }, { f: 3740, a: 'idle', ex: 'scared' }, { f: 3915, a: 'idle', ex: 'scared' },
    { f: 4112, a: 'horrified', ex: 'horrified', tempo: 'snap' }, { f: 4200, a: 'idle', ex: 'panic' }];
  const aHand = between(f, 0, 203) || between(f, 433, 980) || between(f, 1095, 1494) || between(f, 3487, 3740) ? <SmallPhoto />
    : between(f, 203, 332) ? <Broom /> : between(f, 1650, 2386) ? <Diary /> : undefined;

  // ── Nanay
  const nOn = between(f, 679, 1060) || f >= 2675;
  const nPos = segP(f, [[0, [3.6, 0, 1.0]], [679, [[700, [3.4, 0, 1.2]], [790, [1.0, 0, -0.3]]]], [910, [[935, [1.0, 0, -0.3]], [990, [2.6, 0, -3.95]]]],
    [997, [[1000, [2.6, 0, -3.95]], [1058, [4.2, 0, -1.6]]]], [2675, [[2700, [2.4, 0, 0.4]], [2760, [4.25, 0, 1.4]]]], [2790, [[2790, [4.25, 0, 1.4]], [2820, [3.7, 0, 0.9]]]],
    [3067, [[3067, [3.7, 0, 0.9]], [3100, [3.85, 0, 1.25]]]], [3740, [[3857, [3.85, 0, 1.25]], [3910, [4.3, 0, 0.3]]]]]);
  const nRot = segN(f, [[0, -2.0], [790, -0.6], [935, 2.6], [990, 3.1], [1000, 2.4], [2675, 1.6], [2760, 1.6], [2820, 0.7], [3067, 1.2], [3338, -0.3], [3740, -0.6]]);
  const nBeats = [{ f: 679, a: 'walk', ex: 'neutral' }, { f: 790, a: 'idle', ex: 'neutral' }, { f: 807, a: 'idle', ex: 'scared', tempo: 'snap' }, { f: 847, a: 'horrified', ex: 'horrified' },
    { f: 910, a: 'grab', ex: 'angry', tempo: 'snap' }, { f: 935, a: 'walk', ex: 'nervous' }, { f: 990, a: 'give', ex: 'nervous' }, { f: 1000, a: 'walk', ex: 'worried' },
    { f: 2675, a: 'walk', ex: 'neutral' }, { f: 2760, a: 'grab', ex: 'neutral' }, { f: 2800, a: 'idle', ex: 'confused' }, { f: 2860, a: 'shocked-jump', ex: 'shocked' },
    { f: 3067, a: 'pat', ex: 'crying' }, { f: 3196, a: 'pat', ex: 'teary' }, { f: 3338, a: 'idle', ex: 'teary' }, { f: 3740, a: 'idle', ex: 'scared' },
    { f: 3813, a: 'palm-out', ex: 'horrified' }, { f: 3857, a: 'walk', ex: 'scared' }, { f: 3910, a: 'idle', ex: 'scared' }];
  const glassInHand = between(f, 679, 847);
  const glassFall = between(f, 847, 866) ? (() => { const u = (f - 847) / 19; return [0.78, 0.95 - u * u * 0.9, -0.15] as V3; })() : null;
  const shards = between(f, 866, 1494);

  // ── Lola
  const lOn = between(f, 2158, 2675) || f >= 2675;
  const lPos = segP(f, [[0, [-1.6, 0, 0.8]], [2158, [[2225, [-1.6, 0, 0.8]], [2290, [-2.9, 0, -0.6]]]], [2386, [[2420, [-2.9, 0, -0.6]], [2460, [-3.0, 0, -1.05]]]],
    [2675, [1.0, 0, 0.2]], [3067, [[3150, [1.0, 0, 0.2]], [3230, [2.2, 0, 0.8]]]]]);
  const lRot = segN(f, [[0, -2.3], [2275, -0.3], [2420, -1.6], [2470, -1.4], [2675, 0.8], [3150, 1.0], [3915, 0.6]]);
  const lBeats = [{ f: 2158, a: 'walk', ex: 'sad' }, { f: 2290, a: 'idle', ex: 'crying' }, { f: 2386, a: 'walk', ex: 'crying' }, { f: 2460, a: 'pat', ex: 'crying' },
    { f: 2560, a: 'idle', ex: 'teary' }, { f: 2675, a: 'idle', ex: 'neutral' }, { f: 2860, a: 'idle', ex: 'shocked' }, { f: 3067, a: 'idle', ex: 'teary' },
    { f: 3150, a: 'walk', ex: 'teary' }, { f: 3230, a: 'idle', ex: 'sad' }, { f: 3740, a: 'idle', ex: 'worried' },
    { f: 3915, a: 'sigh', ex: 'sad' }, { f: 3971, a: 'idle', ex: 'teary', say: 4105, mood: 'calm' }, { f: 4112, a: 'idle', ex: 'sad' }];

  // ── Maria
  const mOn = f >= 2764;
  const mPos = segP(f, [[0, [5.9, 0, 1.5]], [2868, [[2870, [5.9, 0, 1.5]], [2930, [4.35, 0, 1.75]]]]]);
  const mRot = segN(f, [[0, -1.57], [2930, -0.6], [3338, -1.4], [3487, -0.9]]);
  const mBeats = [{ f: 2764, a: 'idle', ex: 'neutral' }, { f: 2870, a: 'walk', ex: 'neutral' }, { f: 2930, a: 'idle', ex: 'neutral' },
    { f: 3067, a: 'idle', ex: 'teary' }, { f: 3196, a: 'idle', ex: 'happy' }, { f: 3338, a: 'present', ex: 'neutral' }, { f: 3487, a: 'idle', ex: 'deadpan' },
    { f: 3740, a: 'idle', ex: 'smug' }, { f: 4112, a: 'idle', ex: 'deadpan' }];

  const door = keys(f, [[2764, 0], [2790, 1]]);
  return (
    <>
      <LumangBahay f={f} night={night} door={f >= 2675 ? door : 0} />
      {ins && <InsertTable f={f} item={insItem} night={ins[0] === 1814} />}
      {f < 1494 && <PhotoBox pos={[-0.6, 0, -0.45]} />}
      {glassFall && <group position={glassFall} rotation={[(f - 847) * 0.3, 0, 0]}><Glass /></group>}
      {shards && [[0.78, -0.15], [0.9, -0.05], [0.66, -0.25], [0.84, -0.32], [0.7, 0.02]].map(([x, z], i) =>
        <TBox key={i} size={[0.05, 0.01, 0.03]} pos={[x, 0.01, z]} rot={[0, i * 1.3, 0]} color="#CFE6F2" outline={0} />)}
      {shards && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.78, 0.004, -0.15]}><circleGeometry args={[0.22, 20]} /><meshStandardMaterial color="#B8D4E4" transparent opacity={0.5} /></mesh>}
      <Shadow pos={[aPos[0], 0.02, aPos[2]]} r={0.28} opacity={0.3} />
      <Person {...ANA} pos={aPos} rotY={aRot} frame={f} tOffset={0.4} inHandR={aHand} track={{ voice, beats: aBeats as any }} />
      {nOn && <><Shadow pos={[nPos[0], 0.02, nPos[2]]} r={0.3} opacity={0.3} />
        <Person {...NANAY} pos={nPos} rotY={nRot} frame={f} tOffset={1.2} inHandR={glassInHand ? <Glass /> : between(f, 930, 990) ? <SmallPhoto /> : undefined} track={{ voice, beats: nBeats as any }} /></>}
      {lOn && <><Shadow pos={[lPos[0], 0.02, lPos[2]]} r={0.28} opacity={0.3} />
        <Person {...LOLA} pos={lPos} rotY={lRot} frame={f} tOffset={2.0} track={{ voice, beats: lBeats as any }} /></>}
      {mOn && <><Shadow pos={[mPos[0], 0.02, mPos[2]]} r={0.28} opacity={0.3} />
        <Person {...MARIA} pos={mPos} rotY={mRot} frame={f} tOffset={1.6} inHandR={between(f, 3338, 3487) ? <SmallPhoto /> : undefined} track={{ voice, beats: mBeats as any }} /></>}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });
const I = (f: number, push: [V3, V3, number?], trans: Shot['trans'] = 'cut') => S(f, [IX, 1.3, 1.75], [IX, 1.3, 0], 50, push, trans);

const shots: Shot[] = [
  S(0, [IX, 1.3, 1.75], [IX, 1.3, 0], 50, [[IX, 1.25, 0.9], [IX, 1.22, 0], 44]),                                  // hook: the photo, who is the third child?
  S(110, [0.2, 1.4, 1.5], [0.0, 1.25, -0.6], 50, [[0.2, 1.38, 1.2], [0.0, 1.28, -0.6], 46], 'cut'),               // Ana horrified
  S(203, [3.4, 2.2, 3.6], [-0.4, 1.0, -1.8], 60, [[2.8, 1.9, 3.0], [-0.4, 1.0, -1.6]], 'dissolve'),               // Lola's old house, Ana cleaning
  S(332, [0.6, 1.2, 1.6], [-0.4, 0.5, -0.6], 56, [[0.5, 1.15, 1.4], [-0.4, 0.45, -0.6]], 'cut'),                  // a box of old photos
  S(433, [0.5, 1.35, 1.5], [-0.1, 1.1, -0.6], 52, [[0.45, 1.35, 1.3], [-0.1, 1.15, -0.6]]),                       // a family picture
  I(503, [[IX, 1.22, 0.9], [IX, 1.22, 0], 44]),                                                                   // the girl in the middle
  S(679, [-0.6, 1.4, 2.6], [0.6, 1.1, -0.4], 58, [[-0.5, 1.4, 2.3], [0.7, 1.1, -0.4]], 'cut'),                    // she calls her mother
  S(807, [1.7, 1.4, 1.4], [1.0, 1.25, -0.3], 50, [[1.6, 1.4, 1.2], [1.0, 1.28, -0.3], 46], 'cut'),                // the mother turns pale
  S(847, [1.4, 0.6, 1.4], [0.85, 0.4, -0.1], 56, [[1.3, 0.5, 1.2], [0.8, 0.25, -0.15]], 'cut'),                   // the glass falls
  S(910, [0.4, 1.6, 2.0], [1.8, 1.0, -2.8], 60, [[0.6, 1.6, 1.6], [2.2, 1.0, -3.4]], 'cut'),                      // she takes it and hides it
  S(997, [1.0, 1.4, -1.6], [2.4, 1.0, -3.8], 58, [[1.2, 1.4, -1.8], [2.3, 1.0, -3.9]], 'cut'),                    // Ana takes it back in secret
  S(1111, [1.9, 1.35, -2.3], [2.2, 1.2, -3.85], 50, [[1.95, 1.35, -2.5], [2.2, 1.2, -3.85]], 'cut'),              // she turns it over
  I(1215, [[IX, 1.3, 1.55], [IX, 1.3, 0], 48]),                                                                    // Para sa anak naming si Maria
  S(1313, [2.1, 1.4, -2.3], [2.2, 1.3, -3.85], 48, [[2.15, 1.38, -2.6], [2.2, 1.3, -3.85], 44], 'cut'),           // who is Maria?
  S(1494, [-0.8, 1.6, 2.0], [-3.0, 1.0, -1.2], 60, [[-1.2, 1.55, 1.6], [-3.4, 1.0, -1.6]], 'dissolve'),          // night: Lola's room
  S(1595, [-2.6, 1.3, 0.2], [-4.2, 0.9, -1.9], 54, [[-2.8, 1.3, 0.0], [-4.2, 0.95, -1.9]], 'cut'),               // an old diary
  S(1685, [-2.6, 1.4, 0.4], [-3.6, 1.3, -1.6], 50, [[-2.75, 1.4, 0.1], [-3.6, 1.3, -1.6]], 'cut'),               // she reads
  I(1814, [[IX, 1.3, 1.5], [IX, 1.3, 0], 48]),                                                                    // Taong 2005: twins
  S(2000, [-3.1, 1.4, -0.2], [-3.6, 1.35, -1.6], 46, [[-3.2, 1.4, -0.5], [-3.6, 1.38, -1.6], 40], 'cut'),         // her eyes go wide
  S(2158, [-3.3, 1.45, 1.6], [-3.2, 1.1, -1.2], 60, [[-3.2, 1.45, 1.4], [-3.1, 1.1, -1.1]], 'cut'),                 // footsteps behind her
  S(2275, [-2.2, 1.4, 1.2], [-2.9, 1.25, -0.6], 50, [[-2.3, 1.4, 0.9], [-2.9, 1.28, -0.6]], 'cut'),               // Lola, crying
  S(2386, [-2.4, 1.4, 1.4], [-3.3, 1.1, -1.2], 56, [[-2.6, 1.4, 1.1], [-3.3, 1.1, -1.3]]),                        // Maria went missing long ago
  S(2675, [0.2, 1.6, 3.2], [4.6, 1.2, 1.4], 58, [[0.5, 1.6, 3.0], [4.6, 1.2, 1.4]], 'dissolve'),                   // next day: a knock
  S(2764, [2.3, 1.4, 3.4], [5.5, 1.2, 1.5], 50, [[2.6, 1.4, 3.2], [5.6, 1.2, 1.5], 46], 'cut'),                   // a girl outside
  S(2868, [3.0, 1.4, 3.6], [4.4, 1.25, 1.7], 48, [[3.1, 1.4, 3.4], [4.4, 1.25, 1.7]], 'cut'),                     // she looks exactly like Ana
  S(2945, [3.4, 1.4, 4.6], [3.8, 1.2, 2.0], 56, [[3.5, 1.4, 4.4], [3.8, 1.2, 2.0]], 'cut'),                        // same eyes, same hair
  S(3067, [2.2, 1.4, 3.6], [4.0, 1.1, 1.6], 54, [[2.4, 1.4, 3.4], [4.0, 1.1, 1.5]], 'cut'),                       // the mother hugs her
  S(3196, [0.6, 1.8, 4.2], [3.4, 1.0, 1.4], 60, [[0.9, 1.7, 4.0], [3.4, 1.0, 1.4]], 'cut'),                       // their lost daughter
  S(3338, [3.0, 1.35, 4.2], [3.8, 1.2, 2.0], 50, [[3.1, 1.35, 4.0], [3.8, 1.2, 2.0]], 'cut'),                     // Maria takes out an old photo
  S(3487, [2.6, 1.4, 4.1], [3.2, 1.3, 2.3], 52, [[2.65, 1.4, 3.9], [3.2, 1.3, 2.3], 48], 'cut'),                      // Ana looks
  I(3612, [[IX, 1.3, 1.55], [IX, 1.3, 0], 48]),                                                                    // Dalawa ang anak namin...
  S(3740, [3.4, 1.4, 4.3], [4.0, 1.1, 0.9], 58, [[3.5, 1.4, 4.1], [4.1, 1.1, 0.7]], 'cut'),                       // the mother backs away
  S(3915, [1.0, 1.4, 2.8], [2.2, 1.3, 0.8], 50, [[1.15, 1.4, 2.6], [2.2, 1.3, 0.8], 46], 'cut'),                  // Lola speaks
  S(4112, [1.9, 1.4, 1.0], [3.2, 1.3, 2.3], 48, [[2.2, 1.38, 1.3], [3.2, 1.3, 2.3], 42], 'cut'),                 // who is Ana?
];

const film: FilmDef = {
  frames: 4305,
  voice: 'ana-voice.wav',
  words: 'ana-words.json',
  mouth: 'ana-mouth.json',
  sfx: 'ana-sfx.wav',
  shots,
  World,
};
export default film;
