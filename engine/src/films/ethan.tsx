/** ethan — Ang Matandang Pulubi (0:49, Tagalog). Ethan feeds an old beggar on the corner every day; Kevin mocks him, slaps him,
 *  throws his food away; Ethan doesn't hit back. The old man disappears — he is in the hospital. Ethan visits, finds an old photo;
 *  his mother sees it and cries: the old man is her long-lost father. Kevin comes to say sorry.
 *  Places: Kanto noon (0–615) · Kanto morning (615–750) · Ospital (750–1471).
 *  Cast: castPH — Ethan = jun · Kevin = migs in a school polo · Lolo = ben (ragged, then a hospital gown) · Nanay = rosa · Aling Nena (store). */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Kanto } from '../sets/Kanto';
import { Ospital, OldPhoto } from '../sets/Ospital';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow } from '../style/toon';
import { keys3 } from '../style/kit';
import { CAST } from '../style/castPH';
import { PandesalBag } from '../style/tindaProps';

type V3 = [number, number, number];
const PI = Math.PI;
const SW = 0.12;
const between = (f: number, a: number, b: number) => f >= a && f < b;
const D = (d: Record<string, unknown>) => d as any;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);
const faceMix = (a: V3, b: [number, number], cam: [number, number]) => face(a, [(b[0] + cam[0]) / 2, (b[1] + cam[1]) / 2]);

const ETHAN = CAST.jun;
const KEVIN = { ...CAST.migs, design: D({ troupe: 'big', hair: 'undercut', garment: 'polo', collar: true }), color: '#F4F4F0', pants: '#22283A' };
const LOLO = { ...CAST.ben, design: D({ troupe: 'skinny', hair: 'bald', hairColor: '#ECECEC', garment: 'polo', wrinkles: true, stubble: true, patch: '#A89070', stain: true }), color: '#8A7A5A', pants: '#5A5048' };
const LOLO_GOWN = { ...LOLO, design: D({ troupe: 'skinny', hair: 'bald', hairColor: '#ECECEC', garment: 'polo', wrinkles: true, print: 'dots', printColor: '#FFFFFF' }), color: '#8CB8D8', pants: '#8CB8D8' };

const Lunchbox: React.FC = () => <TBox size={[0.22, 0.09, 0.15]} color="#E84A3C"><TBox size={[0.23, 0.02, 0.16]} pos={[0, 0.055, 0]} color="#F2C230" /></TBox>;
const Crate: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <TBox size={[0.5, 0.42, 0.38]} pos={[0, 0.21, 0]} color="#B8834E" />
    {[0.1, 0.22, 0.34].map((y) => <TBox key={y} size={[0.51, 0.03, 0.39]} pos={[0, y, 0]} color="#8A5A3C" outline={0} />)}
    <TBox size={[0.55, 0.03, 0.45]} pos={[0, 0.43, 0]} color="#7A6A58" />
  </group>
);
/** the beggar's corner: crate, a cardboard mat, a tin can for coins, a plastic bag */
const Corner: React.FC<{ can?: boolean }> = ({ can = true }) => (
  <>
    <Crate pos={[-1.95, SW, -1.05]} />
    <TBox size={[0.9, 0.015, 0.6]} pos={[-1.75, SW + 0.008, -0.85]} rot={[0, 0.15, 0]} color="#C8A878" outline={0} />
    {can && <TCyl r={0.06} h={0.1} pos={[-1.5, SW + 0.06, -0.75]} color="#B8BCC0" />}
    <TBox size={[0.2, 0.22, 0.14]} pos={[-2.35, SW + 0.11, -0.9]} rot={[0, 0.4, 0.1]} color="#E8E8E0" />
  </>
);

const LOLO_K: V3 = [-1.95, SW, -1.05];
const ETH_K: V3 = [-1.3, SW, -0.65];
const KCAM: [number, number] = [-1.0, 2.4];

