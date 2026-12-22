/** salamin — Ang kuwartong bawal buksan (3:06, Tagalog horror, first person). A family rents a cheap old house; the owner forbids the room
 *  at the end of the hallway. At midnight: three knocks, then the boy's own voice from inside. He opens it: a big mirror, a reflection that
 *  does not move, smiles, knocks, speaks, grabs him and pulls him in. He wakes inside the mirror; his mother comes in with the owner and
 *  welcomes the one who came out. He is still in there, knocking.
 *  Places: LumangBahay (moving in, the owner, his room at night, his mother) and Pasilyo (hallway, the room, the mirror world).
 *  Cast: Jun (the boy, and IMP his reflection), Nanay (rosa), the owner (ben). */
import React from 'react';
import * as THREE from 'three';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { LumangBahay } from '../sets/LumangBahay';
import { Pasilyo, mirrorOf } from '../sets/Pasilyo';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow } from '../style/toon';
import { keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);

export const JUN = CAST.jun;
const NANAY = CAST.rosa;
const OWNER = CAST.ben;

type Seg<T> = [number, T | [number, T][]];
const segP = (f: number, list: Seg<V3>[]): V3 => {
  let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v;
  return (Array.isArray(cur[0]) ? keys3(f, cur as [number, V3][]) : cur) as V3;
};
const segN = (f: number, list: [number, number][]) => { let cur = list[0][1]; for (const [s, v] of list) if (f >= s) cur = v; return cur; };

// where each moment happens
type Place = 'house' | 'houseN' | 'hall' | 'hallN' | 'black';
const PLACES: [number, Place][] = [[0, 'hallN'], [305, 'house'], [778, 'hall'], [816, 'house'], [961, 'houseN'], [1052, 'hallN'], [1088, 'houseN'],
  [1188, 'hallN'], [2168, 'houseN'], [2322, 'house'], [2435, 'hall'], [3608, 'black'], [3687, 'hall'], [5261, 'hallN']];
const placeAt = (f: number) => { let p: Place = 'hallN'; for (const [s, v] of PLACES) if (f >= s) p = v; return p; };

const KNOCK_DOOR = [1237, 1257, 1281, 1145];
const KNOCK_GLASS = [3146, 3163, 3180, 5293, 5314, 5337, 5455];
const SWAP = 3580; // the boy is pulled in; the reflection steps out

const Bag: React.FC = () => <TBox size={[0.3, 0.24, 0.14]} pos={[0, -0.12, 0.04]} color="#3A6AA8" />;
const Key: React.FC = () => <group position={[0, 0.02, 0.05]}><TCyl r={0.025} h={0.01} rot={[Math.PI / 2, 0, 0]} color="#C8A050" /><TBox size={[0.012, 0.08, 0.01]} pos={[0, -0.05, 0]} color="#C8A050" outline={0} /></group>;

const Blackout: React.FC = () => (
  <mesh position={[100, 1.2, 0]}><sphereGeometry args={[4, 16, 12]} /><meshBasicMaterial color="#000000" side={THREE.BackSide} /></mesh>
);

