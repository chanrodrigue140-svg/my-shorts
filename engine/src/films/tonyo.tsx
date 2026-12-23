/** tonyo — Utang o Ipon (3:27, Tagalog money story). Tonyo and Edwin, tricycle drivers, both need 8,000 for a broken engine. Edwin taps a loan app,
 *  Tonyo saves 300 a day in an old biscuit tin. Compound interest drowns one (8,000 → 42,800 in a year, 15 % a month) and lifts the other.
 *  Places: Terminal (street, shed, talyer, flood, stairs, board), BahayTsuper (Edwin green, Tonyo blue), phone inserts inside Edwin's home.
 *  Cast: Tonyo (berto), Edwin (migs), owner (victor), kumpare/mekaniko (ben), suki (nena, rosa), pamangkin (jun), Edwin's wife (bea), baby (bunso), nanay (mering), expert (santos). */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { AbsoluteFill } from 'remotion';
import { Terminal, TALYER, STAIRS, PUMP, BOARD } from '../sets/Terminal';
import { BahayTsuper, BiscuitTin, TABLE_Y } from '../sets/BahayTsuper';
import { Tricycle, DRIVER, PASSENGER } from '../style/vehicles';
import { Person } from '../style/Person';
import { TBox, TCyl, Shadow, useCanvasTex } from '../style/toon';
import { Sign, Glow, keys, keys3, clamp01 } from '../style/kit';
import { Bills, Coins } from '../style/tindaProps';
import { pop, Flash } from '../style/overlay';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;
const lin = (t: number) => t;

export const TONYO = CAST.berto, EDWIN = CAST.migs;
const OWNER = CAST.victor, BEN = CAST.ben, NEPHEW = CAST.jun;
export const T_TRIKE = { color: '#2E6FD0', accent: '#F2C230', name: 'TONYO', plate: '014' };
export const E_TRIKE = { color: '#D8382E', accent: '#F4EEDC', name: 'EDWIN', plate: '027' };
const O_TRIKE = { color: '#2F9A5A', accent: '#F4EEDC', name: 'BOSS VIC', plate: '001' };
export const Y_TRIKE = { color: '#F0A020', accent: '#2E6FD0', name: 'TONYO 2', plate: '088' };
const E_HOME = { wall: ['#9CC8A4', '#8CB894'] as [string, string], curtain: '#E8904A' };
const T_HOME = { wall: ['#A4C0DC', '#94B0CC'] as [string, string], curtain: '#4F9A6A' };

/** one actor: a feet shadow + the person; `say` lives in the beats */
const A: React.FC<{ c: any; p: V3; r?: number; f: number; v?: number[]; t?: number; b: any[]; hand?: React.ReactNode; handL?: React.ReactNode; path?: (f: number) => V3; noShadow?: boolean }> =
  ({ c, p, r = 0, f, v, t = 0.4, b, hand, handL, path, noShadow }) => {
    const q = path ? path(f) : p;
    return <>{!noShadow && <Shadow pos={[q[0], q[1] + 0.02, q[2]]} r={0.3} opacity={0.32} />}
      <Person {...c} pos={p} path={path} rotY={r} frame={f} tOffset={t} inHandR={hand} inHandL={handL} track={{ voice: v, beats: b as any }} /></>;
  };
const PhoneProp: React.FC<{ on?: boolean }> = ({ on }) => (
  <group position={[0, 0.06, 0.05]} rotation={[-0.35, 0, 0]}><TBox size={[0.1, 0.19, 0.016]} color="#1E1E26" round={0.01} /><mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.085, 0.165]} /><meshBasicMaterial color={on ? '#BFE4FF' : '#5A7A9A'} /></mesh></group>
);
const Key: React.FC = () => (
  <group position={[0, 0.05, 0.07]}><TCyl r={0.045} h={0.015} rot={[Math.PI / 2, 0, 0]} color="#F2C230" /><TBox size={[0.025, 0.13, 0.012]} pos={[0, -0.09, 0]} color="#E8C25A" /><TBox size={[0.05, 0.02, 0.012]} pos={[0.02, -0.14, 0]} color="#E8C25A" /><TBox size={[0.07, 0.1, 0.01]} pos={[0.09, -0.03, 0]} color="#D8302A" /></group>
);
const TinH: React.FC<{ lid?: boolean; fill?: number; fresh?: boolean }> = (p) => <BiscuitTin pos={[0, -0.05, 0.1]} s={1.15} {...p} />;
const Cash: React.FC = () => <group position={[0, 0.05, 0.05]} rotation={[1.2, 0, 0]}><Bills pos={[0, 0, 0]} n={2} /></group>;

