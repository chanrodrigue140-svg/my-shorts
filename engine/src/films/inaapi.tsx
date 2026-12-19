/** inaapi — Ang Tinderang Inaapi (1:45, Tagalog). Bea sells outside Victor's sari-sari store; he docks her pay for everything,
 *  accuses her of stealing ₱2,000 (it was in his own drawer), so she opens EBANG STORE across the street and every suki follows.
 *  Places: Kanto noon (f 0–1650) · Jeepney night (1650–1755) · Sala night (1755–2040) · Kanto morning (2040–3155).
 *  Cast: the user's own Filipino cast (style/castPH.ts). design: Bea lavender long hair · Victor purple suit · Nena teal floral ·
 *  Mering pink dots bun · Ben barong bald · Berto straw hat · Rosa yellow + apron. */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { Kanto } from '../sets/Kanto';
import { Jeepney } from '../sets/Jeepney';
import { Sala } from '../sets/Sala';
import { Person } from '../style/Person';
import { Shadow, TCyl, TBox } from '../style/toon';
import { keys, keys3 } from '../style/kit';
import { CAST } from '../style/castPH';
import { Coins, PinkNotebook, PandesalBag, CoffeeCup, LugawBowl, Bills } from '../style/tindaProps';
import { BigCounter } from '../style/overlay';

type V3 = [number, number, number];
const SW = 0.12;                 // sidewalk top
const IN = 0.005;                // store floor
const PI = Math.PI;
const NAMES = ['Lolo Ben - 2 pandesal, kape', 'Mang Berto - bigas 1 kilo', 'Nanay Rosa - utang (kinsenas)', 'Aling Nena - toyo, suka', 'Kuya Migs - softdrinks', 'Dok Reyes - kape 3-in-1', 'Ma\u2019am Santos - itlog 6', 'Jun - kendi', 'Tatay Ramon - sardinas', 'Bunso - lollipop', '...'];

const Book: React.FC<{ open?: number; tally?: number; s?: number }> = ({ open = 0, tally = 0, s = 1.6 }) => (
  <group rotation={[PI / 2.2, 0, 0]}><PinkNotebook open={open} tally={tally} names={NAMES} scale={s} pos={[-0.13 * s, 0, 0]} /></group>
);
const Broom: React.FC = () => (
  <group rotation={[0.2, 0, 0.15]}>
    <TCyl r={0.015} h={1.1} pos={[0, -0.25, 0]} color="#C8A060" />
    <TCyl r={0.09} r2={0.03} h={0.3} pos={[0, -0.9, 0]} color="#D8C078" />
  </group>
);
const Coin: React.FC = () => <TCyl r={0.04} h={0.012} rot={[PI / 2, 0, 0]} color="#E8C25A" />;

const between = (f: number, a: number, b: number) => f >= a && f < b;

