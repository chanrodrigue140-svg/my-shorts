/** bakod — Bawal lumabas (3:24, Tagalog mystery, first person). Barangay San Roque is shut in by a 50-metre wall with no gate; the elders
 *  say a giant with a branch nose and ember eyes walks outside it. An old plane drops supplies by parachute; the list goes up on a balloon.
 *  Junjun climbs the wall, a shadow crosses the moon, he is gone. Nico climbs: no giant, only paddies, a highway, a town, and an airstrip
 *  with the old plane. The wall hides the way out. Junjun stands by the plane, alive. Below, the elders watch; the kapitan erases Nico's name.
 *  Places: Bakod (inside, the wall, outside) + a paper insert at x 300.
 *  Cast: Nico (carloPoor), Junjun (jun, red / clean white), Kapitan (victor), Lola Mering, Ben, Nena, Berto, Nanay (rosa). */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Bakod, WALL_H, PARKED, MOON } from '../sets/Bakod';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow, useCanvasTex } from '../style/toon';
import { Lights, Glow, keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;

export const NICO = CAST.carloPoor;
export const JUNJUN = { ...CAST.jun, color: '#D84A3A' };
const JUNJUN_CLEAN = { ...CAST.jun, color: '#F4F4EE' };
const KAP = CAST.victor;

type Seg<T> = [number, T | [number, T][]];
const segP = (f: number, list: Seg<V3>[]): V3 => {
  let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v;
  return (Array.isArray(cur[0]) ? keys3(f, cur as [number, V3][]) : cur) as V3;
};
const segN = (f: number, list: [number, number][]) => { let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v; return cur; };

const NIGHT: [number, number][] = [[1087, 1872], [2848, 6200]];
const INSERTS: [number, number][] = [[2413, 2498], [5830, 5938]];
const H = WALL_H;

// ── the paper inserts: the supply list, and the list of names
const drawList = (c: CanvasRenderingContext2D, W: number, Hh: number, kind: 'supply' | 'names', strike: number) => {
  c.fillStyle = '#F2E8CC'; c.fillRect(0, 0, W, Hh);
  c.strokeStyle = '#B8C8D8'; c.lineWidth = 2; for (let y = 120; y < Hh; y += 70) { c.beginPath(); c.moveTo(30, y); c.lineTo(W - 30, y); c.stroke(); }
  c.fillStyle = 'rgba(120,90,50,0.12)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 131) % W, (i * 71) % Hh, 8 + (i % 5) * 3, 0, 7); c.fill(); }
  c.fillStyle = '#2A2A5A'; c.font = 'bold 54px serif'; c.textAlign = 'left';
  const lines = kind === 'supply' ? ['KAILANGAN:', 'Bigas - 10 sako', 'Delata - 5 kahon', 'Gamot sa ubo', 'Gaas - 3 galon', 'Kandila'] :
    ['MGA TAGA SAN ROQUE', '1. Aling Nena', '2. Mang Ben', '3. Junjun', '4. Nico', '5. Berto'];
  lines.forEach((l, i) => c.fillText(l, 50, 95 + i * 70 + (i === 0 ? 0 : 10)));
  if (kind === 'names') {
    c.strokeStyle = '#2A2A5A'; c.lineWidth = 8; c.beginPath(); c.moveTo(40, 95 + 3 * 70 - 8); c.lineTo(330, 95 + 3 * 70 - 18); c.stroke();
    if (strike > 0) { c.strokeStyle = '#C8201A'; c.lineWidth = 12; c.beginPath(); c.moveTo(40, 95 + 4 * 70 - 6); c.lineTo(40 + 300 * Math.min(1, strike), 95 + 4 * 70 - 14); c.stroke(); }
  }
};
const ListCard: React.FC<{ kind: 'supply' | 'names'; strike?: number }> = ({ kind, strike = 0 }) => {
  const tex = useCanvasTex(600, 520, (c) => drawList(c, 600, 520, kind, strike), [kind, Math.round(strike * 30)]);
  return <mesh><planeGeometry args={[0.6, 0.52]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>;
};
const IX = 300;
const Insert: React.FC<{ item: React.ReactNode }> = ({ item }) => (
  <group>
    <Lights keyColor="#FFE8C8" keyPos={[1, 3, 3]} keyI={1.6} fill="#C8B8A8" fillI={0.8} amb={0.5} shadowBox={3} target={[IX, 1.3, 0]} rim="#FFE0B0" />
    <TBox size={[3, 3, 0.1]} pos={[IX, 1.3, -0.3]} color="#6A4028" />
    {[-1, -0.5, 0, 0.5, 1].map((x) => <TBox key={x} size={[0.03, 3, 0.02]} pos={[IX + x, 1.3, -0.24]} color="#4A2A18" outline={0} />)}
    <group position={[IX, 1.3, 0]} rotation={[0, 0, -0.03]}>{item}</group>
  </group>
);

const Paper: React.FC = () => <TBox size={[0.2, 0.26, 0.01]} pos={[0, 0.02, 0.06]} color="#F4EEDC" />;
const Slipper: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos} rotation={[0, 0.6, 0]}>
    <TBox size={[0.11, 0.025, 0.27]} pos={[0, 0.013, 0]} color="#2E6FB8" round={0.02} />
    <TBox size={[0.1, 0.03, 0.02]} pos={[0, 0.04, 0.06]} color="#E8E8E8" outline={0} />
  </group>
);

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const night = NIGHT.some(([a, b]) => between(f, a, b));
  const ins = INSERTS.find(([a, b]) => between(f, a, b));

  // ── extras of the world
  const giantX = f < 1610 ? -4 : keys(f, [[1610, -4], [1753, 9]]);
  const giant = between(f, 1176, 1872) ? { pos: [giantX, 0, -8] as V3, rotY: 0, eyes: 1 } : null;
  const flying: { pos: V3; rotY?: number; roll?: number; dark?: boolean }[] = [];
  if (between(f, 1994, 2283)) flying.push({ pos: [keys(f, [[1994, -55], [2283, 45]]), 26, 6], rotY: 0, roll: -0.05 });
  if (between(f, 2705, 2848)) flying.push({ pos: [keys(f, [[2705, -30], [2848, 22]]), keys(f, [[2705, 22], [2848, 9]]), keys(f, [[2705, 6], [2848, -14]])], rotY: 0.35, roll: 0.08 });
  if (between(f, 3077, 3200)) flying.push({ pos: [keys(f, [[3080, -32], [3200, 26]]), 28, -30], dark: true });
  if (between(f, 4859, 5061)) flying.push({ pos: [keys(f, [[4862, -32], [5000, 26]]), 28, -30] });
  const dropU = keys(f, [[2182, 0], [2283, 1]]);
  const crates = between(f, 2182, 2283) ? [[-3, 5], [0.5, 6.5], [3.5, 4.5], [-1.2, 8]].map(([x, z], i) => ({ pos: [x + i * 0.3, 26 - (26 - 0) * Math.min(1, dropU * (1 + i * 0.08)), z] as V3, chute: true }))
    : between(f, 2283, 2498) ? [{ pos: [-1.5, 0, 4.5] as V3, chute: false, open: true }, { pos: [1.4, 0, 5.4] as V3, chute: false, open: true }]
    : between(f, 2590, 2705) ? [[-1.5, 4.5], [-0.6, 4.6], [0.3, 4.5], [-1.1, 4.6], [1.4, 5.4], [2.3, 5.2]].map(([x, z], i) => ({ pos: [x, i === 3 ? 0.6 : 0, z] as V3, chute: false })) : [];
  const balloon = between(f, 2498, 2705) ? [0.9 + keys(f, [[2580, 0], [2705, 2]]), keys(f, [[2580, 0.6], [2705, 24]]), 4.4 - keys(f, [[2580, 0], [2705, 3]])] as V3 : null;

  // ── Nico
  const climbN = keys(f, [[3500, 0], [3690, H]], (t) => t);
  const nPos = segP(f, [[0, [1.2, 0, 6.0]], [376, [1.2, 0, 4.2]], [1087, [-0.2, 0, 4.7]], [1872, [0.6, 0, 4.4]], [2283, [2.2, 0, 5.8]],
    [2848, [3.0, 0, 5.0]], [3365, [1.7, 0, 6.6]], [3478, [[3478, [1.6, 0, 3.2]], [3500, [2.0, 0, 1.05]]]],
    [3500, [2.0, climbN, 1.05]], [3692, [2.0, H, 0.0]]]);
  const nPosY = f >= 3500 && f < 3692 ? [2.0, climbN, 1.05] as V3 : nPos;
  const nRot = segN(f, [[0, -0.2], [376, 0], [501, Math.PI - 0.3], [580, 0.2], [1087, -2.5], [1872, 0.2], [2283, -2.6], [2848, Math.PI - 0.2],
    [3365, Math.PI], [3478, Math.PI], [3692, Math.PI], [3761, Math.PI], [5369, Math.PI], [5400, 0.6], [5452, 0.35], [6067, Math.PI]]);
  const nBeats = [{ f: 0, a: 'walk', ex: 'neutral' }, { f: 376, a: 'wave', ex: 'happy' }, { f: 470, a: 'idle', ex: 'happy' }, { f: 501, a: 'idle', ex: 'thinking' },
    { f: 580, a: 'thinking', ex: 'sad' }, { f: 1087, a: 'idle', ex: 'scared' }, { f: 1872, a: 'idle', ex: 'neutral' }, { f: 1994, a: 'point', ex: 'excited' },
    { f: 2283, a: 'carry', ex: 'happy' }, { f: 2848, a: 'idle', ex: 'confused' }, { f: 3020, a: 'wave', ex: 'happy' }, { f: 3130, a: 'idle', ex: 'scared' },
    { f: 3236, a: 'horrified', ex: 'horrified', tempo: 'snap' }, { f: 3365, a: 'idle', ex: 'crying' }, { f: 3478, a: 'walk', ex: 'nervous' },
    { f: 3500, a: 'grab', ex: 'nervous' }, { f: 3565, a: 'grab', ex: 'scared' }, { f: 3692, a: 'idle', ex: 'scared' }, { f: 3761, a: 'idle', ex: 'confused' },
    { f: 3850, a: 'idle', ex: 'shocked' }, { f: 4021, a: 'idle', ex: 'happy' }, { f: 4102, a: 'idle', ex: 'confused' }, { f: 4390, a: 'thinking', ex: 'thinking' },
    { f: 4499, a: 'idle', ex: 'mindblow' }, { f: 4699, a: 'idle', ex: 'excited' }, { f: 5139, a: 'shocked-jump', ex: 'shocked', tempo: 'snap' },
    { f: 5176, a: 'idle', ex: 'happy' }, { f: 5369, a: 'idle', ex: 'neutral' }, { f: 5452, a: 'idle', ex: 'confused' }, { f: 5525, a: 'idle', ex: 'scared' },
    { f: 5653, a: 'idle', ex: 'horrified' }, { f: 5865, a: 'horrified', ex: 'horrified' }, { f: 6067, a: 'idle', ex: 'scared' }];
  const nOn = !ins && ([[0, 215], [376, 665], [1087, 1176], [1872, 2182], [2283, 2413], [2590, 2705], [2705, 3077], [3365, 4102], [4390, 4498], [5139, 5194], [5369, 6200]] as [number, number][])
    .some(([a, b]) => between(f, a, b));

  // ── Junjun
  const climbJ = keys(f, [[2860, 0], [2975, H]], (t) => t);
  const jPos: V3 = f < 2860 ? [-1.0, 0, 5.2] : f < 2975 ? [2.0, climbJ, 1.05] : f < 4000 ? [2.0, H, 0.0] : [PARKED[0] - 2.5, 0, PARKED[2] + 1.8];
  const jRot = f < 2860 ? -2.3 : f < 2975 ? Math.PI : f < 4000 ? 0 : 0.1;
  const jBeats = [{ f: 1087, a: 'idle', ex: 'scared' }, { f: 2848, a: 'grab', ex: 'nervous' }, { f: 2975, a: 'idle', ex: 'happy' }, { f: 3020, a: 'wave', ex: 'happy' },
    { f: 3100, a: 'idle', ex: 'shocked' }, { f: 5061, a: 'wave', ex: 'happy' }, { f: 5280, a: 'wave', ex: 'excited', say: 5368, mood: 'shout' }];
  const jOn = (between(f, 1087, 1176) || between(f, 2848, 3200) || between(f, 5061, 5369)) && !ins;

  // ── Kapitan and the elders
  const crowd = f >= 5452;
  const kPos: V3 = crowd ? [2.0, 0, 3.0] : between(f, 2498, 2590) ? [0.3, 0, 4.2] : between(f, 3365, 3478) ? [-1.5, 0, 5.0] : [0.0, 0, 5.0];
  const kRot = crowd ? Math.PI : between(f, 2498, 2590) ? 0.5 : between(f, 3365, 3478) ? 0.3 : 0;
  const kBeats = [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 215, a: 'scold', ex: 'angry' }, { f: 298, a: 'scold', ex: 'angry', tempo: 'snap' },
    { f: 2498, a: 'give', ex: 'neutral' }, { f: 2566, a: 'wave', ex: 'happy' }, { f: 3365, a: 'idle', ex: 'deadpan' },
    { f: 5452, a: 'idle', ex: 'deadpan' }, { f: 5743, a: 'hold-up', ex: 'deadpan' }, { f: 5865, a: 'hold-up', ex: 'smug' },
    { f: 5938, a: 'idle', ex: 'smug', say: 6062, mood: 'calm' }];
  const kOn = !ins && (between(f, 0, 376) || between(f, 1872, 2029) || between(f, 2498, 2705) || between(f, 3365, 3478) || crowd);
  const elders: { c: any; p: V3; r: number; on: boolean; beats: any[]; t: number }[] = [
    { c: CAST.mering, p: crowd ? [1.0, 0, 3.6] : between(f, 1087, 1176) ? [-1.5, 0, 3.4] : between(f, 3365, 3478) ? [-0.4, 0, 4.4] : [-2.6, 0, 6.5],
      r: crowd ? Math.PI : between(f, 1087, 1176) ? 0.3 : 0.1, on: between(f, 0, 376) || between(f, 1087, 1176) || between(f, 1872, 2029) || between(f, 2590, 2705) || between(f, 3365, 3478) || crowd,
      beats: [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 1087, a: 'present', ex: 'scared' }, { f: 1872, a: 'idle', ex: 'happy' }, { f: 3365, a: 'scold', ex: 'sad' }, { f: 5452, a: 'idle', ex: 'deadpan' }], t: 2.0 },
    { c: CAST.ben, p: crowd ? [3.0, 0, 3.7] : between(f, 3365, 3478) ? [0.9, 0, 4.7] : [2.8, 0, 6.8], r: crowd ? Math.PI : -0.2,
      on: between(f, 0, 376) || between(f, 1872, 2029) || between(f, 2590, 2705) || between(f, 3365, 3478) || crowd,
      beats: [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 2590, a: 'laugh', ex: 'happy' }, { f: 3365, a: 'idle', ex: 'sad' }, { f: 5452, a: 'idle', ex: 'deadpan' }], t: 2.4 },
    { c: CAST.nena, p: crowd ? [0.2, 0, 4.4] : [-3.4, 0, 4.2], r: crowd ? Math.PI : 0.5, on: between(f, 0, 215) || between(f, 1872, 2029) || between(f, 2283, 2413) || between(f, 2590, 2705) || crowd,
      beats: [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 2283, a: 'carry', ex: 'happy' }, { f: 2590, a: 'idle', ex: 'happy' }, { f: 5452, a: 'idle', ex: 'deadpan' }], t: 1.6 },
    { c: CAST.berto, p: crowd ? [3.9, 0, 4.5] : [3.6, 0, 4.0], r: crowd ? Math.PI : -0.5, on: between(f, 0, 215) || between(f, 1872, 2029) || between(f, 2590, 2705) || crowd,
      beats: [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 2590, a: 'carry', ex: 'happy' }, { f: 5452, a: 'idle', ex: 'deadpan' }], t: 2.2 },
    { c: CAST.rosa, p: crowd ? [2.1, 0, 4.7] : between(f, 2283, 2413) ? [-2.8, 0, 5.4] : [-0.4, 0, 6.6], r: crowd ? Math.PI : 0, on: between(f, 0, 215) || between(f, 2283, 2413) || crowd,
      beats: [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 2283, a: 'idle', ex: 'happy' }, { f: 5452, a: 'idle', ex: 'deadpan' }], t: 1.2 },
  ];

  return (
    <>
      {ins ? <Insert item={<ListCard kind={ins[0] === 2413 ? 'supply' : 'names'} strike={keys(f, [[5865, 0], [5920, 1]])} />} /> :
        <Bakod f={f} night={night} focus={f >= 3692 && f < 5452 ? [2, H, 0] : [1, 1, 4]} giant={giant} flying={flying} crates={crates} balloon={balloon} />}
      {!ins && between(f, 3236, 5452) && <Slipper pos={[2.3, 0.01, 1.2]} />}
      {nOn && <><Shadow pos={[nPosY[0], nPosY[1] + 0.02, nPosY[2]]} r={0.26} opacity={0.3} />
        <Person {...NICO} pos={nPosY} rotY={nRot} frame={f} tOffset={0.4} track={{ voice, beats: nBeats as any }} /></>}
      {jOn && <><Shadow pos={[jPos[0], jPos[1] + 0.02, jPos[2]]} r={0.26} opacity={0.3} />
        <Person {...(f >= 5061 ? JUNJUN_CLEAN : JUNJUN)} pos={jPos} rotY={jRot} frame={f} tOffset={0.9} track={{ voice, beats: jBeats as any }} /></>}
      {kOn && <><Shadow pos={[kPos[0], 0.02, kPos[2]]} r={0.28} opacity={0.3} />
        <Person {...KAP} pos={kPos} rotY={kRot} frame={f} tOffset={1.4} inHandR={between(f, 2498, 2566) || f >= 5743 ? <Paper /> : undefined} track={{ voice, beats: kBeats as any }} /></>}
      {!ins && elders.filter((e) => e.on).map((e, i) => <React.Fragment key={i}>
        <Shadow pos={[e.p[0], 0.02, e.p[2]]} r={0.28} opacity={0.3} />
        <Person {...e.c} pos={e.p} rotY={e.r} frame={f} tOffset={e.t} track={{ voice, beats: e.beats as any }} />
      </React.Fragment>)}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });
const I = (f: number) => S(f, [IX, 1.3, 1.2], [IX, 1.3, 0], 34, [[IX, 1.3, 1.05], [IX, 1.3, 0], 34], 'cut');
const TOPFACE: [V3, V3, number] = [[2.3, 17.25, -3.2], [2.0, 17.25, 0], 46];

const shots: Shot[] = [
  S(0, [0, 6, 24], [0, 8, 0], 62, [[0, 4.5, 19], [0, 8, 0]]),                                                       // Barangay San Roque, the wall
  S(215, [0.3, 1.5, 8.5], [0, 1.3, 5], 52, [[0.3, 1.5, 7.8], [0, 1.35, 5], 48], 'cut'),                              // bawal lumabas
  S(376, [1.4, 1.45, 7.8], [1.2, 1.3, 4.2], 50, [[1.4, 1.45, 7.2], [1.2, 1.3, 4.2]], 'cut'),                         // I am Nico
  S(501, [2.8, 1.1, 8.5], [1.0, 6, 0], 58, [[2.6, 1.1, 8.0], [1.0, 9, 0]], 'cut'),                                   // never seen what is outside
  S(665, [3, 1.6, 10], [1, 2, 0], 60, [[3, 1.6, 10], [1, 13, 0]], 'cut'),                                            // a wall all around
  S(803, [-3, 0.6, 3.2], [-1, 16, 0], 66, [[-3.2, 0.6, 3.6], [-1, 17, 0]], 'cut'),                                   // fifty metres high
  S(886, [-5, 9, 3.5], [-6, 9.5, 0.6], 50, [[-4, 9.6, 3.2], [-5, 10, 0.6]], 'cut'),                                  // old stone and rusty yero
  S(991, [-12, 2, 5], [-10, 4, 0], 60, [[8, 2, 5], [10, 4, 0]], 'cut'),                                               // no gate, no door
  S(1087, [0, 1.45, 7.6], [-1.0, 1.1, 4.2], 54, [[0, 1.45, 7.2], [-1.0, 1.1, 4.2]], 'dissolve'),                    // the elders' story
  S(1176, [1, 1.2, 10], [-3, 15, 0], 64, [[1, 1.2, 9], [-3, 16, 0]], 'cut'),                                         // a giant outside
  S(1274, [0, 2, 24], [-2, 13, 0], 62, [[0, 2, 22], [-2, 14, 0]], 'cut'),                                            // taller than the wall
  S(1354, [-4, 22, 10], [-4, 23, -6], 42, [[-4, 22.5, 8], [-4, 23.5, -6], 38], 'cut'),                               // a nose like a dead branch
  S(1468, [-4, 23.5, 6], [-4, 23.9, -6], 32, [[-4, 23.7, 4.5], [-4, 23.9, -6], 28], 'cut'),                          // eyes like embers
  S(1610, [0, 1.5, 10], [2, 15, 0], 62, [[1, 1.5, 9.5], [5, 15, 0]], 'cut'),                                          // footsteps around the wall
  S(1753, [9, 23.3, 6.5], [9, 23.9, -6], 34, [[9, 23.6, 4.8], [9, 23.9, -6], 28], 'cut'),                            // he eats whoever goes out
  S(1872, [0.2, 1.5, 9.5], [0.2, 2.6, 4], 56, [[0.2, 1.5, 9.0], [0.2, 3.2, 4]], 'dissolve'),                        // how do we live? the plane
  S(1994, [2.2, 1.5, 8.5], [0, 24, 2], 70, [[2.2, 1.5, 8], [4, 25, 2]], 'cut'),                                          // an old plane passes over
  S(2182, [2.2, 2, 9.5], [0, 10, 5], 66, [[2.2, 2, 9], [0, 5, 5]], 'cut'),                                               // boxes with parachutes
  S(2283, [0.2, 1.3, 8.3], [-0.3, 0.5, 4.8], 52, [[0.1, 1.3, 7.8], [-0.3, 0.5, 4.8]], 'cut'),                        // rice, cans, medicine, gas, candles
  I(2413),                                                                                                             // we write what we need
  S(2498, [0.6, 1.5, 8.5], [0.6, 1.6, 4.2], 52, [[0.8, 1.5, 9.5], [1.6, 10, 2], 60], 'cut'),                         // the kapitan's balloon
  S(2590, [-1, 2.2, 10.5], [0.2, 0.8, 4.8], 54, [[-0.6, 2.0, 9.8], [0.2, 0.8, 4.8]], 'dissolve'),                   // next day, everything complete
  S(2705, [0, 1.5, 10.5], [2, 14, -2], 64, [[0.5, 1.5, 10], [6, 12, -4]], 'cut'),                                    // never seen it land
  S(2848, [5.5, 2, 10.5], [2, 7, 0.8], 60, [[5.5, 2.5, 10], [2, 12, 0.8]], 'dissolve'),                                        // Junjun climbs the wall
  S(2980, [3.6, 1.2, 8.5], [2.0, 16.8, 0], 20, [[3.6, 1.2, 8.2], [2.0, 16.9, 0], 18], 'cut'),                          // he waves at me
  S(3077, [1, 10, 22], [-2, 25, -30], 50, [[1, 10.3, 21], [-2, 25.5, -30], 46], 'cut'),                                     // a shadow covers the moon
  S(3185, [3.6, 1.2, 8.5], [2.0, 16.8, 0], 20, [[3.6, 1.2, 8.2], [2.0, 16.9, 0], 18], 'cut'),                        // Junjun is gone
  S(3275, [2.9, 0.55, 2.6], [2.3, 0.05, 1.2], 44, [[2.8, 0.5, 2.3], [2.3, 0.05, 1.2], 40], 'cut'),                   // one slipper
  S(3365, [0.3, 1.45, 8.4], [-0.3, 1.2, 4.8], 52, [[0.3, 1.45, 7.9], [-0.3, 1.2, 4.8]], 'cut'),                      // eaten by the giant
  S(3478, [5, 2, 8], [2, 2.5, 0.8], 58, [[5, 6, 8], [2, 6.5, 0.8]], 'cut'),                                             // last night, I climbed
  S(3565, [3.8, 6.9, 3.0], [2, 6.6, 1.0], 50, [[3.8, 16.9, 3.0], [2, 16.6, 1.0]], 'cut'),                            // my hands shaking
  S(3692, [2.7, 17.7, 2.2], [0.5, 12, -24], 56, [[2.5, 17.6, 1.6], [0.5, 12, -24]], 'cut'),                           // no giant
  S(3761, ...TOPFACE, [[2.25, 17.25, -2.8], [2.0, 17.25, 0], 42], 'cut'),                                           // no red eyes
  S(3804, [2.4, 17.8, 0.5], [-20, 4, -30], 52, [[2.4, 17.8, 0.5], [18, 4, -30]], 'cut'),                             // the wide rice fields
  S(3898, [2.2, 17.8, 0.3], [4, 0, -32], 36, [[2.2, 17.8, 0.3], [8, 0, -32], 34], 'cut'),                            // a highway full of cars
  S(3961, [2.2, 17.8, 0.3], [0, 4, -75], 30, [[2.2, 17.8, 0.3], [-4, 4, -75], 26], 'cut'),                           // the lights of the next town
  S(4021, ...TOPFACE, [[2.25, 17.25, -2.7], [2.0, 17.25, 0], 42], 'cut'),                                           // all just stories
  S(4102, [2.6, 17.8, 0.6], [5, 0, -12], 52, [[2.6, 17.8, 0.4], [5, 0.5, -12], 46], 'cut'),                          // below, outside the wall
  S(4268, [-6, 8, -4], [3, 1, -12], 56, [[-3, 6, -5], [4, 1, -12]], 'cut'),                                          // an airstrip
  S(4311, [10, 2.2, -5.5], [5, 1.6, -12], 54, [[9, 2.0, -6.5], [5, 1.6, -12]], 'cut'),                               // and the old plane, parked
  S(4390, ...TOPFACE, [[2.25, 17.25, -2.7], [2.0, 17.25, 0], 40], 'cut'),                                           // I understood
  S(4498, [22, 30, -40], [0, 4, 2], 48, [[18, 28, -36], [0, 4, 2]], 'cut'),                                          // not to stop a giant
  S(4579, [0, 1.6, 12], [3, 10, 0], 62, [[0.5, 1.6, 11.5], [3, 12, 0]], 'cut'),                                      // so we would not see the plane
  S(4699, [1.8, 1.8, -5.2], [2.6, 1.4, -11], 54, [[1.9, 1.8, -5.8], [2.6, 1.4, -11]], 'cut'),                            // you just board the plane
  S(4859, [1, 10, 22], [-2, 25, -30], 50, [[1, 10.3, 21], [-2, 25.5, -30], 46], 'cut'),                                     // that night's shadow: the plane
  S(5061, [0.5, 2.4, -5.2], [2.5, 1.5, -10.2], 52, [[0.8, 2.2, -6.0], [2.5, 1.5, -10.2]], 'cut'),                    // Junjun beside the plane
  S(5139, ...TOPFACE, [[2.25, 17.25, -2.8], [2.0, 17.25, 0], 42], 'cut'),                                           // alive!
  S(5194, [0.5, 2.4, -5.2], [2.5, 1.5, -10.2], 50, [[1.0, 2.0, -6.6], [2.5, 1.45, -10.2], 46], 'cut'),               // clean clothes, waving
  S(5280, [2.2, 1.5, -7.6], [2.5, 1.35, -10.2], 44, [[2.25, 1.45, -8.0], [2.5, 1.35, -10.2], 40], 'cut'),            // Nico! Walang higante!
  S(5369, [5, 17.4, 0.4], [2, 17.2, 0], 48, [[4.6, 17.4, 0.4], [2, 17.2, 0]], 'cut'),                                // I turned to tell my mother
  S(5452, [3.6, 18, 1.3], [2.2, 0, 3.8], 48, [[3.4, 17.6, 1.4], [2.2, 0, 3.8], 42], 'cut'),                      // all the elders below
  S(5653, [2.4, 6.5, 0.8], [2, 1.2, 3.9], 52, [[2.4, 5.5, 1.0], [2, 1.2, 3.9]], 'cut'),                              // silent, looking up
  S(5743, [2.6, 2.7, 1.5], [2.0, 1.3, 3.0], 46, [[2.5, 2.5, 1.7], [2.0, 1.35, 3.0]], 'cut'),                         // the list of names
  I(5830),                                                                                                             // he erases my name
  S(5938, [2.4, 2.3, 1.2], [2.0, 1.45, 3.0], 44, [[2.35, 2.2, 1.45], [2.0, 1.45, 3.0], 40], 'cut'),                   // sabi sa yo, Nico
  S(6067, ...TOPFACE, [[2.25, 17.25, -2.6], [2.0, 17.25, 0], 38], 'cut'),                                           // and in your barangay?
];

const film: FilmDef = {
  frames: 6132,
  voice: 'bakod-voice.wav',
  words: 'bakod-words.json',
  mouth: 'bakod-mouth.json',
  sfx: 'bakod-sfx.wav',
  shots,
  World,
};
export default film;