// ── the phone screen
type Scr = 'ad' | 'press' | 'wallet' | 'sms1' | 'sms2' | 'final' | 'ask';
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const drawScr = (c: CanvasRenderingContext2D, k: Scr, u: number) => {
  const W = 540, H = 1000, T = (t: string, y: number, px: number, col: string, x = W / 2, al: CanvasTextAlign = 'center') => { c.fillStyle = col; c.textAlign = al; c.font = `900 ${px}px Nunito, sans-serif`; c.fillText(t, x, y); };
  const bg = (a: string, b: string) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  if (k === 'ad' || k === 'press' || k === 'ask') {
    bg('#FF8A2C', '#E8304A'); T('PERA AGAD', 130, 62, '#FFF'); T('CASH LOAN', 190, 44, '#FFE27A');
    rr(c, 50, 215, 440, 165, 36, '#FFFFFF'); T('P8,000', 338, 112, '#E8304A');
    if (k === 'ask') { rr(c, 40, 398, 460, 186, 30, '#2A1A2A'); T('MAGKANO ANG', 450, 42, '#FFF'); T('KABUUAN KUNG', 500, 42, '#FFF'); T('MA-LATE AKO?', 562, 54, '#FFE27A'); }
    else [['APPROVED IN 5 MINUTES!', 0], ['WALANG COLLATERAL!', 0.45], ['WALANG PILA!', 0.75]].forEach(([t, at], i) => { if (u >= (at as number)) { rr(c, 40, 396 + i * 64, 460, 56, 28, 'rgba(255,255,255,0.22)'); T(t as string, 436 + i * 64, 34, '#FFF'); } });
    const p = k === 'press' && u > 0.3 && u < 0.6 ? 14 : 0;
    rr(c, 60 + p, 606 + p / 2, 420 - p * 2, 120 - p, 60, p ? '#C89A10' : '#FFD21A'); T('APPLY', 692, 74, '#2A1A1A'); T('Mabilis. Madali. Pera agad.', 900, 32, '#FFE9D0');
  } else if (k === 'wallet') {
    bg('#1E6AE0', '#123A8A'); T('E-WALLET', 120, 50, '#CFE4FF'); T('Balanse', 230, 40, '#CFE4FF'); T(`P${Math.round(12 + 8000 * clamp01((u - 0.15) / 0.3)).toLocaleString('en-US')}`, 350, 118, '#FFF');
    if (u > 0.15) { rr(c, 40, 440, 460, 210, 34, '#FFFFFF'); T('PUMASOK NA!', 520, 50, '#1E9A4A'); T('+ P8,000.00', 605, 66, '#1E9A4A'); }
    [0, 1, 2].forEach((i) => { rr(c, 60 + i * 150, 740, 120, 120, 30, 'rgba(255,255,255,0.2)'); T(['PADALA', 'LOAD', 'BILLS'][i], 905, 26, '#FFF', 120 + i * 150); });
  } else {
    bg('#EDF1F6', '#DCE3EC'); c.fillStyle = '#E8304A'; c.fillRect(0, 0, W, 130); T('PERA AGAD', 85, 50, '#FFF');
    const L: string[][] = k === 'sms1' ? [['DUE DATE NA PO!'], ['P9,200'], ['ang babayaran ninyo']] : k === 'sms2' ? [['Pwede po nating', 'i-EXTEND'], ['INTEREST NA LANG'], ['muna ang bayaran']] : [['HULING PAALALA'], ['P42,800'], ['TOTAL BALANCE']];
    rr(c, 30, 200, 480, 420, 36, k === 'final' ? '#C8201A' : '#FFFFFF');
    const ink = k === 'final' ? '#FFF' : '#1E1E2A';
    if (k === 'sms2') { T(L[0][0], 280, 44, ink); T(L[0][1], 360, 72, '#1E7A4A'); T(L[1][0], 465, 46, '#E8304A'); T(L[2][0], 545, 42, ink); }
    else { T(L[0][0], 290, 48, ink); T(L[1][0], 450, 124, k === 'final' ? '#FFE27A' : '#E8304A'); T(L[2][0], 560, 42, ink); }
    rr(c, 30, 645, 330, 80, 40, '#C8D2DE'); T('Bayaran na po...', 697, 34, '#4A5464', 195); rr(c, 30, 890, 290, 76, 38, '#C8D2DE'); T('Sagot po kayo', 940, 32, '#4A5464', 175);
  }
  c.fillStyle = 'rgba(0,0,0,0.75)'; c.beginPath(); c.roundRect(200, 14, 140, 28, 14); c.fill();
};
const PhoneBig: React.FC<{ k: Scr; f: number; a: number; b: number }> = ({ k, f, a, b }) => {
  const u = clamp01((f - a) / (b - a)), tex = useCanvasTex(540, 1000, (c) => drawScr(c, k, u), [k, Math.round(u * 60)]);
  const buzz = k === 'sms1' || k === 'final' || k === 'sms2' ? Math.sin((f - a) * 2.7) * 0.012 * Math.max(0, 1 - (f - a) / 22) : 0;
  const thumb = k === 'press' ? keys(f, [[a, 0.12], [a + (b - a) * 0.32, 0], [a + (b - a) * 0.55, 0], [b, 0.1]]) : k === 'ask' ? 0.09 + Math.sin(f * 0.12) * 0.012 : 0;
  return (
    <group position={[buzz, 1.3, 1.25]} rotation={[-0.03, Math.sin(f * 0.03) * 0.04, buzz * 2 + 0.02]}>
      <TBox size={[0.4, 0.72, 0.04]} pos={[0, 0, -0.022]} color="#1A1A22" round={0.03} />
      <mesh><planeGeometry args={[0.365, 0.676]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {/* the hand holding it: ink-ball fingers like the cast, the thumb over the button */}
      {[-0.16, -0.06, 0.04].map((y) => <group key={y}><TCyl r={0.028} h={0.09} pos={[-0.205, y, 0.0]} rot={[0, 0, Math.PI / 2]} color="#B8804E" /></group>)}
      <TBox size={[0.2, 0.5, 0.05]} pos={[-0.02, -0.56, -0.05]} color="#B8804E" round={0.05} />
      {(k === 'press' || k === 'ask') && <group position={[0.1 + thumb, -0.13 - thumb, 0.04 + thumb * 0.4]} rotation={[0, 0, 0.7]}><TCyl r={0.036} h={0.24} pos={[0, -0.1, 0]} color="#B8804E" /><TBox size={[0.04, 0.045, 0.02]} pos={[0, 0.0, 0.03]} color="#F0C8A8" outline={0} /></group>}
      <pointLight position={[0, 0, 0.5]} color="#FFF" intensity={0.5} distance={1.6} />
    </group>
  );
};
const PH: [number, number, Scr, boolean][] = [[758, 868, 'ad', true], [940, 1006, 'press', true], [1058, 1112, 'wallet', true], [2058, 2195, 'sms1', false], [2350, 2482, 'sms2', true], [4096, 4238, 'final', true], [5375, 5478, 'ask', true]];

/** patong sa patong: loan blocks landing on each other, each one bigger */
const PATONG: [number, string, string][] = [[4322, 'UTANG 8,000', '#F4EEDC'], [4364, '+ 1,200', '#F2D070'], [4405, '+ 1,380', '#F0B04A'], [4448, '+ 1,587', '#F08A3A'], [4500, '+ 1,825', '#E8643A'], [4544, '+ 2,099', '#E0483A'], [4562, '+ 2,414', '#D0342E'], [4590, '+ 2,776', '#B82626'], [4604, '+ 3,192', '#981C1C']];
const Tower: React.FC<{ f: number }> = ({ f }) => {
  let y = 0;
  return <group position={[-0.72, 0, 0.55]}>{PATONG.map(([at, t, c], i) => {
    const h = 0.17 + i * 0.022, base = y; y += h; if (f < at) return null;
    const u = clamp01((f - at) / 9), drop = (1 - u * u) * 1.4, sway = Math.sin(f * 0.07) * 0.004 * i * i * (f > 4544 ? 1.2 : 0.4);
    return <group key={i} position={[sway, base + h / 2 + drop, 0]} rotation={[0, (i % 2 ? 1 : -1) * 0.05, 0]}><TBox size={[0.7 + i * 0.03, h, 0.45]} color={c} /><Sign text={t} pos={[0, 0, 0.21]} w={0.6} h={h * 0.8} bg={c} fg={i > 4 ? '#FFF' : '#2A1A1A'} border={c} size={0.72} /></group>;
  })}</group>;
};
/** savings doubling on the table: every pile brings another */
const Piles: React.FC<{ f: number }> = ({ f }) => (
  <>{Array.from({ length: 14 }, (_, i) => {
    const at = 4874 + (i < 2 ? 0 : i < 4 ? 80 : i < 8 ? 150 : 200), k = clamp01((f - at) / 10); if (k <= 0) return null;
    const col = i % 7, row = Math.floor(i / 7), n = Math.round(4 + (i % 3) * 2 + 7 * clamp01((f - at) / 180));
    return <group key={i} position={[-0.6 + col * 0.2, TABLE_Y + 0.01 + (1 - k) * 0.25, -0.16 - row * 0.2]}>{Array.from({ length: n }, (_, j) => <TCyl key={j} r={0.062} h={0.018} pos={[Math.sin(j * 2.1 + i) * 0.005, 0.01 + j * 0.02, 0]} color={(i + j) % 5 ? '#E8C25A' : '#D8A838'} />)}</group>;
  })}</>
);

// ── driving toward -x: the camera and the light ride along
const RIDES: [number, number, number, number][] = [[1610, 1712, 26, -4], [1712, 1801, 12, -4], [2912, 3005, 22, -4], [3848, 3941, 24, -4], [5715, 5833, 22, -8]];
const rideX = (f: number) => { const r = RIDES.find(([a, b]) => between(f, a, b)); return r ? r[2] + ((r[3] - r[2]) * (f - r[0])) / (r[1] - r[0]) : 0; };

type Place = 'T' | 'E' | 'H';
const PL: [number, Place][] = [[0, 'T'], [101, 'H'], [181, 'T'], [725, 'E'], [1146, 'T'], [1309, 'H'], [1470, 'T'], [2058, 'E'], [2195, 'T'], [2272, 'E'], [2561, 'H'], [2847, 'T'], [3050, 'H'], [3118, 'E'], [3325, 'H'], [3445, 'E'], [3689, 'T'], [4013, 'E'], [4238, 'T'], [4322, 'E'], [4632, 'T'], [4874, 'H'], [5113, 'T'], [5375, 'E'], [5478, 'T']];
const place = (f: number) => { let p: Place = 'T'; for (const [s, v] of PL) if (f >= s) p = v; return p; };

const Street: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b);
  const dusk = is(1470, 1610) || is(1969, 2058) || is(4238, 4322) || is(4632, 4874) || is(5603, 5715) || f >= 5833;
  const ride = RIDES.find(([a, b]) => is(a, b)), rx = rideX(f), sp = ride ? (ride[2] - rx) : 0;
  const focus: V3 = ride ? [rx, 0.8, 4.4] : is(2195, 2272) ? [PUMP[0], 0.8, 2.6] : is(2847, 2912) ? [TALYER[0], 0.8, 2.6] : is(4632, 4729) ? [STAIRS[0] + 2, 0.8, 3.4] : is(5264, 5375) || is(5478, 5603) ? [BOARD[0], 1, 2.6] : [0, 0.8, 3];
  const flood = is(4729, 4874) ? keys(f, [[4729, 0.06], [4800, 0.32], [4830, 0.55], [4866, 1.02], [4874, 1.05]], lin) : 0;
  const env = { f, time: (dusk ? 'dusk' : 'day') as 'dusk' | 'day', focus, flood, storm: flood > 0, stairs: is(4632, 4729),
    board: is(5264, 5375) ? { kind: 'curve' as const, k: keys(f, [[5275, 0], [5360, 1]]) } : is(5478, 5603) ? { kind: 'ask' as const, k: keys(f, [[5478, 0.05], [5575, 1]], lin) } : undefined };
  const seat = (c: any, at: V3, b: any[], t = 0.3) => <Person {...c} pos={at} rotY={0} frame={f} tOffset={t} track={{ voice: v, beats: b as any }} />;
  const seesaw = keys(f, [[5143, 0], [5171, 0], [5196, 0.2], [5212, 0.2], [5240, 0.27]]);
  return (
    <>
      <Terminal {...env} />
      {/* 0 · everyone laughs at Tonyo and his tin */}
      {is(0, 101) && <>
        <Tricycle pos={[-2.9, 0, 1.9]} rotY={0.45} f={f} {...E_TRIKE} /><Tricycle pos={[4.1, 0, 1.9]} rotY={0.1} f={f} {...O_TRIKE} />
        <A c={TONYO} p={[0, 0, 4.3]} r={0} f={f} v={v} b={[{ f: 0, a: 'idle', ex: 'sad' }, { f: 50, a: 'idle', ex: 'embarrassed' }]} hand={<TinH lid />} />
        <A c={EDWIN} p={[-1.05, 0, 3.6]} r={0.5} f={f} t={1.1} b={[{ f: 0, a: 'laugh', ex: 'laughing' }]} />
        <A c={OWNER} p={[1.1, 0, 3.5]} r={-0.5} f={f} t={1.9} b={[{ f: 0, a: 'point', ex: 'laughing' }]} />
        <A c={BEN} p={[-0.62, 0.12, 1.4]} r={0.2} f={f} t={2.4} b={[{ f: 0, a: 'laugh', ex: 'laughing' }]} />
        <A c={CAST.nena} p={[0.7, 0.12, 1.4]} r={-0.2} f={f} t={0.8} b={[{ f: 0, a: 'laugh', ex: 'laughing' }]} />
      </>}
      {/* 181 · two minutes on a phone */}
      {is(181, 293) && <>
        <Tricycle pos={[-0.2, 0, 1.9]} rotY={0.4} f={f} {...E_TRIKE} />
        <A c={EDWIN} p={[0.35, 0, 4.3]} r={-0.1} f={f} b={[{ f: 181, a: 'read', ex: 'smug' }, { f: 245, a: 'read', ex: 'laughing' }]} hand={<PhoneProp on />} />
      </>}
      {/* 293 · a year later only Tonyo has a tricycle */}
      {is(293, 420) && <>
        <Tricycle pos={[1.0, 0, 2.3]} rotY={0.35} f={f} {...T_TRIKE} />
        <A c={TONYO} p={[1.35, 0, 4.4]} r={-0.15} f={f} b={[{ f: 293, a: 'idle', ex: 'neutral' }, { f: 346, a: 'proud', ex: 'proud' }]} />
        <A c={EDWIN} p={[-0.95, 0, 4.3]} r={0.15} f={f} t={1.4} b={[{ f: 293, a: 'idle', ex: 'sad' }, { f: 382, a: 'sigh', ex: 'sad' }]} />
      </>}
      {/* 420 · both engines die together */}
      {is(420, 725) && <>
        <Tricycle pos={[-0.95, 0, 2.2]} rotY={0.25} f={f} {...T_TRIKE} smoke={keys(f, [[425, 0], [450, 1]])} running={f < 440} />
        <Tricycle pos={[2.0, 0, 2.2]} rotY={0.25} f={f} {...E_TRIKE} smoke={keys(f, [[425, 0], [455, 1]])} running={f < 446} />
        <A c={TONYO} p={[-0.8, 0, 4.4]} r={f < 517 ? 0.5 : 0.1} f={f} b={[{ f: 420, a: 'shocked-jump', ex: 'shocked', tempo: 'snap' }, { f: 463, a: 'idle', ex: 'worried' }, { f: 601, a: 'thinking', ex: 'worried' }]} />
        <A c={EDWIN} p={[0.85, 0, 4.4]} r={f < 517 ? -0.5 : -0.1} f={f} t={1.3} b={[{ f: 420, a: 'shocked-jump', ex: 'panic', tempo: 'snap' }, { f: 480, a: 'idle', ex: 'sad' }, { f: 601, a: 'shrug', ex: 'worried' }]} />
      </>}
      {/* 1146 · Tonyo shakes his head, then drives another man's tricycle */}
      {is(1146, 1179) && <><Tricycle pos={[0.4, 0, 1.9]} rotY={0.3} f={f} {...E_TRIKE} smoke={0.5} />
        <A c={TONYO} p={[0.75, 0, 4.3]} r={-0.35} f={f} b={[{ f: 1140, a: 'sigh', ex: 'worried' }]} /><A c={EDWIN} p={[-0.65, 0, 4.2]} r={0.45} f={f} t={1.2} b={[{ f: 1140, a: 'read', ex: 'happy' }]} hand={<PhoneProp on />} /></>}
      {is(1179, 1309) && <><Tricycle pos={[0.3, 0, 1.7]} rotY={0.4} f={f} {...O_TRIKE} />
        <A c={OWNER} p={[0.8, 0, 4.2]} r={-0.6} f={f} t={1.5} b={[{ f: 1179, a: 'point', ex: 'smug' }, { f: 1256, a: 'idle', ex: 'smug' }]} />
        <A c={TONYO} p={[-0.65, 0, 4.2]} r={0.6} f={f} b={[{ f: 1179, a: 'idle', ex: 'neutral' }, { f: 1250, a: 'give', ex: 'tired' }]} hand={f > 1240 ? <Cash /> : undefined} /></>}
      {/* 1470 · Pare, retirado na ko! */}
      {is(1470, 1610) && <><Tricycle pos={[-1.6, 0, 1.6]} rotY={0.4} f={f} {...E_TRIKE} />
        <A c={EDWIN} p={[-0.5, 0, 4.3]} r={0.25} f={f} v={v} t={1.1} b={[{ f: 1470, a: 'laugh', ex: 'laughing' }, { f: 1510, a: 'present', ex: 'smug', say: 1603, mood: 'laugh' }]} />
        <A c={TONYO} p={[0.85, 0, 4.1]} r={-0.4} f={f} b={[{ f: 1470, a: 'idle', ex: 'neutral' }, { f: 1560, a: 'idle', ex: 'deadpan' }]} hand={<TinH lid />} /></>}
      {/* the rides */}
      {is(1610, 1712) && <Tricycle pos={[rx, 0, 4.4]} rotY={-Math.PI / 2} f={f} {...E_TRIKE} spin={sp} running>{seat(EDWIN, DRIVER, [{ f: 1610, a: 'reins', ex: 'excited' }])}{seat(CAST.nena, PASSENGER, [{ f: 1610, a: 'sit', ex: 'happy' }], 1.2)}</Tricycle>}
      {is(1712, 1801) && <Tricycle pos={[rx, 0, 4.4]} rotY={-Math.PI / 2} f={f} {...O_TRIKE} spin={sp} running>{seat(TONYO, DRIVER, [{ f: 1712, a: 'reins', ex: 'tired' }])}</Tricycle>}
      {is(1801, 1859) && <><Tricycle pos={[0.3, 0, 1.7]} rotY={0.4} f={f} {...O_TRIKE} /><A c={OWNER} p={[0.7, 0, 4.2]} r={-0.6} f={f} t={1.5} b={[{ f: 1801, a: 'present', ex: 'smug' }]} /><A c={TONYO} p={[-0.65, 0, 4.2]} r={0.6} f={f} b={[{ f: 1801, a: 'give', ex: 'tired' }]} hand={<Cash />} /></>}
      {/* 1859 · even his suki ride with Edwin */}
      {is(1859, 1969) && <><Tricycle pos={[-0.6, 0, 2.3]} rotY={0.35} f={f} {...E_TRIKE} running>{seat(EDWIN, DRIVER, [{ f: 1859, a: 'reins', ex: 'proud' }])}{seat(CAST.santos, PASSENGER, [{ f: 1859, a: 'sit', ex: 'happy' }], 1.2)}</Tricycle>
        <A c={CAST.nena} p={[-2.6, 0, 3.9]} r={0.7} f={f} t={0.7} b={[{ f: 1859, a: 'wave', ex: 'happy' }]} /><A c={CAST.rosa} p={[-1.7, 0, 4.3]} r={0.4} f={f} t={1.7} b={[{ f: 1859, a: 'idle', ex: 'happy' }]} />
        <A c={TONYO} p={[1.3, 0, 4.4]} r={-0.3} f={f} b={[{ f: 1859, a: 'idle', ex: 'sad' }, { f: 1915, a: 'sigh', ex: 'sad' }]} /></>}
      {is(1969, 2058) && <><Tricycle pos={[-0.4, 0, 1.9]} rotY={0.4} f={f} {...E_TRIKE} /><A c={EDWIN} p={[0.35, 0, 4.3]} r={-0.1} f={f} b={[{ f: 1969, a: 'idle', ex: 'happy' }, { f: 2010, a: 'read', ex: 'confused' }]} hand={f > 2004 ? <PhoneProp on /> : undefined} /></>}
      {/* 2195 · the fare goes into the tank */}
      {is(2195, 2272) && <><Tricycle pos={[PUMP[0] + 1.9, 0, 2.2]} rotY={0.3} f={f} {...E_TRIKE} /><A c={EDWIN} p={[PUMP[0] + 0.1, 0, 3.4]} r={0.1} f={f} b={[{ f: 2195, a: 'give', ex: 'worried' }]} hand={<Cash />} /></>}
      {/* 2847 · repaired */}
      {is(2847, 2912) && <><Tricycle pos={[TALYER[0] + 0.5, 0, 1.6]} rotY={0.4} f={f} {...T_TRIKE} running smoke={keys(f, [[2847, 0.8], [2872, 0]])} />
        <A c={BEN} p={[TALYER[0] + 1.0, 0, 3.7]} r={-0.35} f={f} t={1.5} b={[{ f: 2847, a: 'point', ex: 'happy' }]} hand={<TBox size={[0.05, 0.34, 0.03]} pos={[0, 0.1, 0.04]} color="#9AA2AC" />} /><A c={TONYO} p={[TALYER[0] - 0.5, 0, 3.9]} r={0.2} f={f} b={[{ f: 2847, a: 'idle', ex: 'happy' }, { f: 2876, a: 'cheer', ex: 'beam' }]} /></>}
      {is(2912, 3005) && <Tricycle pos={[rx, 0, 4.4]} rotY={-Math.PI / 2} f={f} {...T_TRIKE} spin={sp} running>{seat(TONYO, DRIVER, [{ f: 2912, a: 'reins', ex: 'beam' }])}{seat(CAST.rosa, PASSENGER, [{ f: 2912, a: 'sit', ex: 'happy' }], 1.2)}</Tricycle>}
      {is(3005, 3050) && <><Tricycle pos={[0.3, 0, 1.7]} rotY={0.4} f={f} {...O_TRIKE} /><A c={OWNER} p={[0.2, 0, 4.2]} r={0} f={f} b={[{ f: 3005, a: 'shrug', ex: 'confused' }]} /></>}
      {/* 3689 · the collector calls even his friend */}
      {is(3689, 3751) && <><Tricycle pos={[-1.6, 0, 1.8]} rotY={0.4} f={f} {...O_TRIKE} /><A c={BEN} p={[0.4, 0, 4.3]} r={-0.1} f={f} b={[{ f: 3689, a: 'idle', ex: 'shocked' }, { f: 3715, a: 'shrug', ex: 'confused' }]} hand={<PhoneProp on />} /><A c={EDWIN} p={[-0.95, 0, 3.4]} r={0.2} f={f} t={1.3} b={[{ f: 3689, a: 'facepalm', ex: 'embarrassed' }]} /></>}
      {/* 3751 · the second tricycle */}
      {is(3751, 3848) && <><Tricycle pos={[0.6, 0, 2.2]} rotY={0.3} f={f} {...Y_TRIKE} ribbon /><A c={TONYO} p={[1.15, 0, 4.3]} r={-0.3} f={f} b={[{ f: 3751, a: 'present', ex: 'proud' }, { f: 3808, a: 'cheer', ex: 'beam' }]} /><A c={NEPHEW} p={[-1.35, 0, 4.3]} r={0.35} f={f} t={1.6} b={[{ f: 3751, a: 'cheer', ex: 'excited' }]} /></>}
      {is(3848, 3941) && <Tricycle pos={[rx, 0, 4.4]} rotY={-Math.PI / 2} f={f} {...Y_TRIKE} spin={sp} running>{seat(NEPHEW, DRIVER, [{ f: 3848, a: 'reins', ex: 'excited' }])}{seat(CAST.santos, PASSENGER, [{ f: 3848, a: 'sit', ex: 'happy' }], 1.2)}</Tricycle>}
      {is(3941, 4013) && <><Tricycle pos={[-0.95, 0, 2.2]} rotY={0.25} f={f} {...T_TRIKE} /><Tricycle pos={[2.0, 0, 2.2]} rotY={0.25} f={f} {...Y_TRIKE} /><A c={TONYO} p={[0, 0, 4.5]} f={f} b={[{ f: 3941, a: 'proud', ex: 'proud' }, { f: 3976, a: 'cheer', ex: 'beam' }]} /></>}
      {/* 4238 · even if he sells it, it is not enough */}
      {is(4238, 4322) && <><Tricycle pos={[-0.3, 0, 2.2]} rotY={0.3} f={f} {...E_TRIKE} /><Sign text="FOR SALE" sub="P25,000" pos={[-1.15, 1.42, 3.05]} rot={[0, 0.3, -0.05]} w={0.8} h={0.42} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.5} /><A c={EDWIN} p={[0.75, 0, 4.3]} r={-0.2} f={f} b={[{ f: 4238, a: 'sigh', ex: 'sad' }, { f: 4300, a: 'idle', ex: 'crying' }]} /></>}
      {/* 4632 · not like stairs */}
      {is(4632, 4729) && (() => { const n = keys(f, [[4640, 0], [4715, 4.2]], lin), st = Math.min(4, Math.floor(n)), fr = Math.min(1, (n - st) * 1.6), x = STAIRS[0] + (st - 1 + fr) * 0.85, y = 0.34 * (st + (fr > 0.4 ? 1 : fr * 2.5)) * 1 + Math.sin(fr * Math.PI) * 0.18;
        return <A c={EDWIN} p={[x, Math.max(0, y - 0.0), STAIRS[2] + 0.1]} r={0.75} f={f} b={[{ f: 4632, a: 'idle', ex: 'neutral' }, { f: 4680, a: 'idle', ex: 'confused' }]} noShadow />; })()}
      {/* 4729 · like a flood */}
      {is(4729, 4874) && <><Tricycle pos={[-1.2, 0, 1.9]} rotY={0.35} f={f} {...E_TRIKE} /><A c={EDWIN} p={[0.45, 0, 4.3]} r={-0.05} f={f} b={[{ f: 4729, a: 'idle', ex: 'neutral' }, { f: 4777, a: 'idle', ex: 'confused' }, { f: 4816, a: 'wave', ex: 'panic', tempo: 'snap' }]} noShadow /></>}
      {/* 5113 · one power, two directions: the seesaw */}
      {is(5113, 5264) && <group position={[0, 0, 4.0]}>
        <TCyl r={0.02} r2={0.42} h={0.62} pos={[0, 0.31, 0]} seg={4} color="#7A4E32" />
        <group position={[0, 0.66, 0]} rotation={[0, 0, seesaw]}><TBox size={[3.3, 0.09, 0.6]} color="#C8904A" /><TBox size={[3.3, 0.02, 0.1]} pos={[0, 0.05, 0]} color="#F2D070" outline={0} />
          <group position={[-1.32, 0.05, 0]} rotation={[0, 0, -seesaw]}><TBox size={[0.42, 0.42, 0.3]} pos={[-0.42, 0.21, 0.1]} color="#B82626" /><Sign text="UTANG" pos={[-0.42, 0.21, 0.23]} w={0.38} h={0.2} bg="#B82626" fg="#FFF" border="#B82626" size={0.8} /><Person {...EDWIN} pos={[0.12, 0, 0]} rotY={0.1} frame={f} tOffset={1.2} track={{ beats: [{ f: 5113, a: 'idle', ex: 'worried' }, { f: 5171, a: 'idle', ex: 'panic', tempo: 'snap' }] as any }} /></group>
          <group position={[1.25, 0.05, 0]} rotation={[0, 0, -seesaw]}><Person {...TONYO} pos={[-0.05, 0, 0]} rotY={-0.1} frame={f} tOffset={0.4} inHandR={<TinH fill={1} />} track={{ beats: [{ f: 5113, a: 'idle', ex: 'neutral' }, { f: 5205, a: 'idle', ex: 'beam' }] as any }} /></group>
        </group></group>}
      {/* 5264 · the expert's board */}
      {(is(5264, 5375) || is(5478, 5603)) && <A c={CAST.santos} p={[BOARD[0] - 1.05, 0, 2.7]} r={0.3} f={f} b={[{ f: 5264, a: 'present', ex: 'happy' }, { f: 5478, a: 'point', ex: 'thinking' }, { f: 5536, a: 'present', ex: 'neutral' }]} />}
      {/* 5603 · Edwin sells his tricycle */}
      {is(5603, 5715) && <><Tricycle pos={[0.3, 0, 1.8]} rotY={0.35} f={f} {...E_TRIKE} /><Sign text="SOLD" pos={[-0.55, 1.42, 2.75]} rot={[0, 0.35, -0.06]} w={0.8} h={0.38} bg="#C0302A" fg="#FFF" border="#FFF" size={0.7} />
        <A c={EDWIN} p={[-0.7, 0, 4.2]} r={0.4} f={f} b={[{ f: 5603, a: 'give', ex: 'sad' }, { f: 5666, a: 'sigh', ex: 'crying' }]} hand={f < 5666 ? <Key /> : undefined} /><A c={OWNER} p={[0.75, 0, 4.2]} r={-0.45} f={f} t={1.6} b={[{ f: 5603, a: 'idle', ex: 'neutral' }, { f: 5666, a: 'idle', ex: 'smug' }]} hand={f >= 5666 ? <Key /> : undefined} /></>}
      {is(5715, 5833) && <Tricycle pos={[rx, 0, 4.4]} rotY={-Math.PI / 2} f={f} {...Y_TRIKE} spin={sp} running>{seat(EDWIN, DRIVER, [{ f: 5715, a: 'reins', ex: 'tired' }])}{seat(CAST.rosa, PASSENGER, [{ f: 5715, a: 'sit', ex: 'neutral' }], 1.2)}</Tricycle>}
      {/* 5833 · the key, and the old tin */}
      {f >= 5833 && <><Tricycle pos={[0.4, 0, 1.8]} rotY={0.3} f={f} {...Y_TRIKE} />
        <A c={TONYO} p={[0.72, 0, 4.25]} r={f >= 6100 ? -0.05 : -0.45} f={f} v={v} b={[{ f: 5833, a: 'give', ex: 'happy' }, { f: 5906, a: 'give', ex: 'happy' }, { f: 5960, a: 'idle', ex: 'happy', say: 6095, mood: 'calm' }, { f: 6100, a: 'point', ex: 'happy' }]} handL={f < 5888 ? <Key /> : is(5900, 5962) ? <TinH lid /> : undefined} />
        <A c={EDWIN} p={[-0.62, 0, 4.25]} r={f >= 6100 ? 0.05 : 0.45} f={f} t={1.3} b={[{ f: 5833, a: 'idle', ex: 'sad' }, { f: 5890, a: 'idle', ex: 'teary' }, { f: 5962, a: 'idle', ex: 'teary' }, { f: 6054, a: 'idle', ex: 'happy' }]} hand={f >= 5962 ? <TinH lid /> : undefined} handL={f >= 5888 ? <Key /> : undefined} /></>}
    </>
  );
};