const World: React.FC<WorldProps> = ({ f, voice }) => {
  // ───────────── KANTO, NOON (scenes 1–4) ─────────────
  if (f < 1650) {
    const eggDrop = 478;
    // Bea: picks coins (0–250), at her table (250–555), runs in late (555–640), table (640–1380), sweeps (1380–1500), table (1500–)
    const beaPath = (fr: number): V3 => {
      if (fr < 250) return [-0.25, SW, -0.25];
      if (between(fr, 555, 640)) return keys3(fr, [[555, [-4.5, SW, -0.3]], [628, [1.05, SW, -1.2]]]);
      if (between(fr, 1380, 1500)) return keys3(fr, [[1380, [-0.6, SW, -0.6]], [1500, [0.2, SW, -0.5]]], (x) => x);
      return [1.05, SW, -1.2];
    };
    const beaRot = between(f, 555, 640) ? keys(f, [[555, PI / 2], [620, PI / 2], [636, 0]]) : f < 250 ? -0.5 : between(f, 1380, 1500) ? 0.9 : -0.25;
    const beaBeats = [
      { f: 0, a: 'crouch', ex: 'sad' as const, look: [0, -0.8] as [number, number] },
      { f: 40, a: 'scoop', ex: 'teary' as const },
      { f: 130, a: 'scoop', ex: 'sad' as const },
      { f: 205, a: 'sigh', ex: 'tired' as const },
      { f: 250, a: 'idle', ex: 'tired' as const, look: [-0.6, 0] as [number, number] },
      { f: 430, a: 'receive', ex: 'worried' as const },
      { f: 478, a: 'idle', ex: 'neutral' as const, look: [0.2, -0.6] as [number, number] },
      { f: 496, a: 'horrified', ex: 'horrified' as const, tempo: 'snap' as const },
      { f: 555, a: 'panic-run', ex: 'panic' as const },
      { f: 636, a: 'idle', ex: 'nervous' as const, look: [-0.7, 0.1] as [number, number] },
      { f: 660, a: 'give', ex: 'beam' as const },
      { f: 700, a: 'idle', ex: 'shocked' as const, look: [-0.7, 0.1] as [number, number], tempo: 'snap' as const },
      { f: 730, a: 'hold-up', ex: 'forced' as const },
      { f: 920, a: 'idle', ex: 'confused' as const, look: [-0.8, 0.1] as [number, number] },
      { f: 1000, a: 'shocked-jump', ex: 'shocked' as const, tempo: 'snap' as const },
      { f: 1060, a: 'palm-out', ex: 'horrified' as const },
      { f: 1150, a: 'idle', ex: 'crying' as const, look: [0, -0.5] as [number, number] },
      { f: 1380, a: 'sweep', ex: 'tired' as const },
      { f: 1500, a: 'idle', ex: 'confused' as const, look: [-0.8, 0.1] as [number, number] },
      { f: 1560, a: 'idle', ex: 'bitter' as const, look: [-0.8, 0.1] as [number, number] },
    ];
    // Victor inside the store: throws the change, counts, scolds, finds the kaha empty, accuses, opens the drawer, pockets, orders
    const vicPos: V3 = f < 250 ? [0.22, IN, -1.75] : between(f, 1290, 1500) ? keys3(f, [[1290, [0.45, IN, -2.05]], [1300, [0.5, IN, -2.15]]]) : [0.2, IN, -2.0];
    const vicRot = between(f, 1290, 1500) ? PI / 2 : between(f, 1500, 1650) ? 0.35 : 0.25;
    const vicBeats = [
      { f: 0, a: 'give', ex: 'angry' as const, say: 68, mood: 'shout' as const },
      { f: 72, a: 'scold', ex: 'angry' as const },
      { f: 130, a: 'fist-shake', ex: 'angry' as const },
      { f: 250, a: 'count', ex: 'smug' as const },
      { f: 430, a: 'smug', ex: 'smug' as const },
      { f: 532, a: 'point', ex: 'angry' as const, say: 552, mood: 'shout' as const },
      { f: 600, a: 'scold', ex: 'angry' as const, say: 640, mood: 'angry' as const },
      { f: 690, a: 'point', ex: 'angry' as const, say: 720, mood: 'shout' as const },
      { f: 740, a: 'idle', ex: 'bitter' as const, look: [0.7, 0] as [number, number] },
      { f: 905, a: 'examine', ex: 'deadpan' as const, look: [-0.3, -0.7] as [number, number] },
      { f: 932, a: 'shocked-jump', ex: 'shocked' as const, tempo: 'snap' as const },
      { f: 1005, a: 'point', ex: 'angry' as const },
      { f: 1090, a: 'scold', ex: 'angry' as const, say: 1150, mood: 'shout' as const },
      { f: 1160, a: 'fist-shake', ex: 'angry' as const },
      { f: 1290, a: 'examine', ex: 'deadpan' as const, look: [0.2, -0.7] as [number, number] },
      { f: 1325, a: 'double-take', ex: 'shocked' as const },
      { f: 1365, a: 'smug', ex: 'smug' as const },
      { f: 1505, a: 'put-down', ex: 'smug' as const },
      { f: 1575, a: 'point', ex: 'smug' as const, say: 1640, mood: 'angry' as const },
    ];
    // the suki and the gossip
    const nenaPos: V3 = f < 1130 ? [-1.5, SW, 0.55] : f < 1215 ? [-2.25, SW, -0.95] : keys3(f, [[1215, [-2.25, SW, -0.95]], [1260, [-2.9, SW, -0.1]]]);
    const nenaBeats = [
      { f: 0, a: 'idle', ex: 'shocked' as const, look: [0.6, -0.4] as [number, number] },
      { f: 60, a: 'horrified', ex: 'horrified' as const },
      { f: 160, a: 'idle', ex: 'smug' as const, look: [0.6, -0.4] as [number, number] },
      { f: 1130, a: 'peek', ex: 'shocked' as const, look: [1, 0] as [number, number] },
      { f: 1185, a: 'idle', ex: 'smug' as const, look: [1, 0] as [number, number] },
      { f: 1215, a: 'walk', ex: 'excited' as const },
      { f: 1260, a: 'beckon', ex: 'smug' as const, say: 1290, mood: 'calm' as const },
    ];
    const bertoPos: V3 = f < 1215 ? [-2.1, SW, 0.15] : [-3.7, SW, 0.45];
    const rosaPos: V3 = [-2.1, SW, 0.6];
    const benPos: V3 = keys3(f, [[640, [3.6, SW, -0.1]], [668, [1.15, SW, -0.25]]]);
    const showSuki = f < 250 || between(f, 1215, 1290);
    return (
      <>
        <Kanto f={f} time="noon" eggDrop={eggDrop} kahaOpen={keys(f, [[910, 0], [930, 1]])} drawer={keys(f, [[1300, 0], [1322, 1], [1500, 1], [1515, 0.2]])}
          drawerMoney={f < 1505} calendar={Math.round(keys(f, [[1395, 0], [1485, 6]], (x) => x))} clock={[8, 5]} />
        {between(f, 815, 915) && <PinkNotebook pos={[0.72, 0.89, -0.78]} open={keys(f, [[820, 0.2], [845, 1]])} names={NAMES} tally={47} scale={1.4} />}
        <Coins f={f} at={8} from={[0.4, 1.05, -1.3]} floorY={SW} n={7} spread={1.0} gone={(i) => 70 + i * 22} />
        <Shadow pos={[beaPath(f)[0], SW + 0.01, beaPath(f)[2]]} r={0.26} opacity={0.45} />
        <Person {...CAST.bea} path={beaPath} rotY={beaRot} frame={f} tOffset={0.4}
          inHandL={undefined}
          inHandR={between(f, 720, 820) ? <Book s={1.4} /> : between(f, 1380, 1500) ? <Broom /> : between(f, 655, 700) ? <PandesalBag /> : undefined}
          track={{ voice, beats: beaBeats }} />
        <Person {...CAST.victor} pos={vicPos} rotY={vicRot} frame={f} tOffset={1.1}
          inHandR={between(f, 1340, 1520) ? <Bills pos={[0, 0, 0]} n={2} rot={[PI / 2, 0, 0]} envelope /> : undefined}
          track={{ voice, beats: vicBeats, pace: 1.1 }} />
        {(showSuki || between(f, 1130, 1215)) && <Person {...CAST.nena} pos={nenaPos} rotY={f < 1130 ? 0.5 : f < 1215 ? PI / 2 : 0.9} frame={f} tOffset={2.1} track={{ voice, beats: nenaBeats }} />}
        {showSuki && <Person {...CAST.berto} pos={bertoPos} rotY={f < 1215 ? 0.2 : -0.7} frame={f} tOffset={0.9}
          track={{ beats: [{ f: 0, a: 'idle', ex: 'worried', look: [0.4, -0.5] }, { f: 80, a: 'sigh', ex: 'sad' }, { f: 1230, a: 'idle', ex: 'shocked', look: [0.8, 0] }, { f: 1262, a: 'horrified', ex: 'horrified' }] }} />}
        {between(f, 1215, 1290) && <Person {...CAST.rosa} pos={rosaPos} rotY={-1.0} frame={f} tOffset={1.7}
          track={{ beats: [{ f: 1215, a: 'idle', ex: 'worried', look: [0.8, 0] }, { f: 1250, a: 'shocked-jump', ex: 'shocked' }] }} />}
        {between(f, 640, 760) && <Person {...CAST.ben} path={(fr) => keys3(fr, [[640, [3.6, SW, -0.1]], [668, [1.15, SW, -0.25]]])} rotY={f < 668 ? -PI / 2 : PI} frame={f} tOffset={0.3}
          inHandR={f >= 690 ? <PandesalBag /> : undefined}
          track={{ beats: [{ f: 640, a: 'walk', ex: 'neutral' }, { f: 670, a: 'receive', ex: 'happy' }, { f: 700, a: 'idle', ex: 'happy', look: [-0.6, 0] }] }} />}
      </>
    );
  }
  // ───────────── JEEPNEY, NIGHT ─────────────
  if (f < 1755) {
    return (
      <>
        <Jeepney f={f} />
        <Person {...CAST.bea} pos={[0.45, 0.45, 0.2]} rotY={-PI / 2} frame={f} tOffset={0.4} inHandL={<Book />}
          track={{ beats: [{ f: 1650, a: 'sit', ex: 'crying', tempo: 'cut' }, { f: 1700, a: 'sit', ex: 'crying', look: [0, -0.6] }] }} />
        <Person design={{ troupe: 'standard', hair: 'short', garment: 'polo' } as any} skin="#C08A62" color="#6A7A8A" pants="#3A3A42" height={1.55}
          pos={[-0.45, 0.45, -0.6]} rotY={PI / 2} frame={f} tOffset={1.4} track={{ beats: [{ f: 1650, a: 'sit', ex: 'asleep', tempo: 'cut' }] }} />
        <Person design={{ troupe: 'big', hair: 'curly', garment: 'blouse' } as any} skin="#B07850" color="#8A6A5A" pants="#3A3A42" height={1.45}
          pos={[-0.45, 0.45, 0.9]} rotY={PI / 2} frame={f} tOffset={2.4} track={{ beats: [{ f: 1650, a: 'scroll', tempo: 'cut' }, { f: 1712, a: 'sit', ex: 'worried', look: [1, 0] }] }} />
      </>
    );
  }
  // ───────────── SALA, NIGHT (Lola Mering) ─────────────
  if (f < 2040) {
    return (
      <>
        <Sala f={f} time="night" />
        <Shadow pos={[-0.55, 0.03, 0.45]} r={0.3} opacity={0.5} />
        <Shadow pos={[0.6, 0.03, 0.35]} r={0.3} opacity={0.5} />
        <Person {...CAST.mering} pos={[-0.5, 0, 0.45]} rotY={0.55} frame={f} tOffset={1.2}
          inHandR={f < 1800 ? <LugawBowl f={f} /> : undefined}
          track={{ voice, beats: [{ f: 1755, a: 'give', ex: 'worried', tempo: 'cut' }, { f: 1820, a: 'pat', ex: 'teary' }, { f: 1865, a: 'idle', ex: 'teary', say: 2037, mood: 'calm', look: [0.8, 0.1] }] }} />
        <Person {...CAST.bea} pos={[0.6, 0, 0.35]} rotY={-0.55} frame={f} tOffset={0.4}
          inHandR={f >= 1800 ? <LugawBowl f={f} /> : undefined} inHandL={<Book s={1.3} />}
          track={{ beats: [{ f: 1755, a: 'idle', ex: 'crying', tempo: 'cut', look: [-0.8, -0.2] }, { f: 1790, a: 'receive', ex: 'teary' }, { f: 1900, a: 'idle', ex: 'teary', look: [-0.8, 0] }, { f: 1995, a: 'thinking', ex: 'thinking' }] }} />
      </>
    );
  }
  // ───────────── KANTO, MORNING (scenes 6–7) ─────────────
  const E = { jars: 2238, tray: 2296, sign: 2386 };
  // Bea inside her window (world z 8.45, facing -z = rotY π)
  const beaBeats = [
    { f: 2040, a: 'idle', ex: 'neutral' as const, tempo: 'cut' as const },
    { f: 2106, a: 'reach-flail', ex: 'excited' as const },
    { f: 2140, a: 'idle', ex: 'proud' as const, look: [0, 0] as [number, number] },
    { f: 2232, a: 'put-down', ex: 'happy' as const },
    { f: 2290, a: 'put-down', ex: 'happy' as const },
    { f: 2370, a: 'nail-up', ex: 'excited' as const },
    { f: 2420, a: 'proud', ex: 'beam' as const },
    { f: 2470, a: 'wave', ex: 'beam' as const },
    { f: 2520, a: 'give', ex: 'happy' as const },
    { f: 2580, a: 'idle', ex: 'happy' as const, look: [0, -0.6] as [number, number] },
    { f: 2730, a: 'idle', ex: 'shocked' as const, look: [0.2, 0] as [number, number] },
    { f: 2790, a: 'idle', ex: 'deadpan' as const, look: [0.2, 0] as [number, number] },
    { f: 2895, a: 'count', ex: 'deadpan' as const },
    { f: 2960, a: 'idle', ex: 'deadpan' as const, say: 2998, mood: 'calm' as const, look: [0.2, 0] as [number, number] },
    { f: 3005, a: 'give', ex: 'beam' as const },
    { f: 3060, a: 'idle', ex: 'happy' as const, say: 3140, mood: 'laugh' as const, look: [0.2, 0] as [number, number] },
  ];
  const vicOut = f >= 2700;
  const vicPath = (fr: number): V3 => fr < 2700 ? [0.2, IN, -2.0] : keys3(fr, [[2700, [-2.0, SW, 5.9]], [2745, [0.35, SW, 7.2]]]);
  const sukiQueue = (who: 'ben' | 'berto' | 'rosa', fr: number): V3 => {
    const T = { ben: [2440, 2470, [0.2, SW, 7.15]], berto: [2490, 2530, [-0.55, SW, 6.75]], rosa: [2545, 2580, [0.9, SW, 6.55]] }[who] as [number, number, V3];
    if (fr >= 2700) return T[2];
    return keys3(fr, [[T[0], [-5.0, SW, 6.6]], [T[1], T[2]]]);
  };
  const sukiOn = between(f, 2440, 2730) || f >= 3060;
  return (
    <>
      <Kanto f={f} time="morning" calendar={6} clock={[6, 2]} shutter={keys(f, [[2106, 0], [2130, 1]])} ebang={E} beaClock={[6, 0]} />
      <Person {...CAST.bea} pos={[0.05, 0.005, 8.45]} rotY={PI} frame={f} tOffset={0.4}
        inHandR={between(f, 2232, 2240) ? <TBox size={[0.15, 0.2, 0.15]} color="#E8F4FF" /> : between(f, 2900, 3000) ? <Coin /> : between(f, 3000, 3030) ? <CoffeeCup f={f} /> : undefined}
        track={{ voice, beats: beaBeats }} />
      <Person {...CAST.victor} path={vicPath} rotY={vicOut ? (f < 2745 ? PI / 2 + 0.3 : PI) : 0.1} frame={f} tOffset={1.1}
        inHandL={vicOut && f < 2900 ? <Coin /> : undefined} inHandR={f >= 3030 ? <CoffeeCup f={f} /> : undefined}
        track={{ voice, beats: [
          { f: 2040, a: 'scan', ex: 'confused', tempo: 'cut' }, { f: 2110, a: 'double-take', ex: 'shocked' }, { f: 2200, a: 'idle', ex: 'bitter', look: [0, 0] },
          { f: 2600, a: 'idle', ex: 'sad', look: [0, -0.4] },
          { f: 2700, a: 'walk', ex: 'embarrassed' }, { f: 2748, a: 'knock', ex: 'embarrassed' }, { f: 2800, a: 'idle', ex: 'embarrassed', look: [0, -0.6] },
          { f: 2868, a: 'idle', ex: 'embarrassed', say: 2900, mood: 'calm', look: [0, -0.6] }, { f: 2905, a: 'idle', ex: 'nervous', look: [0, 0.1] },
          { f: 3010, a: 'receive', ex: 'shocked' }, { f: 3075, a: 'idle', ex: 'teary', look: [0, 0.1] },
        ] }} />
      {sukiOn && (['ben', 'berto', 'rosa'] as const).map((w, i) => {
        const p = (fr: number) => sukiQueue(w, fr), arr = [2470, 2530, 2580][i];
        return <Person key={w} {...CAST[w]} path={p} rotY={f < arr ? PI / 2 : PI} frame={f} tOffset={0.7 + i}
          inHandR={w === 'ben' && f > 2530 ? <PandesalBag /> : undefined}
          track={{ beats: [{ f: 2440, a: 'walk', ex: 'happy' }, { f: arr, a: i === 0 ? 'pay' : 'wave', ex: 'beam' }, { f: arr + 60, a: 'idle', ex: 'happy', look: [0, 0.1] }, { f: 3060, a: i === 1 ? 'laugh' : 'idle', ex: 'happy', tempo: 'cut' }] }} />;
      })}
      {between(f, 2580, 2730) && <group position={[-0.03, 0.93, 7.62]} rotation={[0, PI, 0]}><PinkNotebook open={1} names={NAMES} tally={Math.round(keys(f, [[2585, 3], [2640, 20], [2690, 47]], (x) => x))} scale={1.1} /></group>}
    </>
  );
};

