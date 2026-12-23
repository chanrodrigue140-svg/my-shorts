/** katok — Alas tres (1:49, Tagalog horror, first person). In Gio's barangay you never answer a knock at 3 a.m., whatever voice it uses.
 *  Mang Ramon answered his dead wife; next morning he sweeps, smiling, never blinking, his shadow pointing the wrong way. Aling Baby and
 *  Tanod Berto too. Then Gio's turn: Mama's voice (she is in Dubai). He does not answer, but the knocks come from inside his wardrobe:
 *  they knock to get OUT; the ones who answered are left inside in the dark. Last night the voice was his own... so who is telling this?
 *  Places: Kanto (morning street), LumangBahay (the doors at night, Gio's room and wardrobe), Pasilyo (the 3:00 clock), a CLOSET interior
 *  at x 60 and a phone insert at x 30.
 *  Cast: Gio (jun, green shirt), Mang Ramon (ben), Aling Baby (nena), Tanod Berto (berto). */
import React from 'react';
import * as THREE from 'three';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { LumangBahay } from '../sets/LumangBahay';
import { Pasilyo } from '../sets/Pasilyo';
import { Kanto } from '../sets/Kanto';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow, Wall, Floor, useCanvasTex } from '../style/toon';
import { Lights, Glow, keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;

export const GIO = { ...CAST.jun, color: '#3A9A5A' };
const RAMON = CAST.ben, BABY = CAST.nena, BERTO = CAST.berto;

type Seg<T> = [number, T | [number, T][]];
const segP = (f: number, list: Seg<V3>[]): V3 => {
  let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v;
  return (Array.isArray(cur[0]) ? keys3(f, cur as [number, V3][]) : cur) as V3;
};
const segN = (f: number, list: [number, number][]) => { let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v; return cur; };

type Place = 'kanto' | 'clock' | 'houseN' | 'house' | 'phone' | 'closet';
const PLACES: [number, Place][] = [[0, 'kanto'], [77, 'clock'], [199, 'houseN'], [263, 'kanto'], [521, 'houseN'], [845, 'kanto'], [1168, 'houseN'],
  [1376, 'kanto'], [1554, 'houseN'], [1608, 'clock'], [1639, 'houseN'], [1775, 'phone'], [1907, 'houseN'], [1946, 'house'], [2067, 'houseN'],
  [2404, 'kanto'], [2531, 'closet'], [2660, 'kanto'], [2759, 'houseN'], [2926, 'closet'], [2985, 'houseN'], [3049, 'closet'], [3142, 'houseN']];
const placeAt = (f: number) => { let p: Place = 'kanto'; for (const [s, v] of PLACES) if (f >= s) p = v; return p; };

// knocks: on the front door, and later inside the wardrobe
const DOOR_KNOCKS = [205, 222, 239, 552, 601, 625, 645, 1180, 1196, 1212, 1280, 1296, 1312, 1639, 1655, 1669];
const AP_KNOCKS = [2071, 2100, 2138, 2155, 2168, 2220, 2254, 2290, 2311, 2340, 2785, 2802, 2818, 2855, 2877];
const jit = (f: number, ks: number[], amp: number) => ks.reduce((s, k) => s + (f >= k && f < k + 9 ? Math.sin((f - k) * 2.6) * amp * (1 - (f - k) / 9) : 0), 0);

const Broom: React.FC = () => (
  <group rotation={[0.25, 0, 0.2]}><TCyl r={0.015} h={1.1} pos={[0, -0.25, 0]} color="#C8A060" /><TCyl r={0.12} r2={0.04} h={0.34} pos={[0, -0.92, 0]} color="#D8C078" /></group>
);

/** the wrong shadow: long and dark, falling TOWARD the light */
const WrongShadow: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group>
    <Shadow pos={[pos[0], 0.135, pos[2] + 0.75]} r={0.22} sy={3.4} opacity={0.62} />
    <Shadow pos={[pos[0], 0.136, pos[2] + 1.55]} r={0.2} sy={1} opacity={0.62} />
  </group>
);