const Homes: React.FC<{ f: number; v?: number[]; who: 'E' | 'H' }> = ({ f, v, who }) => {
  const is = (a: number, b: number) => between(f, a, b), ph = PH.find(([a, b]) => is(a, b));
  const month = f < 1969 ? 'ENERO' : f < 3118 ? 'PEBRERO' : f < 3445 ? 'MARSO' : f < 4013 ? 'HUNYO' : 'DISYEMBRE';
  const night = !(ph && !ph[3]) && !is(2561, 2847) && !is(2272, 2330);
  const smash = 2622, coinAt = is(101, 181) ? [128, 158] : is(1309, 1470) ? [1345, 1385, 1425] : is(3050, 3118) ? [3072, 3098] : is(3325, 3445) ? [3365, 3400] : [];
  const drop = coinAt.map((at) => f >= at - 4 && f < at + 8 ? <group key={at} position={[0, TABLE_Y + 0.62 - ((f - at + 4) / 12) * 0.36, -0.28]} rotation={[f * 0.6, 0.4, 0]}><TCyl r={0.045} h={0.012} color="#E8C25A" /></group> : null);
  return (
    <>
      <BahayTsuper f={f} night={night} month={month} crossed={is(101, 181) ? 24 : is(1309, 1470) ? Math.floor(keys(f, [[1309, 3], [1465, 20]], lin)) : is(2561, 2847) ? 28 : 12} storm={is(4013, 4238)} {...(who === 'E' ? E_HOME : T_HOME)} />
      {ph && <PhoneBig k={ph[2]} f={f} a={ph[0]} b={ph[1]} />}
      {who === 'H' && <>
        {/* saving into the tin */}
        {(is(101, 181) || is(1309, 1470) || is(3050, 3118) || is(3325, 3445)) && <>
          <BiscuitTin pos={[0, TABLE_Y + 0.01, -0.28]} s={1.3} fill={is(3325, 3445) ? 1 : f > 3000 ? 0.3 : 0.5} fresh={f > 3000} />{drop}
          <A c={TONYO} p={[0.02, 0, -1.05]} f={f} b={[{ f: 101, a: 'give', ex: 'neutral' }, { f: 1309, a: 'give', ex: 'tired' }, { f: 1397, a: 'idle', ex: 'happy' }, { f: 3050, a: 'give', ex: 'happy' }, { f: 3325, a: 'idle', ex: 'happy' }, { f: 3412, a: 'cheer', ex: 'beam' }]} /></>}
        {is(2561, 2847) && <>
          {f < smash ? <BiscuitTin pos={[0, TABLE_Y + 0.01, -0.28]} s={1.3} lid /> : <BiscuitTin pos={[-0.42, TABLE_Y + 0.16, -0.25]} rot={[0.2, 0.4, 1.5]} s={1.3} dented />}
          <Coins f={f} at={smash} from={[0, TABLE_Y + 0.15, -0.35]} n={26} floorY={TABLE_Y} spread={0.2} />
          {f >= smash && [[0.1, -0.2, 0.3], [0.35, -0.4, -0.5], [-0.05, -0.45, 0.9], [0.5, -0.15, 0.1], [0.25, -0.12, 1.4]].map(([x, z, r], i) => { const u = clamp01((f - smash - i * 2) / 16); return <Bills key={i} pos={[x * u, TABLE_Y + 0.012 + i * 0.004 + Math.sin(u * Math.PI) * 0.5, -0.3 + (z + 0.3) * u]} rot={[0, r + (1 - u) * 4, 0]} n={2} />; })}
          <A c={TONYO} p={[0.1, 0, -1.05]} f={f} b={[{ f: 2561, a: 'idle', ex: 'excited' }, { f: 2606, a: 'fist-shake', ex: 'excited', tempo: 'snap' }, { f: 2628, a: 'shocked-jump', ex: 'beam', tempo: 'snap' }, { f: 2697, a: 'present', ex: 'beam' }, { f: 2786, a: 'proud', ex: 'proud' }]} /></>}
        {is(4874, 5113) && <><Piles f={f} /><A c={TONYO} p={[0, 0, -1.1]} f={f} b={[{ f: 4874, a: 'idle', ex: 'happy' }, { f: 4950, a: 'present', ex: 'beam' }, { f: 5050, a: 'cheer', ex: 'beam' }]} /></>}
      </>}
      {who === 'E' && !ph && <>
        {is(725, 1146) && <A c={EDWIN} p={[0.1, 0, 0.35]} r={0} f={f} b={[{ f: 725, a: 'idle', ex: 'sad' }, { f: 868, a: 'read', ex: 'excited' }, { f: 1006, a: 'idle', ex: 'nervous' }, { f: 1112, a: 'cheer', ex: 'beam', tempo: 'snap' }]} hand={<PhoneProp on />} />}
        {is(2272, 2330) && <><A c={CAST.bea} p={[-0.4, 0, 0.2]} r={0.3} f={f} b={[{ f: 2272, a: 'idle', ex: 'worried' }]} hand={<TCyl r={0.08} h={0.2} pos={[0, 0.05, 0.08]} color="#F6E08A" />} /><A c={CAST.bunso} p={[0.35, 0, 0.7]} r={-0.25} f={f} t={1.5} b={[{ f: 2272, a: 'cheer', ex: 'happy' }]} /><A c={EDWIN} p={[0.95, 0, 0.1]} r={-0.4} f={f} t={0.9} b={[{ f: 2272, a: 'shrug', ex: 'worried' }]} /></>}
        {is(2330, 2561) && <A c={EDWIN} p={[0.1, 0, 0.35]} f={f} v={v} b={[{ f: 2330, a: 'idle', ex: 'worried' }, { f: 2482, a: 'read', ex: 'happy' }, { f: 2528, a: 'read', ex: 'happy', say: 2560, mood: 'calm' }]} hand={<PhoneProp on />} />}
        {is(3118, 3325) && <><A c={EDWIN} p={[0.05, 0, 0.35]} f={f} v={v} b={[{ f: 3118, a: 'read', ex: 'worried' }, { f: 3244, a: 'shocked-jump', ex: 'shocked', tempo: 'snap', say: 3318, mood: 'shout' }, { f: 3262, a: 'scold', ex: 'panic', say: 3318, mood: 'shout' }]} hand={<PhoneProp on />} /></>}
        {is(3445, 3588) && <A c={EDWIN} p={[0.05, 0, 0.35]} f={f} b={[{ f: 3445, a: 'idle', ex: 'scared' }, { f: 3509, a: 'phone-panic', ex: 'panic' }]} hand={<PhoneProp on />} />}
        {is(3588, 3655) && <A c={CAST.mering} p={[0, 0, 0.45]} f={f} b={[{ f: 3588, a: 'idle', ex: 'worried' }, { f: 3628, a: 'idle', ex: 'shocked' }]} hand={<PhoneProp on />} />}
        {is(3655, 3689) && <A c={CAST.bea} p={[0, 0, 0.35]} f={f} b={[{ f: 3655, a: 'idle', ex: 'shocked' }]} hand={<PhoneProp on />} />}
        {is(4013, 4238) && <A c={EDWIN} p={[0, 0, 0.35]} f={f} b={[{ f: 4013, a: 'idle', ex: 'tired' }, { f: 4062, a: 'horrified', ex: 'horrified' }]} hand={<PhoneProp on />} />}
        {is(4322, 4632) && <><Tower f={f} /><A c={EDWIN} p={[0.5, 0, 0.55]} r={-0.35} f={f} b={[{ f: 4322, a: 'idle', ex: 'happy' }, { f: 4364, a: 'shrug', ex: 'neutral' }, { f: 4433, a: 'idle', ex: 'confused' }, { f: 4500, a: 'idle', ex: 'scared' }, { f: 4544, a: 'horrified', ex: 'horrified' }]} /></>}
      </>}
    </>
  );
};