const World: React.FC<WorldProps> = ({ f, voice }) => {
  const place = placeAt(f);

  // ── JUN, the real boy
  const jPos = segP(f, [
    [0, [0.3, 0, 0.5]], [133, [0.3, 0, 0.5]],
    [305, [[310, [5.8, 0, 1.5]], [420, [3.6, 0, 1.2]]]], [439, [[460, [3.0, 0, 0.6]], [560, [1.6, 0, -0.6]]]],
    [607, [1.7, 0, 0.6]], [778, [1.7, 0, 0.6]], [816, [1.7, 0, 0.6]],
    [961, [-3.6, 0, -2.4]],
    [1188, [0.3, 0, 0.5]], [1309, [[1325, [0.1, 0, 5.2]], [1440, [0.25, 0, 1.6]]]], [1472, [0.25, 0, 0.55]],
    [2168, [[2176, [-1.4, 0, 0.4]], [2215, [0.3, 0, -2.5]]]],
    [2322, [[2340, [0.8, 0, -2.6]], [2400, [2.2, 0, -3.85]]]], [2435, [0.45, 0, 0.6]],
    [2523, [0.55, 0, 0.75]], [2569, [[2580, [0.2, 0, 0.4]], [2660, [-1.0, 0, -1.0]]]],
    [2731, [[2731, [-1.0, 0, -1.0]], [2810, [0.1, 0, -2.7]]]], [2931, [[2935, [0.1, 0, -2.7]], [3020, [0.9, 0, -2.75]]]],
    [3185, [[3190, [0.9, 0, -2.75]], [3235, [1.2, 0, -1.6]]]], [3394, [[3394, [1.2, 0, -1.6]], [3420, [0.5, 0, -3.5]]]],
    [3534, [[3534, [0.5, 0, -3.5]], [SWAP, [0.05, 0, -4.4]]]],
    // inside the mirror world
    [SWAP, [-0.3, 0, -7.4]], [3782, [[3790, [-0.3, 0, -7.4]], [3830, [0.0, 0, -8.3]]]], [3896, [0.0, 0, -8.0]],
    [4051, [0.0, 0, -5.15]], [4292, [-1.3, 0, -5.3]], [4742, [0.0, 0, -5.0]], [4989, [0.0, 0, -5.0]]]);
  const jRot = segN(f, [[0, 0.4], [305, -1.7], [439, -2.4], [560, 0.6], [607, -2.6], [816, 0.3], [961, 0.6], [1188, 0.4], [1309, Math.PI],
    [1460, 0.5], [1594, 0.3], [2168, 2.58], [2322, 2.6], [2435, -2.75], [2523, -2.9], [2569, 2.6], [2731, 2.8], [2810, Math.PI + 0.25],
    [2931, Math.PI - 0.2], [3185, -2.74], [3394, 0.5], [3460, Math.PI], [SWAP, 0.78], [3782, Math.PI], [3896, 0.35], [4051, 0],
    [4292, 0], [4742, 0]]);
  const jBeats = [
    { f: 0, a: 'idle', ex: 'scared', look: [-0.6, 0] }, { f: 133, a: 'idle', ex: 'horrified' },
    { f: 305, a: 'carry', ex: 'neutral' }, { f: 420, a: 'idle', ex: 'happy' }, { f: 439, a: 'walk', ex: 'excited' }, { f: 560, a: 'idle', ex: 'happy' },
    { f: 607, a: 'idle', ex: 'confused' }, { f: 700, a: 'idle', ex: 'nervous' }, { f: 816, a: 'thinking', ex: 'thinking' }, { f: 900, a: 'idle', ex: 'neutral' },
    { f: 961, a: 'idle', ex: 'tired' }, { f: 1088, a: 'double-take', ex: 'scared', tempo: 'snap' }, { f: 1150, a: 'idle', ex: 'scared' },
    { f: 1309, a: 'walk', ex: 'nervous' }, { f: 1460, a: 'idle', ex: 'nervous', look: [-0.8, 0] },
    { f: 1534, a: 'idle', ex: 'scared', look: [-0.8, 0] }, { f: 1594, a: 'horrified', ex: 'horrified' }, { f: 1660, a: 'idle', ex: 'scared' },
    { f: 1696, a: 'idle', ex: 'scared', say: 1755, mood: 'calm' }, { f: 1762, a: 'idle', ex: 'panic' }, { f: 1897, a: 'clutch', ex: 'nervous' },
    { f: 2092, a: 'horrified', ex: 'horrified', tempo: 'snap' },
    { f: 2168, a: 'walk', ex: 'panic' }, { f: 2215, a: 'point', ex: 'scared' }, { f: 2238, a: 'idle', ex: 'worried' },
    { f: 2322, a: 'walk', ex: 'nervous' }, { f: 2400, a: 'grab', ex: 'nervous' }, { f: 2435, a: 'grab', ex: 'nervous' },
    { f: 2523, a: 'idle', ex: 'scared' }, { f: 2569, a: 'walk', ex: 'nervous' }, { f: 2660, a: 'idle', ex: 'scared' },
    { f: 2731, a: 'walk', ex: 'confused' }, { f: 2810, a: 'idle', ex: 'confused' }, { f: 2851, a: 'wave', ex: 'confused' },
    { f: 2931, a: 'walk', ex: 'nervous' }, { f: 3020, a: 'idle', ex: 'scared' }, { f: 3048, a: 'idle', ex: 'horrified' },
    { f: 3185, a: 'shocked-jump', ex: 'horrified', tempo: 'snap' }, { f: 3250, a: 'idle', ex: 'scared' },
    { f: 3394, a: 'walk', ex: 'panic' }, { f: 3460, a: 'reach-flail', ex: 'panic', tempo: 'snap' },
    { f: SWAP, a: 'crouch', ex: 'tired' }, { f: 3740, a: 'idle', ex: 'confused' }, { f: 3782, a: 'walk', ex: 'nervous' }, { f: 3830, a: 'grab', ex: 'panic' },
    { f: 3896, a: 'reach-flail', ex: 'crying', say: 4010, mood: 'shout' }, { f: 4016, a: 'sigh', ex: 'crying' },
    { f: 4051, a: 'idle', ex: 'teary' }, { f: 4292, a: 'idle', ex: 'shocked' }, { f: 4566, a: 'idle', ex: 'crying' },
    { f: 4742, a: 'pat', ex: 'crying' }, { f: 4843, a: 'reach-flail', ex: 'crying' }, { f: 4931, a: 'pat', ex: 'crying' },
    { f: 4989, a: 'pat', ex: 'crying' }, { f: 5293, a: 'pat', ex: 'crying' }, { f: 5439, a: 'idle', ex: 'crying', say: 5594, mood: 'calm' }];
  const jHand = between(f, 305, 439) ? <Bag /> : between(f, 2400, 2523) ? <Key /> : undefined;
  const jOn = place !== 'black' && !(place === 'hall' && between(f, 778, 816)) && !between(f, 1052, 1088) && !between(f, 1188, 1309) && !between(f, 4989, 5261);

  // ── IMP, the reflection: mirrors Jun until it stops moving; after the swap it lives in the room
  let iPos: V3, iRot: number;
  if (f < 2837) [iPos, iRot] = mirrorOf(jPos, jRot);
  else if (f < SWAP) {
    iPos = segP(f, [[2837, [0.1, 0, -5.4]], [3079, [[3079, [0.1, 0, -5.4]], [3135, [0.05, 0, -5.0]]]], [3394, [[3394, [0.05, 0, -5.0]], [3430, [0.05, 0, -4.75]]]]]);
    iRot = segN(f, [[2837, 0], [3079, 0.05]]);
  } else {
    iPos = segP(f, [[SWAP, [0.0, 0, -3.9]], [4051, [-0.9, 0, -3.1]]]);
    iRot = segN(f, [[SWAP, 0], [4051, 0.9], [4292, Math.PI], [4361, -0.53], [4443, 0.75], [4566, -0.5], [4742, 0.7]]);
  }
  const iBeats = [
    { f: 0, a: 'idle', ex: 'neutral' }, { f: 2731, a: 'walk', ex: 'confused' }, { f: 2810, a: 'idle', ex: 'deadpan' },
    { f: 3048, a: 'idle', ex: 'smug' }, { f: 3079, a: 'walk', ex: 'smug' }, { f: 3135, a: 'pat', ex: 'smug' }, { f: 3190, a: 'idle', ex: 'smug' },
    { f: 3301, a: 'idle', ex: 'smug', say: 3390, mood: 'calm' }, { f: 3394, a: 'grab', ex: 'smug', tempo: 'snap' },
    { f: SWAP, a: 'idle', ex: 'smug' }, { f: 4051, a: 'idle', ex: 'deadpan' }, { f: 4361, a: 'idle', ex: 'smug' },
    { f: 4443, a: 'idle', ex: 'happy' }, { f: 4566, a: 'idle', ex: 'beam' }, { f: 4684, a: 'idle', ex: 'happy', say: 4740, mood: 'calm' },
    { f: 4742, a: 'idle', ex: 'smug' }];
  const iOn = (place === 'hall' && f >= 2569 && f < 4989);

  // ── Nanay and the owner
  const nPos = segP(f, [[305, [[310, [6.6, 0, 2.0]], [430, [4.1, 0, 2.2]]]], [439, [3.0, 0, 1.4]], [607, [2.5, 0, 0.1]],
    [2168, [0.9, 0, -3.45]], [4051, [[4160, [0.0, 0, 0.6]], [4220, [-0.4, 0, -1.6]]]], [4443, [[4460, [-0.4, 0, -1.6]], [4500, [-0.55, 0, -2.3]]]],
    [5129, [[5129, [-0.2, 0, 1.2]], [5260, [-0.2, 0, 3.6]]]]]);
  const nRot = segN(f, [[305, -1.6], [430, -2.0], [439, -2.2], [607, -1.9], [2168, 0], [4051, Math.PI], [4220, Math.PI - 0.1], [4460, -2.73], [5129, 0], [5200, Math.PI]]);
  const nBeats = [{ f: 305, a: 'carry', ex: 'happy' }, { f: 439, a: 'idle', ex: 'happy' }, { f: 607, a: 'idle', ex: 'confused' },
    { f: 2168, a: 'sit', ex: 'neutral' }, { f: 2215, a: 'sit', ex: 'confused' }, { f: 2238, a: 'sit', ex: 'deadpan' }, { f: 2272, a: 'sit', ex: 'eyeroll' },
    { f: 4051, a: 'walk', ex: 'neutral' }, { f: 4220, a: 'idle', ex: 'neutral' }, { f: 4443, a: 'pat', ex: 'teary', say: 4565, mood: 'calm' },
    { f: 4566, a: 'pat', ex: 'happy' }, { f: 4742, a: 'idle', ex: 'happy' }, { f: 5129, a: 'walk', ex: 'neutral' }, { f: 5200, a: 'idle', ex: 'scared' }];
  const nOn = (place === 'house' && between(f, 305, 961) && !between(f, 816, 961)) || (place === 'houseN' && between(f, 2168, 2322))
    || (place === 'hall' && between(f, 4051, 4989)) || between(f, 5129, 5261);

  const oPos = segP(f, [[607, [0.5, 0, -0.4]], [4051, [[4200, [0.0, 0, 0.8]], [4260, [1.4, 0, -2.0]]]], [5129, [[5135, [0.2, 0, 0.6]], [5260, [0.25, 0, 3.0]]]]]);
  const oRot = segN(f, [[607, 0.45], [4051, Math.PI], [4260, -2.2], [4292, Math.PI + 0.3], [4361, -2.0], [5129, 0], [5205, Math.PI]]);
  const oBeats = [{ f: 607, a: 'idle', ex: 'deadpan' }, { f: 666, a: 'point', ex: 'deadpan' }, { f: 700, a: 'scold', ex: 'angry' }, { f: 760, a: 'point', ex: 'deadpan' },
    { f: 4051, a: 'walk', ex: 'deadpan' }, { f: 4260, a: 'idle', ex: 'deadpan' }, { f: 4566, a: 'idle', ex: 'smug' },
    { f: 5129, a: 'walk', ex: 'neutral' }, { f: 5205, a: 'idle', ex: 'scared' }];
  const oOn = (place === 'house' && between(f, 607, 778)) || (place === 'hall' && between(f, 4200, 4989)) || between(f, 5129, 5261);

  const hallDoor = f < 2523 ? 0 : f < 3687 ? keys(f, [[2523, 0], [2600, 0.85]]) : f < 4051 ? 0 : f < 4989 ? keys(f, [[4115, 0], [4150, 0.9]]) : 0;

  return (
    <>
      {place === 'black' && <Blackout />}
      {(place === 'house' || place === 'houseN') && <LumangBahay f={f} night={place === 'houseN'} door={between(f, 305, 439) ? 1 : 0} />}
      {(place === 'hall' || place === 'hallN') && <Pasilyo f={f} night={place === 'hallN'} door={hallDoor} knocks={KNOCK_DOOR}
        locked={f < 2435 || f >= 4989} clock={place === 'hallN' ? [12, 0] : undefined} ripples={KNOCK_GLASS} rattle={[3840, 3856, 3872]} />}
      {jOn && <><Shadow pos={[jPos[0], 0.02, jPos[2]]} r={0.26} opacity={0.3} />
        <Person {...JUN} pos={jPos} rotY={jRot} frame={f} tOffset={0.4} inHandR={jHand} track={{ voice, beats: jBeats as any }} /></>}
      {iOn && <><Shadow pos={[iPos[0], 0.02, iPos[2]]} r={0.26} opacity={0.3} />
        <Person {...JUN} pos={iPos} rotY={iRot} frame={f} tOffset={0.9} track={{ voice, beats: iBeats as any }} /></>}
      {nOn && <><Shadow pos={[nPos[0], 0.02, nPos[2]]} r={0.3} opacity={0.3} />
        <Person {...NANAY} pos={nPos} rotY={nRot} frame={f} tOffset={1.2} inHandR={between(f, 305, 439) ? <Bag /> : undefined} track={{ voice, beats: nBeats as any }} /></>}
      {oOn && <><Shadow pos={[oPos[0], 0.02, oPos[2]]} r={0.28} opacity={0.3} />
        <Person {...OWNER} pos={oPos} rotY={oRot} frame={f} tOffset={2.0} track={{ voice, beats: oBeats as any }} /></>}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });

const shots: Shot[] = [
  S(0, [0.1, 1.6, 6.6], [0, 1.2, 0], 56, [[0.1, 1.5, 3.6], [0, 1.15, 0], 54]),                                   // hook: the hallway at night, the door
  S(133, [0.9, 1.45, 3.0], [0.3, 1.25, 0.5], 50, [[0.85, 1.42, 2.6], [0.3, 1.28, 0.5], 46], 'cut'),               // his own voice from inside
  S(305, [0.2, 1.6, 3.2], [4.6, 1.2, 1.4], 58, [[0.5, 1.6, 3.0], [4.4, 1.2, 1.3]], 'dissolve'),                    // moving in
  S(439, [3.4, 2.2, 3.6], [-0.4, 1.0, -1.8], 62, [[2.8, 2.0, 3.2], [-0.4, 1.0, -1.6]], 'cut'),                    // big, quiet, cheap
  S(607, [-0.6, 1.45, 2.6], [1.2, 1.1, -0.1], 56, [[-0.4, 1.45, 2.4], [1.2, 1.1, -0.1]], 'cut'),                  // the owner's condition
  S(700, [1.4, 1.4, 1.5], [0.5, 1.3, -0.4], 48, [[1.35, 1.4, 1.3], [0.5, 1.32, -0.4], 44], 'cut'),                 // huwag na huwag
  S(778, [0.1, 1.5, 6.4], [0, 1.1, 0], 52, [[0.1, 1.45, 5.0], [0, 1.1, 0]], 'cut'),                                // the room at the end of the hallway
  S(816, [2.4, 1.4, 2.8], [1.7, 1.25, 0.6], 50, [[2.3, 1.4, 2.6], [1.7, 1.28, 0.6]], 'cut'),                       // he did not ask
  S(961, [-2.6, 1.4, 0.3], [-3.6, 1.1, -2.4], 56, [[-2.7, 1.4, 0.0], [-3.6, 1.15, -2.4]], 'dissolve'),            // days pass, nights
  S(1052, [0.45, 2.2, 3.4], [0.88, 2.35, 3.4], 40, [[0.5, 2.3, 3.4], [0.88, 2.35, 3.4], 34], 'cut'),               // midnight
  S(1088, [-2.8, 1.4, -0.2], [-3.6, 1.3, -2.4], 46, [[-2.9, 1.4, -0.6], [-3.6, 1.3, -2.4], 42], 'cut'),           // he hears knocking
  S(1188, [0.0, 1.3, 2.6], [0, 1.1, 0], 50, [[0.0, 1.25, 1.8], [0, 1.1, 0], 46], 'cut'),                          // three knocks
  S(1309, [-0.3, 1.5, 0.35], [0.1, 1.1, 4.0], 56, [[-0.3, 1.5, 0.4], [0.2, 1.1, 2.2]], 'cut'),                       // he walks to the door
  S(1472, [0.7, 1.4, 2.4], [0.2, 1.25, 0.4], 48, [[0.65, 1.4, 2.0], [0.2, 1.28, 0.45], 44], 'cut'),                // a whisper
  S(1594, [0.55, 1.38, 1.9], [0.25, 1.3, 0.5], 42, [[0.5, 1.36, 1.6], [0.25, 1.3, 0.5], 38], 'cut'),               // his own voice
  S(1696, [-0.4, 1.4, 2.6], [0.25, 1.2, 0.5], 52, [[-0.35, 1.4, 2.4], [0.2, 1.2, 0.4]], 'cut'),                   // who are you?
  S(1762, [0.0, 1.2, 2.2], [0, 1.15, 0], 48, [[0.0, 1.2, 1.6], [0, 1.15, 0], 44], 'cut'),                         // open the door
  S(1897, [0.8, 1.3, 2.2], [0.25, 1.1, 0.5], 50, [[0.75, 1.3, 1.9], [0.25, 1.15, 0.5]], 'cut'),                    // trembling hands
  S(2092, [0.0, 1.3, 2.4], [0, 1.15, 0], 46, [[0.0, 1.3, 1.4], [0, 1.15, 0], 40], 'cut'),                          // locked in here for so long
  S(2168, [2.8, 1.5, -0.4], [0.7, 1.0, -2.9], 56, [[2.6, 1.5, -0.6], [0.7, 1.0, -3.0]], 'cut'),                   // he runs to his mother
  S(2322, [1.0, 1.4, -1.6], [2.4, 1.0, -3.8], 58, [[1.2, 1.4, -1.8], [2.3, 1.0, -3.9]], 'dissolve'),              // next day: the key
  S(2435, [-0.55, 1.4, 2.6], [0.2, 1.0, 0.2], 52, [[-0.5, 1.4, 2.3], [0.2, 1.0, 0.2]], 'cut'),                    // he unlocks it
  S(2523, [-0.2, 1.6, 3.2], [0, 1.1, -2], 54, [[-0.15, 1.55, 2.6], [0, 1.1, -3]], 'cut'),                          // the door opens slowly
  S(2569, [2.2, 2.2, -0.4], [-0.5, 0.8, -3.0], 66, [[2.0, 2.1, -0.6], [-0.5, 0.8, -3.0]], 'cut'),                 // dark, cold
  S(2669, [0.15, 1.4, -0.6], [0, 1.2, -4.45], 52, [[0.1, 1.35, -1.8], [0, 1.2, -4.45], 48], 'cut'),               // the big mirror
  S(2731, [1.9, 1.4, -1.0], [-0.2, 1.2, -3.6], 58, [[1.8, 1.4, -1.4], [-0.2, 1.2, -3.6]], 'cut'),                 // he comes closer
  S(2837, [0.9, 1.35, -1.6], [0.1, 1.25, -5.4], 50, [[0.85, 1.35, -1.9], [0.1, 1.25, -5.4]], 'cut'),               // the reflection does not move
  S(2931, [-0.7, 1.4, -1.4], [0.3, 1.2, -4.6], 58, [[-0.65, 1.4, -1.6], [0.3, 1.2, -4.6]], 'cut'),                 // he moves, it stares
  S(3030, [0.25, 1.35, -2.2], [0.1, 1.25, -5.4], 44, [[0.2, 1.33, -3.0], [0.1, 1.25, -5.4], 40], 'cut'),          // it smiles
  S(3079, [-1.0, 1.4, -2.2], [0.05, 1.3, -4.8], 54, [[-0.9, 1.4, -2.5], [0.05, 1.3, -4.8]], 'cut'),                  // it knocks from inside the glass
  S(3185, [-1.4, 1.4, -3.9], [1.0, 1.2, -2.0], 56, [[-1.3, 1.4, -3.8], [1.0, 1.2, -2.0]], 'cut'),                 // he steps back
  S(3250, [0.4, 1.35, -2.6], [0.05, 1.3, -5.0], 46, [[0.35, 1.35, -3.0], [0.05, 1.3, -5.0], 42], 'cut'),          // finally... you came
  S(3394, [2.0, 1.4, -2.6], [0.2, 1.2, -4.1], 56, [[1.9, 1.4, -2.9], [0.2, 1.2, -4.1]], 'cut'),                   // a cold hand on his arm
  S(3534, [1.6, 1.4, -2.4], [0.0, 1.2, -4.5], 50, [[1.0, 1.35, -3.4], [0.0, 1.2, -4.6], 40], 'cut'),              // pulled into the mirror
  S(3608, [100, 1.2, 0], [100, 1.2, -1], 50),                                                                       // everything goes dark
  S(3687, [1.8, 1.4, -5.3], [-0.3, 0.6, -7.5], 58, [[1.7, 1.4, -5.5], [-0.3, 0.7, -7.5]], 'dissolve'),            // he wakes inside
  S(3782, [1.2, 1.5, -5.6], [0, 1.1, -8.6], 54, [[1.1, 1.5, -5.9], [0, 1.1, -8.6]], 'cut'),                       // the door is locked
  S(3896, [0.9, 1.4, -6.0], [0, 1.3, -8.0], 48, [[0.85, 1.4, -6.3], [0, 1.3, -8.0], 44], 'cut'),                  // help me!
  S(4016, [2.0, 2.2, -5.0], [-0.2, 0.8, -7.8], 64, [[1.9, 2.1, -5.2], [-0.2, 0.8, -7.8]], 'cut'),                 // no one heard
  S(4051, [1.7, 1.5, -3.6], [0, 1.1, -0.5], 58, [[1.6, 1.5, -3.7], [0, 1.1, -0.6]], 'cut'),                       // the door opens: his mother, the owner
  S(4292, [0.3, 1.45, -7.6], [0.0, 1.2, -1.5], 50, [[0.3, 1.45, -7.2], [0.0, 1.2, -1.5], 46], 'cut'),             // they look at the mirror (seen from inside)
  S(4361, [-1.9, 1.4, -1.4], [-0.9, 1.3, -3.1], 46, [[-1.85, 1.4, -1.6], [-0.9, 1.3, -3.1], 42], 'cut'),          // his reflection, smiling
  S(4443, [0.9, 1.45, -3.9], [-0.7, 1.2, -2.6], 54, [[0.85, 1.45, -3.8], [-0.7, 1.2, -2.6]], 'cut'),             // welcome back, anak
  S(4566, [-1.9, 1.4, -1.5], [-0.9, 1.3, -3.0], 46, [[-1.85, 1.4, -1.7], [-0.9, 1.3, -3.0], 42], 'cut'),          // miss na miss ko kayo, Ma
  S(4742, [0.9, 1.35, -1.6], [-0.1, 1.3, -4.6], 50, [[0.7, 1.35, -2.0], [-0.05, 1.3, -4.8], 46], 'cut'),          // it was not him
  S(4843, [0.25, 1.35, -2.6], [0, 1.3, -5.0], 46, [[0.2, 1.35, -3.2], [0, 1.3, -5.0], 40], 'cut'),                // the real one, left inside
  S(4989, [0.1, 1.5, 6.6], [0, 1.1, 0], 54, [[0.1, 1.45, 4.6], [0, 1.1, 0]], 'dissolve'),                          // to this day
  S(5129, [0.35, 1.5, 6.5], [0, 1.1, 1.5], 56, [[0.35, 1.5, 6.2], [0, 1.1, 2.0]], 'cut'),                         // people passing
  S(5261, [0.6, 1.35, -1.6], [0, 1.3, -4.6], 50, [[0.5, 1.35, -2.1], [0, 1.3, -4.8], 46], 'cut'),                 // knocking from inside the glass
  S(5439, [0.25, 1.35, -3.0], [0, 1.3, -5.0], 44, [[0.15, 1.35, -3.6], [0, 1.32, -5.0], 38], 'cut'),              // Ma... ako ang tunay mong anak
];

const film: FilmDef = {
  frames: 5594,
  voice: 'salamin-voice.wav',
  words: 'salamin-words.json',
  mouth: 'salamin-mouth.json',
  sfx: 'salamin-sfx.wav',
  shots,
  World,
};
export default film;