// ── the camera: one shot per visual phrase (rules/STORY.md §0, master_cinematography.md) ──
const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans?: Shot['trans'], fly?: boolean): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), ...(trans ? { trans } : {}), ...(fly ? { fly } : {}) });

const shots: Shot[] = [
  // 1 · KALTAS (hook): low on the sidewalk, coins bouncing at the lens, Victor shouting behind the grille, Bea kneeling
  S(0, [0.27, 1.25, 0.05], [0.22, 1.4, -1.8], 56, [[0.27, 1.25, -0.15], [0.22, 1.42, -1.8]]),
  S(72, [-2.4, 2.4, 2.8], [0.3, 0.7, -0.8], 64, [[-2.0, 2.2, 2.4], [0.4, 0.7, -0.8]]),                // high 3/4 wide: Bea picks coins in front of the suki
  S(165, [1.6, 0.95, 1.6], [-0.3, 0.75, -0.4], 58, [[1.45, 0.95, 1.4], [-0.3, 0.8, -0.4]], 'cut'),          // medium low: Bea's teary face, coins, suki behind
  S(250, [1.6, 1.5, 2.7], [0.5, 1.2, -1.2], 62, [[1.3, 1.45, 2.3], [0.5, 1.25, -1.3]]),                 // establishing wide: the store, Bea at her table, Victor counting
  S(400, [-0.5, 1.35, -0.3], [0.25, 1.25, -2.0], 54, [[-0.4, 1.35, -0.45], [0.25, 1.25, -2.0]]),          // through the grille: Victor's smug count, Bea's palm out
  // 2 · LAHAT MAY KALTAS
  S(475, [2.0, 1.05, -0.15], [1.25, 0.72, -0.75], 52, [[1.9, 1.0, -0.2], [1.25, 0.68, -0.72]], 'cut'),    // hook insert: the egg rolls off and splats
  S(535, [-0.6, 0.6, 0.6], [0.2, 1.45, -2.0], 58, [[-0.45, 0.6, 0.45], [0.2, 1.45, -2.0]], 'cut'),    // low on Victor: KALTAS
  S(555, [-1.6, 1.4, 2.6], [-1.0, 1.0, -0.8], 64, [[0.2, 1.4, 2.4], [0.9, 1.0, -0.9]]),             // truck with Bea running in late, the clock at 8:05
  S(645, [-0.5, 1.3, 0.7], [1.1, 1.2, -0.8], 58, [[-0.35, 1.3, 0.55], [1.1, 1.25, -0.85]]),             // Bea smiles at Lolo Ben, Victor glares behind
  S(720, [2.1, 1.3, 0.4], [1.05, 1.3, -1.2], 50, [[1.9, 1.3, 0.25], [1.05, 1.35, -1.2]], 'cut'),      // Bea hugs the pink notebook
  S(820, [0.72, 1.5, -0.42], [0.72, 0.89, -0.78], 46, [[0.72, 1.44, -0.48], [0.72, 0.89, -0.78]]),       // insert: the notebook, 47 suki
  // 3 · BINTANG
  S(915, [-0.95, 1.45, -0.35], [-0.5, 0.95, -1.15], 50, [[-0.9, 1.4, -0.45], [-0.5, 0.95, -1.15]], 'cut'), // hook: inside, the kaha flips open: empty
  S(1000, [-0.5, 0.6, -0.05], [0.2, 1.55, -1.9], 60, [[-0.45, 0.6, -0.2], [0.2, 1.55, -1.9]], 'cut'),  // low on Victor pointing, Bea's shoulder FG
  S(1130, [-0.7, 1.3, 1.6], [-2.2, 1.1, -0.9], 58, [[-0.85, 1.3, 1.4], [-2.2, 1.1, -0.9]]),              // Aling Nena peeks round the pillar
  S(1215, [-0.9, 1.9, 3.0], [-2.9, 1.0, 0.2], 62, [[-1.1, 1.8, 2.7], [-2.9, 1.0, 0.2]]),                // the kanto: Nena whispers, Rosa and Berto gasp
  // 4 · NASA DRAWER
  S(1290, [1.55, 1.25, -1.75], [1.0, 0.65, -2.35], 52, [[1.45, 1.15, -1.8], [1.0, 0.65, -2.3]], 'cut'),  // hook insert: the drawer slides out, the envelope
  S(1380, [-0.6, 1.2, 2.2], [0.6, 1.3, -1.3], 60, [[-0.3, 1.2, 2.0], [0.7, 1.3, -1.3]]),               // Bea sweeps under the calendar: 6 days crossed
  S(1500, [2.4, 1.4, 1.0], [0.4, 1.4, -1.8], 56, [[2.2, 1.35, 0.8], [0.4, 1.4, -1.8]]),               // Victor pockets the money, Bea watches
  S(1570, [0.6, 1.45, 0.2], [0.15, 1.5, -2.0], 56, [[0.55, 1.45, 0.05], [0.15, 1.5, -2.0]], 'cut'),       // over Bea's shoulder: linisin mo yung estante
  // 5 · JEEP + LOLA
  S(1650, [0.0, 1.35, 2.3], [0.2, 1.15, -0.6], 64, [[0.0, 1.3, 1.9], [0.25, 1.15, -0.6]], 'cut'),       // hook: Bea crying on the jeep bench, lights sweeping
  S(1755, [1.6, 2.0, 3.6], [0.0, 1.0, 0.0], 64, [[1.2, 1.8, 3.2], [0.0, 1.0, 0.0]], 'cut'),            // the sala at night: Lola gives the lugaw
  S(1860, [1.4, 1.25, 1.6], [-0.5, 1.2, 0.4], 56, [[1.2, 1.25, 1.45], [-0.5, 1.2, 0.4]]),             // over Bea's shoulder onto Lola: Ebang...
  S(1950, [-1.1, 1.15, 1.7], [0.55, 1.2, 0.3], 48, [[-0.95, 1.15, 1.5], [0.55, 1.22, 0.3]]),           // Bea's teary face: kailan mo aalagaan ang sayo
  // 6 · EBANG STORE (morning)
  S(2040, [-0.9, 1.0, 1.6], [0.1, 1.5, -1.9], 60, [[-0.7, 1.0, 1.3], [0.1, 1.5, -1.9]], 'cut'),          // hook: Victor looks round, Bea's table empty
  S(2100, [0.27, 1.45, -1.55], [0.05, 1.35, 7.9], 40, [[0.27, 1.45, -1.45], [0.05, 1.35, 7.9], 34]),            // through Victor's grille: the shutter across the street opens
  S(2235, [0.9, 1.25, 5.7], [0.0, 1.2, 7.9], 58, [[0.7, 1.25, 5.9], [0.0, 1.2, 7.9]]),                  // Bea sets out jars and eggs
  S(2370, [-0.6, 1.0, 6.3], [0.0, 2.1, 7.9], 54, [[-0.5, 1.0, 6.5], [0.0, 2.2, 7.9]], 'cut'),            // low: EBANG STORE goes up
  S(2440, [-3.0, 2.0, 3.6], [-0.4, 1.1, 7.2], 64, [[-2.2, 2.0, 3.4], [0.0, 1.1, 7.3]]),                 // wide: Lolo Ben, Mang Berto, Nanay Rosa arrive
  S(2580, [-0.03, 1.5, 7.2], [-0.03, 0.93, 7.62], 46, [[-0.03, 1.45, 7.25], [-0.03, 0.93, 7.62]], 'cut'),  // insert: the tally grows to 47
  // 7 · ANG HULING KAPE
  S(2730, [-1.3, 1.25, 6.2], [0.35, 1.25, 7.6], 56, [[-1.1, 1.25, 6.4], [0.35, 1.3, 7.6]], 'cut'),       // hook: Victor knocks on Bea's window
  S(2830, [2.4, 1.4, 6.2], [0.1, 1.35, 7.9], 54, [[2.25, 1.4, 6.3], [0.1, 1.35, 7.9]]),               // profile two-shot: isang kape nga
  S(2900, [-0.8, 1.55, 6.5], [0.0, 1.3, 8.4], 54, [[-0.7, 1.5, 6.6], [0.0, 1.3, 8.4]], 'cut'),          // over Victor's shoulder: Bea counts, kulang yan ng singko
  S(2995, [-1.4, 1.3, 6.2], [0.2, 1.3, 7.8], 60, [[-1.25, 1.3, 6.35], [0.2, 1.3, 7.8]]),                  // Bea smiles and gives the coffee
  S(3070, [1.6, 1.4, 6.0], [0.1, 1.2, 7.7], 58, [[0.5, 3.8, 3.0], [0.0, 1.0, 7.4], 62], undefined, true), // crane up and out: both stores, the queue at Bea's, Victor's empty
];

const Overlay: React.FC<WorldProps> = ({ f }) => (
  <BigCounter f={f} at={330} until={475} label="SAHOD NI BEA" keys={[[330, 0], [345, 350]]} y={0.08} />
);
const Overlay2: React.FC<WorldProps> = ({ f }) => (
  <>
    <Overlay f={f} />
    <BigCounter f={f} at={540} until={722} label="SAHOD NGAYONG ARAW" keys={[[540, 350], [541, 340], [624, 340], [625, 290], [699, 290], [700, 240]]} y={0.08} />
  </>
);

const film: FilmDef = {
  frames: 3155,
  voice: 'inaapi-voice.wav',
  words: 'inaapi-words.json',
  mouth: 'inaapi-mouth.json',
  shots,
  World,
  overlay: Overlay2,
  sfx: 'inaapi-sfx.wav',
};
export default film;