const World: React.FC<WorldProps> = ({ f, voice }) => { const p = place(f); return p === 'T' ? <Street f={f} v={voice} /> : <Homes f={f} v={voice} who={p} />; };

// ── money tags at the top of the picture
const TAGS: [number, number, 'U' | 'I', string, string][] = [[149, 178, 'I', 'KAILANGAN', 'P8,000'], [615, 722, 'U', 'KAILANGAN NG DALAWA', 'P8,000'], [1256, 1305, 'U', 'BOUNDARY KADA ARAW', 'P400'], [1339, 1466, 'I', 'HULOG BAWAT GABI', '+P300'],
  [2697, 2844, 'I', 'IPON NI TONYO', 'P8,400'], [2983, 3003, 'I', 'BAWAT ARAW', 'P400'], [3065, 3115, 'I', 'SA LATA NA ULIT', '+P400'], [3166, 3240, 'U', 'UTANG, BUWAN 3', 'P12,167'], [3355, 3442, 'I', 'IPON NI TONYO', 'HALOS PUNO!'], [3509, 3586, 'U', 'UTANG, BUWAN 6', 'P18,504'],
  [3941, 4010, 'I', 'KUMIKITA NA', '2 TRICYCLE'], [4270, 4320, 'U', 'UTANG', 'P42,800'], [5984, 6032, 'I', 'BOUNDARY', 'P400'], [6176, 6400, 'U', '', 'UTANG'], [6194, 6400, 'I', '', 'IPON']];
