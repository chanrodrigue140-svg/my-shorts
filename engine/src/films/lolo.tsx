/** lolo — 65 Taon (1:17, Tagalog). Lolo Andoy and Lola Pilar, married 65 years, never slept apart; he makes her coffee every
 *  morning. Both fall sick and are put in separate hospital rooms; Lolo won't eat or sleep and begs the nurse. The nurses wheel his
 *  bed into her room at night, the two beds side by side, and they sleep holding hands.
 *  Places: Ospital day (hook 0–133) · Sala dusk (133–620) · Sala night (620–750) · Ospital day, Lolo's room (750–1340) ·
 *  Ospital night, Lola's room (1340–2296).
 *  Cast: castPH — Andoy = ben · Pilar = mering · two nurses + a doctor (new, plain). */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Sala } from '../sets/Sala';
import { Ospital } from '../sets/Ospital';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow } from '../style/toon';
import { keys3 } from '../style/kit';
import { Bed } from '../style/props2';
import { CAST } from '../style/castPH';
import { CoffeeCup, LugawBowl } from '../style/tindaProps';

type V3 = [number, number, number];
const PI = Math.PI;
const between = (f: number, a: number, b: number) => f >= a && f < b;
const D = (d: Record<string, unknown>) => d as any;
const face = (a: V3, b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const ANDOY = CAST.ben;
const PILAR = CAST.mering;
export const ANDOY_GOWN = { ...ANDOY, design: D({ troupe: 'skinny', hair: 'bald', hairColor: '#ECECEC', spectacles: true, garment: 'polo', wrinkles: true }), color: '#8CB8D8', pants: '#8CB8D8' };
export const PILAR_GOWN = { ...PILAR, design: D({ troupe: 'small', hair: 'bun', hairColor: '#C4C4C8', spectacles: true, garment: 'blouse', print: 'dots', printColor: '#FFFFFF', wrinkles: true }), color: '#E8B0C4', pants: '#E8B0C4' };
export const NURSE1 = { design: D({ troupe: 'standard', hair: 'bun', hairColor: '#2A1E18', garment: 'blouse', collar: true }), skin: '#E0AA80', color: '#F6F6F2', pants: '#F6F6F2', height: 1.5 };
export const NURSE2 = { design: D({ troupe: 'skinny', hair: 'ponytail', hairColor: '#3A2418', garment: 'blouse', collar: true }), skin: '#C89068', color: '#F6F6F2', pants: '#F6F6F2', height: 1.46 };
const DOCTOR = { design: D({ troupe: 'standard', hair: 'side', spectacles: true, garment: 'blazer', inner: '#8CB8D8' }), skin: '#E8B890', color: '#F8F8F8', pants: '#3A4A6A', height: 1.6 };

const Tray: React.FC = () => (
  <group>
    <TBox size={[0.34, 0.02, 0.24]} color="#C8CCD0" />
    <group position={[-0.06, 0.01, 0]}><LugawBowl /></group>
    <TCyl r={0.03} h={0.08} pos={[0.1, 0.05, 0.04]} color="#BEE0F4" />
  </group>
);

/** a hospital bed on wheels (Bed + metal base + wheels) */
export const WardBed: React.FC<{ pos: V3; blanket: string }> = ({ pos, blanket }) => (
  <group position={pos}>
    <group position={[0, 0.08, 0]}><Bed pos={[0, 0, 0]} blanket={blanket} w={0.95} /></group>
    {[[-0.42, -0.9], [0.42, -0.9], [-0.42, 0.9], [0.42, 0.9]].map(([x, z], i) => <TCyl key={i} r={0.045} h={0.04} pos={[x, 0.045, z]} rot={[0, 0, PI / 2]} color="#2A2A30" />)}
    <TBox size={[1.0, 0.05, 0.05]} pos={[0, 0.75, 1.05]} color="#B8BCC0" />
  </group>
);

export const World: React.FC<WorldProps> = ({ f, voice }) => {
  // ───── HOOK, OSPITAL DAY (0–133): Lola's bed is wheeled away from Lolo's ─────
  if (f < 133) {
    const lolaBed = keys3(f, [[0, [-0.6, 0, -1.25]], [125, [-1.7, 0, 0.9]]]);
    return (
      <>
        <Ospital f={f} furnish={false} />
        <WardBed pos={[0.75, 0, -1.45]} blanket="#7FB0D8" />
        <Person {...ANDOY_GOWN} pos={[0.45, 0.15, -1.15]} rotY={-0.5} frame={f} tOffset={1.3}
          track={{ beats: [{ f: 0, a: 'reach-flail', ex: 'panic', tempo: 'snap' }, { f: 60, a: 'reach-flail', ex: 'crying' }] }} />
        <WardBed pos={lolaBed} blanket="#E8B0C4" />
        <Person {...PILAR_GOWN} pos={add(lolaBed, [0.05, 0.15, 0.25])} rotY={1.4} frame={f} tOffset={0.6}
          track={{ beats: [{ f: 0, a: 'sit', ex: 'teary', look: [0.8, 0] }, { f: 70, a: 'seat-offer', ex: 'crying' }] }} />
        <Person {...NURSE1} pos={add(lolaBed, [-0.3, 0, 1.3])} rotY={0} frame={f} tOffset={0.9} track={{ beats: [{ f: 0, a: 'carry', ex: 'worried' }] }} />
        <Person {...NURSE2} pos={add(lolaBed, [0.32, 0, 1.3])} rotY={0} frame={f} tOffset={0.2} track={{ beats: [{ f: 0, a: 'carry', ex: 'sad' }] }} />
      </>
    );
  }
  // ───── HOME, SALA (133–750): on the sofa · his morning coffee · both fall sick at night ─────
  if (f < 750) {
    const night = f >= 620;
    const lolo: V3 = night ? [-0.15, 0, -0.25] : between(f, 383, 560) ? keys3(f, [[383, [-0.25, 0.05, -0.95]], [410, [-0.4, 0, -0.25]]]) : [-0.25, 0.05, -0.95];
    const loloStands = night || between(f, 400, 560);
    const lola: V3 = night ? [0.5, 0, -0.3] : [0.55, 0.05, -0.95];
    return (
      <>
        <Sala f={f} time={night ? 'night' : 'dusk'} />
        {!between(f, 470, 560) && !night && <group position={[0.35, 0.39, -0.2]}><CoffeeCup s={1.3} /></group>}
        {!night && <group position={[0.0, 0.39, -0.15]}><CoffeeCup s={1.3} /></group>}
        <Shadow pos={[lolo[0], 0.02, lolo[2]]} r={0.3} opacity={0.4} />
        <Person {...ANDOY} pos={loloStands ? [lolo[0], 0, lolo[2]] : lolo} rotY={night ? 1.2 : loloStands ? (f < 470 ? 0.9 : face(lolo, [0.55, -0.95]) - 0.4) : 0.35} frame={f} tOffset={1.3}
          inHandR={between(f, 470, 560) ? <CoffeeCup s={1.3} /> : undefined}
          track={{ beats: [{ f: 133, a: 'sit', ex: 'happy', look: [0.8, 0.05] }, { f: 260, a: 'sit', ex: 'beam', look: [0.8, 0.05] },
            { f: 383, a: 'walk', ex: 'happy' }, { f: 412, a: 'stir', ex: 'happy' }, { f: 470, a: 'offer', ex: 'beam' }, { f: 540, a: 'idle', ex: 'happy', look: [0.8, -0.2] },
            { f: 560, a: 'sit', ex: 'happy', look: [0.8, 0] }, { f: 620, a: 'pat', ex: 'worried', tempo: 'cut' }, { f: 690, a: 'cough', ex: 'tired' }] }} />
        <Person {...PILAR} pos={lola} rotY={night ? -1.3 : -0.35} frame={f} tOffset={0.6}
          inHandR={between(f, 560, 620) ? <CoffeeCup s={1.3} /> : undefined}
          track={{ beats: [{ f: 133, a: 'sit', ex: 'happy', look: [-0.8, 0.05] }, { f: 260, a: 'sit', ex: 'laughing', look: [-0.8, 0.05] },
            { f: 400, a: 'sit', ex: 'happy', look: [-0.8, -0.1] }, { f: 560, a: 'seat-offer', ex: 'beam' }, { f: 620, a: 'cough', ex: 'tired', tempo: 'cut' }, { f: 700, a: 'clutch', ex: 'tired' }] }} />
      </>
    );
  }
  // ───── LOLO'S ROOM, DAY (750–1340): alone; won't eat; begs the nurse; the nurse goes to the doctor ─────
  if (f < 1340) {
    const loloPos: V3 = [-0.05, 0.07, -1.2];
    const nPath = (fr: number): V3 => keys3(fr, [[790, [-2.0, 0, 1.6]], [830, [-0.95, 0, -1.3]], [1240, [-0.95, 0, -1.3]], [1268, [-1.55, 0, 0.6]]]);
    return (
      <>
        <Ospital f={f} photoOnTable={false} />
        <Person {...ANDOY_GOWN} pos={loloPos} rotY={-1.2} frame={f} tOffset={1.3}
          track={{ voice, beats: [{ f: 750, a: 'sit', ex: 'sad', tempo: 'cut', look: [-0.3, 0.2] }, { f: 800, a: 'sit', ex: 'worried', look: [-0.4, 0.2] }, { f: 860, a: 'palm-out', ex: 'sad' }, { f: 900, a: 'sit', ex: 'tired', look: [-0.6, -0.2] },
            { f: 950, a: 'sit', ex: 'worried', look: [-0.8, 0.1] }, { f: 1050, a: 'sit', ex: 'teary', say: 1215, mood: 'calm', look: [-0.8, 0.1] }, { f: 1230, a: 'sit', ex: 'crying', look: [-0.8, 0.2] }] }} />
        {f >= 790 && <Person {...NURSE1} path={nPath} rotY={f < 830 ? face([-2.0, 0, 1.6], [-0.95, -1.3]) : f < 1240 ? 1.2 : -0.78} frame={f} tOffset={0.9}
          inHandR={between(f, 790, 900) ? <Tray /> : undefined}
          track={{ beats: [{ f: 790, a: 'walk', ex: 'happy' }, { f: 832, a: 'offer', ex: 'happy' }, { f: 870, a: 'idle', ex: 'worried', look: [0.8, -0.2] }, { f: 1060, a: 'idle', ex: 'sad', look: [0.8, -0.2] },
            { f: 1160, a: 'idle', ex: 'teary', look: [0.8, -0.2] }, { f: 1240, a: 'walk', ex: 'teary' }, { f: 1268, a: 'point', ex: 'teary' }] }} />}
        {f >= 1220 && <Person {...DOCTOR} path={(fr) => keys3(fr, [[1220, [-2.2, 0, 1.9]], [1262, [-1.95, 0, 1.0]]])} rotY={f < 1262 ? 0.4 : 0.7} frame={f} tOffset={2.1}
          track={{ beats: [{ f: 1220, a: 'walk', ex: 'neutral' }, { f: 1264, a: 'thinking', ex: 'thinking' }, { f: 1310, a: 'idle', ex: 'sad', look: [0.8, -0.2] }] }} />}
      </>
    );
  }
  // ───── LOLA'S ROOM, NIGHT (1340–2296): his bed is wheeled in beside hers; they hold hands and sleep ─────
  const loloBed: V3 = keys3(f, [[1340, [-0.4, 0, 2.6]], [1480, [-0.4, 0, -1.45]]]);
  const pushing = f < 1490;
  const n1: V3 = pushing ? add(loloBed, [-0.3, 0, 1.3]) : keys3(f, [[1490, [-0.7, 0, -0.15]], [1540, [-1.6, 0, 0.7]]]);
  const n2: V3 = pushing ? add(loloBed, [0.3, 0, 1.3]) : keys3(f, [[1490, [-0.1, 0, -0.15]], [1545, [-1.05, 0, 1.0]]]);
  const nurseBeats = (cryAt: number): any[] => [{ f: 1340, a: 'carry', ex: 'neutral' }, { f: 1490, a: 'walk', ex: 'happy' }, { f: 1545, a: 'idle', ex: 'happy', look: [0.8, -0.2] as [number, number] },
    { f: cryAt, a: 'sigh', ex: 'teary' }, { f: cryAt + 40, a: 'idle', ex: 'crying', look: [0.8, -0.2] as [number, number] }];
  return (
    <>
      <Ospital f={f} furnish={false} night />
      <WardBed pos={[0.75, 0, -1.45]} blanket="#E8B0C4" />
      <Person {...PILAR_GOWN} pos={[0.6, 0.15, -1.25]} rotY={-1.25} frame={f} tOffset={0.6}
        track={{ voice, beats: [{ f: 1340, a: 'sit', ex: 'asleep', tempo: 'cut' }, { f: 1500, a: 'sit', ex: 'tired', look: [-0.8, 0] }, { f: 1540, a: 'sit', ex: 'happy', look: [-0.8, 0] },
          { f: 1645, a: 'sit', ex: 'teary', say: 1765, mood: 'calm', look: [-0.8, 0] }, { f: 1775, a: 'sit', ex: 'happy', look: [-0.8, 0] }, { f: 1890, a: 'seat-offer', ex: 'happy' },
          { f: 1980, a: 'seat-offer', ex: 'asleep' }] }} />
      <WardBed pos={loloBed} blanket="#7FB0D8" />
      <Person {...ANDOY_GOWN} pos={add(loloBed, [0.1, 0.15, 0.2])} rotY={1.25} frame={f} tOffset={1.3}
        track={{ voice, beats: [{ f: 1340, a: 'sit', ex: 'worried', look: [0.8, 0] }, { f: 1500, a: 'sit', ex: 'teary', look: [0.8, 0] },
          { f: 1775, a: 'sit', ex: 'teary', say: 1885, mood: 'calm', look: [0.8, 0] }, { f: 1890, a: 'seat-offer', ex: 'happy' }, { f: 1985, a: 'seat-offer', ex: 'asleep' }] }} />
      <Person {...NURSE1} pos={n1} rotY={pushing ? PI : f < 1540 ? -2.4 : 2.4} frame={f} tOffset={0.9} track={{ beats: nurseBeats(2010) }} />
      <Person {...NURSE2} pos={n2} rotY={pushing ? PI : f < 1545 ? -2.2 : 2.5} frame={f} tOffset={0.2} track={{ beats: nurseBeats(2030) }} />
    </>
  );
};

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans']): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}) });

const shots: Shot[] = [
  S(0, [1.3, 1.3, 1.7], [-0.3, 0.9, -0.7], 62, [[1.1, 1.2, 1.2], [0.4, 0.95, -1.0], 54]),                       // hook: her bed rolls away, he reaches after her
  S(133, [0.15, 1.15, 1.9], [0.15, 0.85, -0.95], 56, [[0.15, 1.05, 1.4], [0.15, 0.85, -0.95], 50]),          // 65 years: the two of them on the sofa
  S(383, [1.5, 1.2, 1.2], [-0.1, 0.75, -0.5], 54, [[1.3, 1.15, 1.0], [0.0, 0.8, -0.6]]),                    // his morning coffee, two spoons of sugar
  S(620, [0.2, 1.2, 1.9], [0.15, 1.0, -0.3], 56, [[0.2, 1.15, 1.6], [0.15, 1.0, -0.3]]),                    // one night: they both fall sick
  S(750, [-1.5, 1.5, 1.7], [0.1, 0.85, -1.0], 60, [[-1.2, 1.4, 1.3], [0.05, 0.85, -1.1]]),                     // separate rooms: Lolo alone
  S(830, [-0.3, 1.25, 0.8], [-0.5, 0.95, -1.2], 56, [[-0.3, 1.25, 0.65], [-0.5, 0.95, -1.25]]),                 // he won't eat
  S(1050, [-0.6, 1.15, 0.0], [0.0, 1.0, -1.15], 48, [[-0.55, 1.15, -0.1], [0.0, 1.05, -1.15], 44]),          // Ate, pakiusap
  S(1240, [-0.5, 1.4, 2.5], [-1.7, 1.1, 0.8], 56, [[-0.6, 1.35, 2.3], [-1.75, 1.1, 0.8]]),                     // the nurse tells the doctor
  S(1340, [1.9, 1.5, 1.5], [-0.2, 0.8, 0.0], 60, [[1.7, 1.4, 1.2], [0.0, 0.8, -1.1]], 'dissolve'),           // that night: they wheel his bed into her room
  S(1540, [-0.6, 1.15, 0.3], [0.6, 1.0, -1.25], 48, [[-0.5, 1.15, 0.15], [0.6, 1.0, -1.25], 44]),             // she sees him
  S(1775, [1.2, 1.15, 0.2], [-0.3, 1.0, -1.25], 48, [[1.1, 1.15, 0.05], [-0.3, 1.0, -1.25], 44]),             // he answers: Hindi kita iiwan
  S(1885, [0.15, 1.1, 1.0], [0.15, 0.9, -1.25], 52, [[0.15, 1.05, 0.7], [0.15, 0.85, -1.25], 46]),            // hand in hand, asleep
  S(2010, [0.4, 1.3, -0.4], [-1.4, 1.2, 0.85], 54, [[0.35, 1.3, -0.5], [-1.4, 1.2, 0.85]]),                  // the nurses cry
  S(2110, [0.15, 1.1, 0.8], [0.15, 0.85, -1.25], 50, [[0.2, 2.4, 2.6], [0.15, 0.7, -1.3], 58]),               // pull back: the two beds, side by side
];

const film: FilmDef = {
  frames: 2296,
  voice: 'lolo-voice.wav',
  words: 'lolo-words.json',
  mouth: 'lolo-mouth.json',
  sfx: 'lolo-sfx.wav',
  shots,
  World,
};
export default film;