/** inside the wardrobe: hanging clothes, a door seam of light, darkness */
const CX = 60;
const Closet: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Lights keyColor="#5A6A98" keyPos={[CX + 2, 5, 3]} keyI={0.35} fill="#3A4468" fillI={0.4} amb={0.22} shadowBox={4} target={[CX, 1, 0]} rim="#FFC870" />
    <group position={[CX, 0, 0]}>
      <Floor kind="parquet" a="#3A2418" b="#2E1C12" size={[1.8, 1.8]} repeat={[1, 1]} pos={[0, 0.001, 0]} />
      <TBox size={[1.8, 0.04, 1.8]} pos={[0, 2.4, 0]} color="#1E140E" outline={0} />
      <Wall kind="planks" a="#3A2418" b="#301E14" size={[1.8, 2.4]} pos={[0, 1.2, -0.9]} repeat={[2, 2]} />
      <Wall kind="planks" a="#3A2418" b="#301E14" size={[1.8, 2.4]} pos={[-0.9, 1.2, 0]} rotY={Math.PI / 2} repeat={[2, 2]} />
      <Wall kind="planks" a="#3A2418" b="#301E14" size={[1.8, 2.4]} pos={[0.9, 1.2, 0]} rotY={-Math.PI / 2} repeat={[2, 2]} />
      {/* the two doors seen from inside, a seam of light between them */}
      {[-1, 1].map((s) => <TBox key={s} size={[0.88, 2.3, 0.04]} pos={[s * 0.455, 1.15, 0.9]} color="#2A1A10" />)}
      <mesh position={[0, 1.15, 0.93]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.03, 2.2]} /><meshBasicMaterial color="#FFE6A0" /></mesh>
      <Glow pos={[0, 1.2, 0.85]} size={1.3} color="#FFD080" opacity={0.55} />
      <pointLight position={[0, 1.4, 0.75]} color="#FFD8A0" intensity={2.2} distance={2.2} />
      {/* rod and hanging clothes */}
      <TCyl r={0.015} h={1.7} rot={[0, 0, Math.PI / 2]} pos={[0, 2.0, -0.6]} color="#8A8A90" outline={0} />
      {[-0.7, -0.45, -0.2, 0.1, 0.35, 0.62].map((x, i) => (
        <group key={x} position={[x, 1.42, -0.6]} rotation={[0, 0, Math.sin(f * 0.05 + i) * 0.03]}>
          <TBox size={[0.06, 1.05, 0.42]} pos={[0, 0, 0]} color={['#7A3A3A', '#3A5A8A', '#D8D0C0', '#4A6A3A', '#8A6A9A', '#2A2A2A'][i]} />
          <TBox size={[0.3, 0.02, 0.02]} pos={[0, 0.55, 0]} rot={[0, Math.PI / 2, 0]} color="#8A8A90" outline={0} />
        </group>
      ))}
      <TBox size={[0.4, 0.3, 0.35]} pos={[0.55, 0.15, -0.55]} color="#5A3A22" />
      <TBox size={[0.3, 0.12, 0.5]} pos={[-0.55, 0.06, -0.45]} color="#3A3A3A" />
    </group>
  </group>
);