const Overlay: React.FC<WorldProps> = ({ f }) => (
  <AbsoluteFill>
    <Flash f={f} at={smashFlash} />
    {TAGS.map(([a, b, k, l, t], i) => { const s = pop(f, a, b); if (s <= 0) return null; const end = a > 6170;
      return <div key={i} style={{ position: 'absolute', left: end ? (k === 'U' ? '27%' : '73%') : '50%', top: '9%', transform: `translateX(-50%) scale(${s})`, textAlign: 'center', padding: '10px 30px 14px', borderRadius: 26, background: k === 'U' ? '#D8302A' : '#1E9A4A', border: '6px solid #111', boxShadow: '0 8px 0 #111', fontFamily: 'Nunito, sans-serif', fontWeight: 900, color: '#FFF', whiteSpace: 'nowrap' }}>
        {l && <div style={{ fontSize: 28, color: '#FFE9A0' }}>{l}</div>}<div style={{ fontSize: t.length > 9 ? 58 : 76, lineHeight: 1.05 }}>{t.replace('P', t.match(/P\d/) ? '₱' : 'P')}</div></div>; })}
  </AbsoluteFill>
);
const smashFlash = 2622;

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans: Shot['trans'] = 'cut'): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), trans });
const PHS = (f: number): Shot => S(f, [0.02, 1.3, 2.35], [0, 1.27, 1.25], 48, [[0, 1.3, 2.2], [0, 1.27, 1.25]]);
const ride = (f: number, d = 0): Shot => { const r = RIDES.find((x) => x[0] === f)!; const o: V3 = [-4.9 + d, 1.8, 0.7], g: V3 = [0.1, 1.2, -0.42], z = 4.4;
  return S(f, [r[2] + o[0], o[1], z + o[2]], [r[2] + g[0], g[1], z + g[2]], 54, [[r[3] + o[0] + 0.3, o[1] - 0.15, z + o[2] - 0.3], [r[3] + g[0], g[1], z + g[2]], 52]); };