export const World: React.FC<WorldProps> = ({ f, voice }) => {
  // ───── KANTO, NOON (0–615) ─────
  if (f < 615) {
    const kevPos: V3 = f < 375 ? keys3(f, [[220, [-0.6, SW, -0.4]], [260, [0.1, SW, -0.35]]]) : f < 450 ? [-0.35, SW, -0.35] : [-0.7, SW, -0.45];
    const ethPos: V3 = f < 555 ? ETH_K : keys3(f, [[555, ETH_K], [588, [-0.85, SW, 0.15]]]);
    const boxAt = (): V3 | null => {
      if (between(f, 476, 496)) { const u = (f - 476) / 20; return [-0.75 + u * 0.15, 1.0 + Math.sin(u * PI) * 0.45 - u * 0.86, -0.35 + u * 0.55]; }
      if (f >= 496 && f < 600) return [-0.6, SW + 0.05, 0.2];
      return null;
    };
    const box = boxAt();
    return (
      <>
        <Kanto f={f} time="noon" />
        <Corner />
        <Shadow pos={[LOLO_K[0], SW + 0.01, LOLO_K[2] + 0.1]} r={0.3} opacity={0.4} />
        <Person {...LOLO} pos={LOLO_K} rotY={0.35} frame={f} tOffset={1.3}
          inHandR={between(f, 300, 615) ? <PandesalBag /> : undefined}
          track={{ beats: [{ f: 0, a: 'sit', ex: 'scared', look: [0.8, 0.1] }, { f: 130, a: 'sit', ex: 'sad', look: [0.4, 0.1] }, { f: 240, a: 'receive', ex: 'teary' }, { f: 300, a: 'sit', ex: 'happy', look: [0.8, 0.1] },
            { f: 400, a: 'sit', ex: 'worried', look: [0.9, 0] }, { f: 480, a: 'sit', ex: 'sad', look: [0.8, 0] }] }} />
        <Shadow pos={[ethPos[0], SW + 0.01, ethPos[2]]} r={0.26} opacity={0.45} />
        <Person {...ETHAN} pos={ethPos} rotY={f < 555 ? (f < 375 ? faceMix(ETH_K, [LOLO_K[0], LOLO_K[2]], KCAM) : faceMix(ETH_K, [kevPos[0], kevPos[2]], KCAM)) : f < 590 ? 0.8 : 0.3} frame={f} tOffset={0.4}
          inHandR={f < 300 && f >= 225 ? <PandesalBag /> : between(f, 430, 476) ? <Lunchbox /> : f >= 600 ? <Lunchbox /> : undefined}
          track={{ voice, beats: [{ f: 0, a: 'struck', ex: 'shocked', tempo: 'snap' }, { f: 80, a: 'clutch', ex: 'teary' },
            { f: 225, a: 'give', ex: 'happy' }, { f: 300, a: 'idle', ex: 'happy', look: [-0.8, 0] }, { f: 380, a: 'idle', ex: 'embarrassed', look: [0.8, 0] },
            { f: 430, a: 'idle', ex: 'neutral' }, { f: 476, a: 'shocked-jump', ex: 'shocked', tempo: 'snap' }, { f: 520, a: 'sigh', ex: 'sad' },
            { f: 555, a: 'walk', ex: 'sad' }, { f: 590, a: 'crouch', ex: 'sad' }] }} />
        <Shadow pos={[kevPos[0], SW + 0.01, kevPos[2]]} r={0.3} opacity={0.45} />
        <Person {...KEVIN} pos={kevPos} rotY={f < 220 ? face(kevPos, [ETH_K[0], ETH_K[2]]) + 0.3 : faceMix(kevPos, [ETH_K[0], ETH_K[2]], [0.2, 2.4])} frame={f} tOffset={1.6}
          inHandR={between(f, 456, 476) ? <Lunchbox /> : undefined}
          track={{ voice, beats: [{ f: 0, a: 'slash', ex: 'angry', tempo: 'snap' }, { f: 60, a: 'idle', ex: 'smug', look: [-0.8, 0] }, { f: 220, a: 'walk', ex: 'smug' }, { f: 262, a: 'smug', ex: 'smug' },
            { f: 372, a: 'point', ex: 'laughing', say: 448, mood: 'laugh' }, { f: 452, a: 'grab', ex: 'smug' }, { f: 472, a: 'give', ex: 'laughing', tempo: 'snap' }, { f: 520, a: 'laugh', ex: 'laughing' }] }} />
        {box && <group position={box} rotation={[f < 496 ? f * 0.35 : 0.2, 0.5, f < 496 ? f * 0.2 : 0]}><Lunchbox /></group>}
        {f >= 496 && f < 600 && [0, 1, 2, 3, 4].map((i) => <TCyl key={i} r={0.03} h={0.015} pos={[-0.45 + i * 0.07, SW + 0.01, 0.3 + (i % 2) * 0.07]} color="#F2F2E6" outline={0} />)}
      </>
    );
  }
  // ───── KANTO, NEXT MORNING (615–750): the corner is empty; Aling Nena tells Ethan ─────
  if (f < 750) {
    const ePath = (fr: number): V3 => keys3(fr, [[615, [1.6, SW, -0.55]], [665, [-1.2, SW, -0.6]]]);
    return (
      <>
        <Kanto f={f} time="morning" />
        <Corner can={false} />
        <Person {...ETHAN} path={ePath} rotY={f < 665 ? -PI / 2 : f < 690 ? -1.9 : 1.3} frame={f} tOffset={0.4} inHandR={<PandesalBag />}
          track={{ beats: [{ f: 615, a: 'walk', ex: 'happy' }, { f: 667, a: 'idle', ex: 'worried', look: [-0.8, -0.2] }, { f: 692, a: 'idle', ex: 'worried', look: [0.8, 0] }, { f: 712, a: 'idle', ex: 'shocked', look: [0.8, 0], tempo: 'snap' }] }} />
        <Person {...CAST.nena} pos={[-0.1, SW, -0.75]} rotY={-1.1} frame={f} tOffset={1.0}
          track={{ beats: [{ f: 615, a: 'sweep', ex: 'neutral' }, { f: 680, a: 'idle', ex: 'worried', look: [-0.8, 0] }, { f: 700, a: 'point', ex: 'sad' }, { f: 730, a: 'sigh', ex: 'sad' }] }} />
      </>
    );
  }
  // ───── OSPITAL (750–1471) ─────
  const ethPos: V3 = keys3(f, [[750, [-2.0, 0, 1.75]], [800, [-0.55, 0, -0.75]], [1130, [-0.55, 0, -0.75]], [1150, [-0.8, 0, -0.2]]]);
  const ethRot = f < 800 ? face([-2.0, 0, 1.75], [-0.55, -0.75]) : f < 820 ? face(ethPos, [0.0, -1.3]) : f < 870 ? 0.58 : f < 1140 ? 0.3 : 1.1;
  const rosaPath = (fr: number): V3 => keys3(fr, [[860, [-2.0, 0, 1.75]], [905, [-1.05, 0, -0.35]], [1040, [-1.05, 0, -0.35]], [1075, [-0.35, 0, -1.25]]]);
  const kevPath = (fr: number): V3 => keys3(fr, [[1140, [-2.0, 0, 1.75]], [1166, [-0.4, 0, 0.9]], [1190, [0.1, 0, -0.15]]]);
  const photoInEthan = between(f, 830, 925);
  const photoInRosa = between(f, 925, 1040);
  const lastWide = f >= 1290;
  return (
    <>
      <Ospital f={f} photoOnTable={!photoInEthan && !photoInRosa} />
      <Person {...LOLO_GOWN} pos={[0.0, 0.07, -1.25]} rotY={-1.2} frame={f} tOffset={1.3}
        track={{ beats: [{ f: 750, a: 'sit', ex: 'tired', tempo: 'cut', look: [-0.6, -0.3] }, { f: 800, a: 'sit', ex: 'happy', look: [-0.8, 0.1] }, { f: 960, a: 'sit', ex: 'shocked', look: [-0.8, 0.1] },
          { f: 1040, a: 'sit', ex: 'teary', look: [-0.6, 0.2] }, { f: 1200, a: 'sit', ex: 'happy', look: [-0.6, 0.2] }, { f: 1300, a: 'sit', ex: 'beam', look: [-0.8, 0.1] }] }} />
      <Person {...ETHAN} pos={ethPos} rotY={ethRot} frame={f} tOffset={0.4}
        inHandR={photoInEthan ? <OldPhoto s={1.3} /> : undefined}
        track={{ beats: [{ f: 750, a: 'walk', ex: 'worried', tempo: 'cut' }, { f: 800, a: 'mano', ex: 'happy' }, { f: 830, a: 'hold-up', ex: 'thinking' }, { f: 870, a: 'offer', ex: 'confused' },
          { f: 925, a: 'idle', ex: 'confused', look: [-0.8, 0] }, { f: 980, a: 'idle', ex: 'shocked', look: [0.6, -0.2], tempo: 'snap' }, { f: 1040, a: 'idle', ex: 'teary', look: [0.6, -0.2] },
          { f: 1140, a: 'walk', ex: 'neutral' }, { f: 1190, a: 'idle', ex: 'neutral', look: [0.8, 0] }, { f: 1240, a: 'pat', ex: 'happy' }, { f: 1300, a: 'idle', ex: 'beam', look: [0.8, 0] }] }} />
      {f >= 860 && <Person {...CAST.rosa} path={rosaPath} rotY={f < 905 ? face([-2.0, 0, 1.75], [-1.05, -0.35]) : f < 1040 ? (f < 925 ? 1.9 : 2.0) : f < 1075 ? 2.2 : 1.6} frame={f} tOffset={0.9}
        inHandR={photoInRosa ? <OldPhoto s={1.2} rot={[0, PI, 0]} /> : undefined}
        track={{ voice, beats: [{ f: 860, a: 'walk', ex: 'neutral' }, { f: 905, a: 'idle', ex: 'confused', look: [0.8, 0] }, { f: 925, a: 'hold-up', ex: 'shocked', tempo: 'snap' },
          { f: 945, a: 'hold-up', ex: 'teary' }, { f: 966, a: 'idle', ex: 'crying', say: 1036, mood: 'calm', look: [0.6, -0.2] }, { f: 1045, a: 'walk', ex: 'crying' }, { f: 1078, a: 'cradle', ex: 'crying' }, { f: 1200, a: 'idle', ex: 'teary', look: [0.8, 0] }, { f: 1300, a: 'idle', ex: 'happy', look: [0.8, 0] }] }} />}
      {f >= 1140 && <Person {...KEVIN} path={kevPath} rotY={f < 1166 ? face([-2.0, 0, 1.75], [-0.4, 0.9]) : f < 1190 ? face([-0.4, 0, 0.9], [0.1, -0.15]) : lastWide ? -0.6 : -1.07} frame={f} tOffset={1.6}
        track={{ beats: [{ f: 1140, a: 'walk', ex: 'embarrassed' }, { f: 1188, a: 'embarrassed', ex: 'embarrassed' }, { f: 1215, a: 'palm-out', ex: 'teary' }, { f: 1260, a: 'idle', ex: 'teary', look: [-0.8, -0.2] }, { f: 1300, a: 'idle', ex: 'happy', look: [-0.8, 0] }] }} />}
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans'], fly?: boolean): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}), ...(fly ? { fly } : {}) });

const shots: Shot[] = [
  // hook: the slap, Kevin's hand mid-swing, Ethan and the old man in one frame → glide to the old man's face (sino talaga)
  S(0, [-2.1, 1.3, 1.45], [-1.0, 1.05, -0.5], 60, [[-1.75, 1.05, 0.45], [-1.95, 0.85, -1.0], 50]),
  // every day: Ethan gives pandesal, Kevin watches from the side
  S(225, [-0.2, 1.3, 1.6], [-1.3, 0.9, -0.75], 58, [[0.1, 1.35, 1.7], [-0.9, 0.95, -0.6]], 'cut'),
  // Pulubi ka rin ba: low on Kevin laughing
  S(372, [-0.6, 0.85, 1.0], [-0.3, 1.3, -0.35], 56, [[-0.7, 0.85, 1.1], [-0.3, 1.35, -0.35]]),
  // the food thrown: hard cut on the hit
  S(470, [0.4, 1.2, 1.35], [-0.8, 0.8, -0.3], 58, [[0.35, 1.15, 1.4], [-0.7, 0.6, 0.0]], 'cut'),
  // he doesn't hit back: Ethan crouches to pick it up, the old man watching behind
  S(550, [0.2, 0.9, 1.6], [-0.9, 0.6, -0.2], 56, [[0.1, 0.85, 1.5], [-1.1, 0.55, -0.3]]),
  // next morning: the empty corner, Ethan arrives
  S(615, [0.6, 1.4, 2.4], [-1.5, 0.7, -0.9], 58, [[-0.2, 1.3, 1.9], [-1.1, 0.9, -0.7]]),
  S(690, [0.9, 1.25, 0.95], [-0.65, 1.1, -0.7], 54, [[0.8, 1.25, 1.1], [-0.65, 1.1, -0.7]]),
  // hospital: Ethan walks in to the old man's bed
  S(750, [-0.2, 1.6, 2.6], [-0.8, 0.9, -0.5], 60, [[0.3, 1.45, 1.7], [-0.3, 0.9, -1.0]]),
  // the old photo
  S(828, [0.55, 1.3, 0.75], [-0.3, 1.2, -0.75], 52, [[0.45, 1.3, 0.6], [-0.3, 1.25, -0.75], 46]),
  // Nanay comes in and sees it: Anak, lolo mo iyan
  S(900, [0.65, 1.35, -0.5], [-1.0, 1.2, -0.4], 54, [[0.6, 1.35, -0.6], [-1.05, 1.25, -0.4]]),
  // she goes to her father
  S(1040, [-1.4, 1.3, 0.9], [-0.1, 0.9, -1.2], 56, [[-1.2, 1.25, 0.6], [-0.1, 0.9, -1.25]]),
  // Kevin comes to say sorry
  S(1140, [-0.6, 1.5, 2.5], [-1.0, 1.0, 0.6], 58, [[-0.35, 1.3, 1.6], [-0.35, 1.05, -0.2]]),
  // the lesson: pull back over all of them
  S(1290, [-0.35, 1.3, 1.6], [-0.35, 1.05, -0.2], 58, [[-0.5, 2.2, 2.6], [-0.3, 0.9, -0.7], 60]),
];

const film: FilmDef = {
  frames: 1471,
  voice: 'ethan-voice.wav',
  words: 'ethan-words.json',
  mouth: 'ethan-mouth.json',
  sfx: 'ethan-sfx.wav',
  shots,
  World,
};
export default film;