/** a video call on Gio's phone: Mama in Dubai, waving */
const PX = 30;
const PhoneInsert: React.FC<{ f: number }> = ({ f }) => {
  const wave = Math.round(Math.sin(f * 0.25) * 2);
  const tex = useCanvasTex(360, 720, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#E8D2B0'); g.addColorStop(1, '#C8A880'); c.fillStyle = g; c.fillRect(0, 0, 360, 720);
    c.fillStyle = '#F4ECD8'; c.fillRect(30, 90, 120, 160); c.strokeStyle = '#8A6A4A'; c.lineWidth = 6; c.strokeRect(30, 90, 120, 160);
    c.fillStyle = '#E2463C'; c.fillRect(250, 120, 70, 50); c.fillStyle = '#2E8A4A'; c.fillRect(250, 120, 70, 16); c.fillStyle = '#111'; c.fillRect(250, 154, 70, 16); c.fillStyle = '#E2463C'; c.fillRect(250, 120, 22, 50);
    c.fillStyle = '#B03A6A'; c.beginPath(); c.ellipse(180, 660, 150, 190, 0, 0, 7); c.fill();
    c.fillStyle = '#4A2A18'; c.beginPath(); c.ellipse(180, 380, 125, 150, 0, 0, 7); c.fill();
    c.fillStyle = '#ECC29A'; c.beginPath(); c.arc(180, 400, 100, 0, 7); c.fill();
    c.fillStyle = '#4A2A18'; c.beginPath(); c.arc(180, 360, 104, Math.PI * 1.05, -0.05); c.fill();
    c.fillStyle = '#2A1A10'; c.beginPath(); c.arc(145, 410, 11, 0, 7); c.arc(215, 410, 11, 0, 7); c.fill();
    c.strokeStyle = '#8A2A2A'; c.lineWidth = 7; c.beginPath(); c.arc(180, 440, 34, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = '#ECC29A'; c.beginPath(); c.ellipse(320 + wave * 6, 520, 34, 46, 0.3, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, 360, 70); c.fillStyle = '#FFF'; c.font = 'bold 34px sans-serif'; c.fillText('Mama', 24, 46);
    c.font = '24px sans-serif'; c.fillText('Dubai  10:14 PM', 160, 46);
    c.fillStyle = '#E2302A'; c.beginPath(); c.arc(180, 670, 36, 0, 7); c.fill();
    c.fillStyle = '#3A9A5A'; c.fillRect(240, 520, 96, 130); c.strokeStyle = '#FFF'; c.lineWidth = 4; c.strokeRect(240, 520, 96, 130);
  }, [wave]);
  return (
    <group>
      <Lights keyColor="#FFE8D0" keyPos={[PX + 1, 3, 3]} keyI={1.2} fill="#8A7AA8" fillI={0.6} amb={0.4} shadowBox={3} target={[PX, 1.2, 0]} rim="#9AB0FF" />
      <TBox size={[3, 3, 0.1]} pos={[PX, 1.3, -0.6]} color="#2A2236" />
      <group position={[PX, 1.3, 0]} rotation={[0, 0, 0.05]}>
        <TBox size={[0.34, 0.66, 0.03]} color="#1A1A1E" round={0.04} />
        <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.3, 0.6]} /><meshBasicMaterial map={tex} /></mesh>
      </group>
      <Glow pos={[PX, 1.3, 0.05]} size={1.2} color="#9AB8FF" opacity={0.3} />
    </group>
  );
};

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const place = placeAt(f);
  const dayRow = between(f, 1376, 1554) || between(f, 2660, 2759);

  // ── Gio
  const gPos = segP(f, [[0, [0.3, 0, 0.6]], [263, [0.3, 0, 0.4]], [1554, [-3.6, 0, -2.4]], [2067, [-3.3, 0, -2.2]],
    [2926, [CX + 0.15, 0, -0.1]], [2985, [-3.3, 0, -2.2]], [3049, [CX + 0.15, 0, -0.1]], [3142, [-3.5, 0, -2.3]]]);
  const gRot = segN(f, [[0, -0.3], [263, 0], [1554, 0.6], [2067, -0.785], [2203, -0.6], [2759, -0.785], [2877, 0.3], [2926, -0.75], [2985, 0.35], [3049, -0.75], [3142, 0.42]]);
  const gBeats = [{ f: 0, a: 'walk', ex: 'neutral' }, { f: 263, a: 'wave', ex: 'happy' }, { f: 330, a: 'idle', ex: 'neutral' }, { f: 361, a: 'laugh', ex: 'laughing' }, { f: 440, a: 'smug', ex: 'smug' },
    { f: 1554, a: 'idle', ex: 'tired' }, { f: 1639, a: 'double-take', ex: 'scared', tempo: 'snap' }, { f: 1682, a: 'idle', ex: 'scared' }, { f: 1714, a: 'clutch', ex: 'teary' },
    { f: 1907, a: 'clutch', ex: 'scared' }, { f: 1946, a: 'idle', ex: 'tired' }, { f: 2022, a: 'thinking', ex: 'thinking' },
    { f: 2067, a: 'idle', ex: 'confused' }, { f: 2138, a: 'horrified', ex: 'horrified', tempo: 'snap' }, { f: 2203, a: 'idle', ex: 'scared' },
    { f: 2759, a: 'idle', ex: 'scared' }, { f: 2877, a: 'horrified', ex: 'horrified', tempo: 'snap' },
    { f: 2926, a: 'pat', ex: 'crying', say: 2984, mood: 'calm' }, { f: 2985, a: 'clutch', ex: 'teary' }, { f: 3049, a: 'pat', ex: 'crying' },
    { f: 3142, a: 'idle', ex: 'deadpan' }, { f: 3168, a: 'idle', ex: 'happy' }, { f: 3206, a: 'point', ex: 'smug' }];
  const gOn = (place === 'kanto' && (between(f, 0, 77) || between(f, 263, 463))) || (place === 'houseN' && f >= 1554 && !between(f, 1639, 1682)) || (place === 'house')
    || (place === 'closet' && f >= 2926);

  // ── Mang Ramon
  const rPos = segP(f, [[0, [-1.6, 0, -0.5]], [521, [3.9, 0, 1.55]], [830, [[830, [3.9, 0, 1.55]], [845, [4.3, 0, 1.55]]]], [845, [-1.6, 0, -0.5]],
    [1376, [-1.2, 0, 0.0]], [2404, [[2404, [-0.6, 0, -1.0]], [2500, [-0.4, 0, 1.0]]]], [2531, [CX + 0.15, 0, -0.1]], [2660, [-1.2, 0, 0.0]]]);
  const rRot = segN(f, [[0, 0.3], [521, -0.16], [824, 0.9], [845, 0.1], [1376, 0.1], [2404, 0], [2531, -0.75], [2660, 0.1]]);
  const rBeats = [{ f: 0, a: 'sweep', ex: 'neutral' }, { f: 463, a: 'wave', ex: 'happy' },
    { f: 521, a: 'idle', ex: 'tired' }, { f: 601, a: 'idle', ex: 'confused' }, { f: 660, a: 'horrified', ex: 'horrified' }, { f: 712, a: 'idle', ex: 'teary' },
    { f: 769, a: 'idle', ex: 'crying' }, { f: 824, a: 'present', ex: 'teary' },
    { f: 845, a: 'sweep', ex: 'happy' }, { f: 1004, a: 'idle', ex: 'happy', look: [0, 0] }, { f: 1064, a: 'sweep', ex: 'happy' },
    { f: 1376, a: 'idle', ex: 'happy' }, { f: 2404, a: 'walk', ex: 'happy' }, { f: 2500, a: 'idle', ex: 'happy' },
    { f: 2531, a: 'pat', ex: 'crying' }, { f: 2660, a: 'idle', ex: 'happy' }];
  const rOn = (place === 'kanto' && (f < 263 || f >= 463)) || (place === 'houseN' && between(f, 521, 845)) || (place === 'closet' && between(f, 2531, 2660));

  // ── Aling Baby, Tanod Berto
  const bPos: V3 = place === 'houseN' ? [3.9, 0, 1.55] : dayRow ? [0, 0, 0.15] : [1.4, 0, -0.7];
  const bBeats = [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 1168, a: 'idle', ex: 'confused' }, { f: 1200, a: 'idle', ex: 'teary' }, { f: 1240, a: 'present', ex: 'crying' },
    { f: 1376, a: 'idle', ex: 'happy' }, { f: 2660, a: 'idle', ex: 'happy' }];
  const bOn = (place === 'kanto' && (f < 263 || dayRow)) || (place === 'houseN' && between(f, 1168, 1268));
  const tPos: V3 = place === 'houseN' ? [3.9, 0, 1.55] : dayRow ? [1.2, 0, 0.0] : [0.2 - 0.6 + Math.min(1, f / 77) * 0, 0, -0.3];
  const tBeats = [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 1268, a: 'idle', ex: 'confused' }, { f: 1315, a: 'idle', ex: 'teary' }, { f: 1340, a: 'present', ex: 'teary' },
    { f: 1376, a: 'idle', ex: 'happy' }, { f: 2660, a: 'idle', ex: 'happy' }];
  const tOn = (place === 'kanto' && (f < 263 || dayRow)) || (place === 'houseN' && between(f, 1268, 1376));

  const doorOpen = between(f, 824, 845) ? keys(f, [[828, 0], [845, 0.7]]) : between(f, 1240, 1268) ? keys(f, [[1240, 0], [1262, 0.6]])
    : between(f, 1340, 1376) ? keys(f, [[1340, 0], [1362, 0.6]]) : 0;
  const door = Math.max(0, doorOpen + Math.abs(jit(f, DOOR_KNOCKS, 0.04)));
  const apShake = jit(f, AP_KNOCKS, 0.03);
  const coldOut = doorOpen > 0.1;
  const L = (p: V3): V3 => (place === 'kanto' && p[2] < 1.1 ? [p[0], 0.12, p[2]] : p);

  return (
    <>
      {place === 'kanto' && <Kanto f={f} time="morning" />}
      {place === 'clock' && <Pasilyo f={f} night clock={[3, 0]} locked />}
      {(place === 'houseN' || place === 'house') && <LumangBahay f={f} night={place === 'houseN'} door={door} apShake={apShake} apGlow={place === 'houseN' && f >= 2067} />}
      {place === 'houseN' && coldOut && <><Glow pos={[5.4, 1.2, 1.5]} size={3} color="#8AB0FF" opacity={0.7} /><pointLight position={[5.3, 1.4, 1.5]} color="#9AB8FF" intensity={4} distance={4} /></>}
      {place === 'phone' && <PhoneInsert f={f} />}
      {place === 'closet' && <Closet f={f} />}
      {gOn && <><Shadow pos={[gPos[0], L(gPos)[1] + 0.02, gPos[2]]} r={0.26} opacity={0.3} />
        <Person {...GIO} pos={L(gPos)} rotY={gRot} frame={f} tOffset={0.4} track={{ voice, beats: gBeats as any }} /></>}
      {rOn && <><Shadow pos={[rPos[0], L(rPos)[1] + 0.02, rPos[2]]} r={0.26} opacity={0.3} />
        {place === 'kanto' && f >= 845 && <WrongShadow pos={L(rPos)} />}
        <Person {...RAMON} pos={L(rPos)} rotY={rRot} frame={f} tOffset={1.1} inHandR={(place === 'kanto' && (f < 263 || between(f, 845, 1376))) ? <Broom /> : undefined} track={{ voice, beats: rBeats as any }} /></>}
      {bOn && <><Shadow pos={[bPos[0], L(bPos)[1] + 0.02, bPos[2]]} r={0.3} opacity={0.3} />
        {dayRow && <WrongShadow pos={L(bPos)} />}
        <Person {...BABY} pos={L(bPos)} rotY={place === 'houseN' ? (f >= 1240 ? 0.9 : -0.16) : 0} frame={f} tOffset={1.6} track={{ voice, beats: bBeats as any }} /></>}
      {tOn && <><Shadow pos={[tPos[0], L(tPos)[1] + 0.02, tPos[2]]} r={0.3} opacity={0.3} />
        {dayRow && <WrongShadow pos={L(tPos)} />}
        <Person {...BERTO} pos={L(tPos)} rotY={place === 'houseN' ? (f >= 1340 ? 0.9 : -0.16) : 0} frame={f} tOffset={2.1} track={{ voice, beats: tBeats as any }} /></>}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });
const DOORCAM: [V3, V3, number] = [[3.6, 1.45, 3.5], [4.3, 1.2, 1.4], 52];

const shots: Shot[] = [
  S(0, [0, 2.2, 5.0], [0, 1.0, -1.0], 62, [[0, 1.8, 4.2], [0, 1.0, -1.0]]),                                       // our barangay has a strange rule
  S(77, [0.45, 2.2, 3.4], [0.88, 2.35, 3.4], 40, [[0.5, 2.3, 3.4], [0.88, 2.35, 3.4], 32], 'cut'),               // never answer at 3 a.m.
  S(199, [2.4, 1.5, 3.4], [5, 1.1, 1.5], 54, [[2.8, 1.45, 3.0], [5, 1.1, 1.5], 48], 'cut'),                      // even with your mother's voice
  S(263, [0.3, 1.4, 3.0], [0.3, 1.2, 0.4], 52, [[0.3, 1.4, 2.6], [0.3, 1.25, 0.4], 48], 'cut'),                   // I am Gio
  S(463, [-1.3, 1.4, 2.2], [-1.6, 1.1, -0.5], 52, [[-1.35, 1.4, 1.9], [-1.6, 1.15, -0.5]], 'cut'),               // until Mang Ramon
  S(521, [2.4, 1.5, 3.4], [4.5, 1.1, 1.5], 56, [[2.7, 1.5, 3.1], [4.5, 1.1, 1.5]], 'dissolve'),                   // a knock at his door
  S(660, ...DOORCAM, [[3.65, 1.42, 3.2], [4.3, 1.25, 1.4], 46], 'cut'),                                           // his dead wife's voice
  S(769, [3.6, 1.3, 2.9], [5, 1.2, 1.5], 50, [[3.7, 1.3, 2.7], [5, 1.2, 1.5]], 'cut'),                            // Ramon, buksan mo
  S(824, ...DOORCAM, undefined, 'cut'),                                                                              // he answers
  S(845, [-0.2, 1.6, 3.6], [-1.6, 0.9, -0.4], 56, [[-0.4, 1.55, 3.2], [-1.6, 0.9, -0.4]], 'dissolve'),           // next morning, sweeping, smiling
  S(1004, [-1.5, 1.4, 1.3], [-1.6, 1.35, -0.5], 42, [[-1.52, 1.4, 1.0], [-1.6, 1.36, -0.5], 36], 'cut'),         // he no longer blinks
  S(1064, [-0.4, 1.5, 2.6], [-1.6, 0.2, 0.6], 56, [[-0.5, 1.4, 2.4], [-1.6, 0.3, 0.4]], 'cut'),                   // his shadow, the wrong way
  S(1168, ...DOORCAM, [[3.65, 1.42, 3.25], [4.3, 1.25, 1.4], 48], 'cut'),                                          // Aling Baby
  S(1268, ...DOORCAM, [[3.65, 1.42, 3.25], [4.3, 1.25, 1.4], 48], 'cut'),                                          // Tanod Berto
  S(1376, [0, 1.5, 3.6], [0, 1.1, 0], 56, [[0, 1.45, 2.8], [0, 1.15, 0]], 'cut'),                                // all came back smiling
  S(1450, [0, 1.42, 1.7], [0, 1.35, 0.1], 46, [[0, 1.4, 1.35], [0, 1.36, 0.1], 40], 'cut'),                      // none of them blink
  S(1554, [-2.6, 1.4, 0.3], [-3.6, 1.1, -2.4], 56, [[-2.7, 1.4, 0.0], [-3.6, 1.15, -2.4]], 'dissolve'),          // one night, my turn
  S(1608, [0.45, 2.2, 3.4], [0.88, 2.35, 3.4], 36, [[0.5, 2.3, 3.4], [0.88, 2.35, 3.4], 30], 'cut'),             // 3 a.m.
  S(1639, [2.4, 1.5, 3.4], [5, 1.1, 1.5], 50, [[2.8, 1.45, 3.0], [5, 1.1, 1.5], 44], 'cut'),                     // three knocks
  S(1682, [-2.8, 1.4, -0.2], [-3.6, 1.3, -2.4], 46, [[-2.9, 1.4, -0.6], [-3.6, 1.3, -2.4], 42], 'cut'),          // Gio, anak, nandito na si Mama
  S(1775, [PX, 1.3, 1.0], [PX, 1.3, 0], 42, [[PX, 1.3, 0.8], [PX, 1.3, 0], 40], 'cut'),                          // Mama is in Dubai, video call
  S(1907, [-2.6, 1.4, 0.3], [-3.6, 1.1, -2.4], 54, [[-2.8, 1.4, -0.1], [-3.6, 1.15, -2.4]], 'cut'),             // I did not answer
  S(1946, [-2.6, 1.4, 0.3], [-3.6, 1.1, -2.4], 54, [[-2.7, 1.4, 0.0], [-3.6, 1.15, -2.4]], 'dissolve'),         // all night, till morning
  S(2067, [-2.4, 1.5, 0.8], [-4.2, 1.1, -1.4], 58, [[-2.7, 1.5, 0.4], [-4.3, 1.1, -1.2]], 'dissolve'),          // the knock was not at the door
  S(2138, [-3.1, 1.35, 0.4], [-4.5, 1.1, -0.9], 48, [[-3.3, 1.35, 0.1], [-4.5, 1.1, -0.9], 42], 'cut'),          // inside my wardrobe
  S(2203, [-3.2, 1.3, -0.3], [-4.4, 1.1, -0.9], 50, [[-3.35, 1.3, -0.5], [-4.4, 1.1, -0.9], 44], 'cut'),         // they knock to get out
  S(2404, [0.5, 1.4, 3.6], [-0.4, 1.1, 0], 52, [[0.4, 1.4, 3.2], [-0.4, 1.15, 0.5]], 'cut'),                     // not them who walked out
  S(2531, [CX - 0.6, 1.45, 0.75], [CX + 0.1, 1.3, -0.05], 66, [[CX - 0.55, 1.43, 0.68], [CX + 0.1, 1.3, -0.05], 60], 'cut'), // left inside, in the dark, knocking
  S(2660, [0, 1.4, 3.4], [0, 1.2, 0], 54, [[0, 1.38, 2.2], [0, 1.3, 0], 46], 'cut'),                              // the smiling ones are not them
  S(2759, [-2.4, 1.5, 0.8], [-4.2, 1.1, -1.4], 58, [[-2.6, 1.5, 0.5], [-4.3, 1.1, -1.2]], 'dissolve'),          // last night, the wardrobe again
  S(2877, [-2.4, 1.4, -0.5], [-3.3, 1.3, -2.2], 46, [[-2.5, 1.4, -0.8], [-3.3, 1.32, -2.2], 42], 'cut'),        // my own voice
  S(2926, [CX - 0.6, 1.45, 0.75], [CX + 0.1, 1.3, -0.05], 64, [[CX - 0.55, 1.43, 0.68], [CX + 0.1, 1.3, -0.05], 58], 'cut'), // Gio, palabasin mo ako
  S(2985, [-2.4, 1.4, -0.5], [-3.3, 1.3, -2.2], 46, [[-2.45, 1.4, -0.7], [-3.3, 1.32, -2.2], 44], 'cut'),       // I did not answer
  S(3049, [CX - 0.6, 1.45, 0.75], [CX + 0.1, 1.3, -0.05], 64, [[CX - 0.5, 1.42, 0.62], [CX + 0.1, 1.32, -0.05], 54], 'cut'), // if I am the one inside
  S(3142, [-2.6, 1.4, -0.4], [-3.5, 1.3, -2.3], 48, [[-2.8, 1.38, -0.8], [-3.5, 1.33, -2.3], 42], 'cut'),     // who is telling you this?
];

const film: FilmDef = {
  frames: 3269,
  voice: 'katok-voice.wav',
  words: 'katok-words.json',
  mouth: 'katok-mouth.json',
  sfx: 'katok-sfx.wav',
  shots,
  World,
};
export default film;