const D2 = (f: number, tr: Shot['trans'] = 'cut', fov = 54): Shot => S(f, [0.2, 1.55, 9.0], [0.05, 1.15, 4], fov, [[0, 1.5, 8.5], [0.05, 1.15, 4], fov - 1], tr);

const shots: Shot[] = [
  S(0, [0.3, 2.1, 10.0], [0, 1.2, 3.6], 54, [[0, 1.7, 8.6], [0, 1.2, 3.8], 52]),
  S(101, [0.5, 1.6, 2.3], [0, 1.05, -0.8], 52, [[0.3, 1.45, 1.8], [0, 1.0, -0.7]], 'dissolve'),
  S(181, [0.5, 1.45, 7.3], [0.3, 1.1, 4.2], 50, [[0.4, 1.4, 6.7], [0.33, 1.15, 4.2]]),
  S(293, [0.4, 1.8, 10.4], [0.2, 1.15, 3.6], 54, [[0.2, 1.6, 9.6], [0.2, 1.15, 3.8]], 'dissolve'),
  S(420, [0.3, 2.1, 10.4], [0.2, 1.1, 3.4], 56, [[0.2, 1.8, 9.6], [0.1, 1.1, 3.6]]),
  S(517, [0.15, 1.55, 9.3], [0, 1.15, 4], 54, [[0, 1.5, 8.8], [0, 1.15, 4]]), S(601, [1.8, 1.8, 9.2], [0.1, 1.05, 3.8], 54, [[1.1, 1.6, 8.8], [0.05, 1.05, 3.9]]),
  S(725, [0.9, 1.6, 4.0], [0.1, 1.1, 0.2], 54, [[0.5, 1.5, 3.5], [0.1, 1.1, 0.2]], 'dissolve'),
  PHS(758), S(868, [0.3, 1.35, 2.7], [0.1, 1.2, 0.35], 46, [[0.2, 1.3, 2.4], [0.1, 1.2, 0.35]]), PHS(940),
  S(1006, [-0.9, 1.5, 3.5], [0.1, 1.15, 0.2], 52, [[-0.5, 1.4, 3.1], [0.1, 1.15, 0.2]]), PHS(1058), S(1112, [0.2, 1.4, 3.3], [0.1, 1.2, 0.35], 54),
  D2(1146), S(1179, [0.6, 1.7, 9.2], [0.1, 1.15, 3.6], 54, [[0.2, 1.55, 8.6], [0.05, 1.15, 3.9]]),
  S(1309, [0.8, 1.7, 2.6], [0, 1.1, -0.8], 54, [[0.4, 1.5, 2.1], [0, 1.05, -0.8]], 'dissolve'), S(1397, [0.35, 1.35, 1.0], [0, 0.9, -0.35], 46, [[0.2, 1.3, 0.8], [0, 0.92, -0.35]]),
  D2(1470, 'dissolve'), S(1534, [0.1, 1.35, 6.8], [-0.35, 1.18, 4.2], 48, [[0, 1.3, 6.4], [-0.4, 1.2, 4.2]]),
  ride(1610), ride(1712), D2(1801), S(1859, [-0.2, 1.9, 10.4], [-0.45, 1.1, 3.6], 58, [[-0.2, 1.7, 9.8], [-0.4, 1.1, 3.8]], 'dissolve'),
  S(1969, [0.5, 1.45, 7.4], [0.3, 1.1, 4.2], 50, [[0.4, 1.4, 6.8], [0.33, 1.15, 4.2]], 'dissolve'), PHS(2058),
  S(2195, [PUMP[0] + 0.7, 1.6, 7.3], [PUMP[0] + 0.7, 1.1, 2.8], 54, undefined, 'dissolve'), S(2272, [0.2, 1.5, 3.9], [0.25, 0.95, 0.3], 54), S(2330, [0.3, 1.4, 3.2], [0.1, 1.15, 0.35], 50), PHS(2350),
  S(2482, [0.4, 1.4, 3.2], [0.1, 1.15, 0.35], 50, [[0.2, 1.3, 2.7], [0.1, 1.2, 0.35], 46]),
  S(2561, [0.6, 1.6, 2.4], [0.05, 1.05, -0.8], 54, [[0.3, 1.5, 2.0], [0.05, 1.05, -0.8]], 'dissolve'), S(2697, [0.5, 1.75, 1.9], [0.1, 1.05, -0.5], 54, [[0.2, 1.7, 1.6], [0.1, 1.05, -0.5]]), S(2786, [0.2, 1.4, 1.9], [0.1, 1.15, -0.9], 50),
  S(2847, [TALYER[0] + 0.1, 1.7, 8.3], [TALYER[0] + 0.1, 1.15, 3], 54, undefined, 'dissolve'), ride(2912), S(3005, [0.3, 1.4, 7.4], [0.2, 1.15, 4.2], 50),
  S(3050, [-0.6, 1.6, 2.0], [0, 1.05, -0.7], 52), S(3118, [-0.6, 1.5, 3.6], [0.05, 1.12, 0.2], 52, [[-0.3, 1.4, 3.1], [0.05, 1.15, 0.3]], 'dissolve'), S(3246, [0.15, 1.35, 2.9], [0.05, 1.2, 0.35], 48, [[0.1, 1.3, 2.5], [0.05, 1.22, 0.35]]),
  S(3325, [0.6, 1.6, 2.3], [0, 1.05, -0.8], 54), S(3412, [0.3, 1.5, 1.7], [0, 1.0, -0.6], 54), S(3445, [0.5, 1.7, 3.8], [0.05, 1.1, 0.2], 54, [[0.2, 1.4, 2.9], [0.05, 1.15, 0.3]], 'dissolve'),
  S(3588, [0.3, 1.2, 3.1], [0, 1.0, 0.45], 50), S(3655, [-0.3, 1.35, 3.0], [0, 1.12, 0.35], 50), S(3689, [0, 1.5, 7.8], [-0.15, 1.1, 4], 52),
  S(3751, [0.3, 1.8, 10.4], [0, 1.1, 3.6], 54, [[0.1, 1.6, 9.7], [0, 1.1, 3.8]], 'dissolve'), ride(3848), S(3941, [0, 1.8, 9.6], [0.1, 1.15, 3.4], 56, [[0, 1.6, 8.6], [0.05, 1.15, 3.6]]),
  S(4013, [0.7, 1.7, 3.9], [0, 1.1, 0.2], 54, [[0.3, 1.4, 3.2], [0, 1.15, 0.3]], 'dissolve'), PHS(4096), S(4238, [0.4, 1.6, 8.3], [0.05, 1.1, 3.8], 54, undefined, 'dissolve'),
  S(4322, [0.0, 1.3, 4.6], [-0.15, 1.05, 0.5], 54, [[-0.05, 1.4, 4.5], [-0.15, 1.15, 0.5]], 'dissolve'), S(4500, [-0.2, 0.75, 4.3], [-0.2, 1.25, 0.5], 58, [[-0.1, 0.65, 4.1], [-0.2, 1.35, 0.5]]),
  S(4632, [STAIRS[0] + 1.6, 1.9, 9.2], [STAIRS[0] + 1.6, 1.4, 3.3], 54, [[STAIRS[0] + 2.0, 1.9, 8.7], [STAIRS[0] + 1.9, 1.7, 3.3]], 'dissolve'),
  S(4729, [0.3, 1.9, 9.0], [0, 1.0, 3.8], 54, [[0.4, 1.7, 7.8], [0.3, 1.05, 4]]), S(4816, [0.5, 1.7, 7.4], [0.45, 1.1, 4.2], 50, [[0.45, 1.6, 6.7], [0.45, 1.2, 4.2]]),
  S(4874, [0.5, 1.7, 2.4], [0, 1.05, -0.7], 54, [[0.3, 1.6, 2.1], [0, 1.0, -0.7]], 'dissolve'), S(4985, [-0.75, 1.35, 1.3], [0, 0.9, -0.3], 52, [[0.4, 1.4, 1.3], [0, 0.95, -0.4]]),
  S(5113, [-0.1, 1.7, 11.0], [-0.1, 1.35, 4], 58, [[-0.1, 1.6, 10.5], [-0.1, 1.4, 4]], 'dissolve'),
  S(5264, [BOARD[0] - 0.5, 1.6, 7.9], [BOARD[0] - 0.3, 1.45, 2], 54, [[BOARD[0] - 0.3, 1.6, 7.4], [BOARD[0] - 0.25, 1.5, 2]], 'dissolve'), PHS(5375), S(5478, [BOARD[0] - 0.5, 1.6, 7.9], [BOARD[0] - 0.3, 1.45, 2], 54, [[BOARD[0] - 0.3, 1.6, 7.4], [BOARD[0] - 0.25, 1.5, 2]]),
  D2(5603, 'dissolve'), ride(5715), D2(5833, 'dissolve'), S(5906, [0.4, 1.5, 8.8], [0.05, 1.1, 4.2], 52), S(5962, [0.1, 1.4, 6.9], [0.4, 1.15, 4.2], 50, [[0.2, 1.35, 6.5], [0.45, 1.18, 4.2]]), S(6038, [0.1, 1.4, 7.0], [-0.2, 1.1, 4.2], 50),
  S(6100, [0.05, 1.55, 9.6], [0.05, 1.3, 4], 54, [[0.05, 1.5, 8.7], [0.05, 1.3, 4.1]]),
];

const film: FilmDef = {
  frames: 6213,
  voice: 'tonyo-voice.wav',
  // no subtitles: the user asked for them off (2026-12-23)
  mouth: 'tonyo-mouth.json',
  sfx: 'tonyo-sfx.wav',
  shots, World, overlay: Overlay,
};
export default film;
