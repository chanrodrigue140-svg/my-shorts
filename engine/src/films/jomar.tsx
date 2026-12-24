/** jomar — spotlight effect / reunion (2:56, Tagalog). Jomar, a delivery rider, takes a phone, shoes and a polo on credit to impress his classmate Carlo,
 *  who looks for three seconds. The old photo album everyone wanted stayed at home. Carlo rented his car. 4,700 × 12 = 56,400.
 *  Places: Terminal (street, jeep stop), BahayTsuper (home), Mall, Reunion, SpotStage. No subtitles (user).
 *  Cast: Jomar (carloPoor; red polo when new), Carlo (victor), nanay (rosa), seller and expert (santos), classmates bea, nena, migs. */
import React from 'react';
import type { FilmDef, WorldProps, Shot } from '../film/film';
import { AbsoluteFill } from 'remotion';
import { Terminal } from '../sets/Terminal';
import { BahayTsuper, TABLE_Y } from '../sets/BahayTsuper';
import { Mall, SHOP } from '../sets/Mall';
import { Reunion, RTABLE_Y } from '../sets/Reunion';
import { SpotStage } from '../sets/SpotStage';
import { SchoolCar } from '../sets/SchoolFront';
import { Tricycle, JeepOutside, DRIVER } from '../style/vehicles';
import { SmartPhone, Shoe, PoloOnHanger, PhotoAlbum } from '../style/props3';
import { Actor as A, Tags, type Tag } from '../style/actor';
import { Person } from '../style/Person';
import { TBox, TCyl, TSphere, useCanvasTex } from '../style/toon';
import { Sign, Glow, keys, clamp01 } from '../style/kit';
import { Bills } from '../style/tindaProps';
import { Flash } from '../style/overlay';
import { CAST } from '../style/castPH';

type V3 = [number, number, number];
const between = (f: number, a: number, b: number) => f >= a && f < b;
const lin = (t: number) => t, PI = Math.PI;

export const JOMAR = { ...CAST.carloPoor, height: 1.52 }, JNEW = { ...CAST.jun, color: '#E8304A', height: 1.52 }, CARLO = CAST.victor;
const SELLER = CAST.santos, NANAY = CAST.rosa;
const CAR = '#D8202E', SKIN = '#E8B48A';

// things in the hand
const OldPh = <group position={[0, 0.07, 0.05]} rotation={[-0.3, PI, 0]}><SmartPhone old s={0.95} /></group>;
export const NewPh = <group position={[0, 0.07, 0.05]} rotation={[-0.15, PI, 0]}><SmartPhone s={1.15} /></group>;
const NewPhUp = <group position={[0, 0.1, 0.07]} rotation={[0, PI, 0]}><SmartPhone s={1.35} /></group>;
const AlbumH = <PhotoAlbum pos={[-0.1, 0.1, 0.12]} s={0.85} />;
const ShoeH = <Shoe pos={[0, 0.04, 0.08]} rot={[0, 0.9, 0]} s={1} />;
const Cash = <group position={[0, 0.05, 0.05]} rotation={[1.2, 0, 0]}><Bills pos={[0, 0, 0]} n={2} /></group>;

// ── the group chat on the old phone
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const drawChat = (c: CanvasRenderingContext2D, f: number) => {
  const W = 540, H = 1000, T = (t: string, x: number, y: number, px: number, col: string, al: CanvasTextAlign = 'left') => { c.fillStyle = col; c.textAlign = al; c.font = `900 ${px}px Nunito, sans-serif`; c.fillText(t, x, y); };
  c.fillStyle = '#EAF0F8'; c.fillRect(0, 0, W, H); c.fillStyle = '#5A3AC8'; c.fillRect(0, 0, W, 140); T('BATCH 2010', W / 2, 88, 54, '#FFF', 'center'); T('24 members', W / 2, 124, 26, '#D8CCFF', 'center');
  const face = (x: number, y: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 32, 0, 7); c.fill(); c.fillStyle = '#F0C49C'; c.beginPath(); c.arc(x, y + 6, 22, 0, 7); c.fill(); };
  face(54, 230, '#8A3A22'); rr(c, 100, 185, 330, 90, 30, '#FFFFFF'); T('Kumusta kayo?', 128, 243, 40, '#2A2A3A');
  if (f >= 554 && f < 643) { rr(c, 100, 310, 190, 80, 34, '#FFFFFF'); [0, 1, 2].forEach((i) => { c.fillStyle = '#9A9AB0'; c.beginPath(); c.arc(148 + i * 46, 350 - Math.max(0, Math.sin(f * 0.35 - i)) * 10, 12, 0, 7); c.fill(); }); face(54, 350, '#1F1A17'); }
  if (f >= 643) { const k = clamp01((f - 643) / 7), s = 0.7 + 0.3 * k; c.save(); c.translate(100, 310); c.scale(s, s); rr(c, 0, 0, 410, 250, 40, '#F2C230'); T('REUNION', 205, 90, 78, '#2A1A2A', 'center'); T('TAYO SA', 205, 150, 50, '#2A1A2A', 'center'); T('SABADO!', 205, 222, 70, '#C8201A', 'center'); c.restore(); face(54, 350, '#1F1A17'); }
  if (f >= 676) { ['#E8304A', '#F2C230', '#22A67A'].forEach((col, i) => { if (f >= 676 + i * 9) { c.fillStyle = col; c.beginPath(); c.arc(330 + i * 60, 600, 26, 0, 7); c.fill(); T('+1', 330 + i * 60, 611, 28, '#FFF', 'center'); } }); }
  rr(c, 30, 880, 480, 80, 40, '#FFFFFF'); T('Mag-type...', 70, 932, 36, '#9AA0B0');
  // cracked corner
  c.strokeStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 11; i++) { c.lineWidth = 5 - (i % 3); c.beginPath(); let x = 540, y = 0; c.moveTo(x, y); for (let k = 1; k < 7; k++) { x -= 34 * Math.cos(i * 0.15) + Math.sin(i * 9 + k * 3) * 14; y += 34 * Math.sin(i * 0.15) + Math.cos(i * 5 + k * 2) * 12; c.lineTo(x, y); } c.stroke(); }
  c.strokeStyle = 'rgba(40,50,70,0.55)'; c.lineWidth = 2; [120, 190].forEach((r) => { c.beginPath(); for (let i = 0; i < 9; i++) { const a = PI / 2 + (i / 8) * (PI / 2), q = r + (i % 2) * 24; c.lineTo(540 + Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); });
};
const PhoneBig: React.FC<{ f: number }> = ({ f }) => {
  const tex = useCanvasTex(540, 1000, (c) => drawChat(c, f), [f]), buzz = [554, 643].reduce((s, a) => s + (f >= a && f < a + 16 ? Math.sin((f - a) * 2.7) * 0.01 * (1 - (f - a) / 16) : 0), 0);
  return (
    <group position={[buzz, 1.3, 1.25]} rotation={[-0.03, Math.sin(f * 0.03) * 0.04, buzz * 2 + 0.02]}>
      <TBox size={[0.4, 0.72, 0.04]} pos={[0, 0, -0.022]} color="#3A3E44" round={0.03} /><mesh><planeGeometry args={[0.365, 0.676]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {[-0.16, -0.06, 0.04].map((y) => <TCyl key={y} r={0.028} h={0.09} pos={[-0.205, y, 0]} rot={[0, 0, PI / 2]} color={SKIN} />)}<TBox size={[0.2, 0.5, 0.05]} pos={[-0.02, -0.56, -0.05]} color={SKIN} round={0.05} />
      <pointLight position={[0, 0, 0.5]} color="#FFF" intensity={0.5} distance={1.6} />
    </group>
  );
};

/** a thought cloud with words, small bubbles going down to the head (dx = side of the thinker) */
const Thought: React.FC<{ pos: V3; k: number; text: string; sub: string; dx: number; f: number }> = ({ pos, k, text, sub, dx, f }) => k <= 0 ? null : (
  <group position={[pos[0], pos[1] + Math.sin(f * 0.07) * 0.02, pos[2]]} scale={k}>
    {[[-0.4, 0, 0.27], [0.4, 0, 0.27], [-0.2, 0.14, 0.3], [0.2, 0.14, 0.3], [-0.2, -0.12, 0.28], [0.2, -0.12, 0.28], [0, 0, 0.32]].map(([x, y, r], i) => <TSphere key={i} r={r} pos={[x, y, 0]} scale={[1, 1, 0.3]} color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.35} outline={0} />)}
    <Sign text={text} sub={sub} pos={[0, 0.02, 0.13]} w={0.94} h={0.42} bg="#FFFFFF" fg="#C8283E" border="#FFFFFF" size={0.5} />
    <TSphere r={0.08} pos={[dx * 0.5, -0.42, 0]} color="#FFFFFF" /><TSphere r={0.05} pos={[dx * 0.7, -0.56, 0]} color="#FFFFFF" />
  </group>
);

/** twelve months of 4,700, one pile a month, growing into a staircase */
const Months: React.FC<{ f: number; at: number; end: number }> = ({ f, at, end }) => (
  <>{Array.from({ length: 12 }, (_, i) => { const t = at + (i / 12) * (end - at), k = clamp01((f - t) / 8); if (k <= 0) return null; const h = (0.1 + i * 0.105) * k;
    return <group key={i} position={[-1.32 + i * 0.165 + 0.95, 0, -0.1]}><TBox size={[0.155, h, 0.3]} pos={[0, h / 2, 0]} color={['#7AC87A', '#F2C230', '#F08A3A', '#D8302A'][Math.floor(i / 3)]} /><Sign text={`${i + 1}`} pos={[0, 0.07, 0.17]} w={0.14} h={0.13} bg="#FFF6DC" fg="#2A1A2A" border="#2A1A2A" size={0.8} /></group>; })}</>
);

const RIDE: [number, number, number, number] = [296, 358, 12, 1.5];
const rideX = (f: number) => RIDE[2] + ((RIDE[3] - RIDE[2]) * (f - RIDE[0])) / (RIDE[1] - RIDE[0]);
type Place = 'T' | 'H' | 'M' | 'R' | 'S';
const PL: [number, Place][] = [[0, 'R'], [232, 'H'], [296, 'T'], [545, 'H'], [711, 'T'], [908, 'H'], [990, 'M'], [1876, 'H'], [2310, 'R'], [3093, 'H'], [3143, 'T'], [3474, 'S'], [4653, 'H'], [4786, 'R']];
const place = (f: number) => { let p: Place = 'R'; for (const [s, v] of PL) if (f >= s) p = v; return p; };

const Street: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b), ride = is(296, 358), rx = ride ? rideX(f) : 0, night = f >= 3143 && !is(3428, 3474);
  return (
    <>
      <Terminal f={f} time={night ? 'night' : 'day'} focus={ride ? [rx, 0.8, 4.4] : [0, 0.8, 3]} title={night ? 'SAKAYAN NG JEEP' : 'BARANGAY MALIGAYA'} sub={night ? 'Cubao  •  Quiapo  •  Pasig' : 'Welcome po!'} />
      {ride && <Tricycle solo running pos={[rx, 0, 4.4]} rotY={-PI / 2} f={f} spin={RIDE[2] - rx} color="#E8453A" name="JOMAR" plate="021"><Person {...JOMAR} pos={DRIVER} rotY={0} frame={f} tOffset={0.3} track={{ beats: [{ f: 0, a: 'reins', ex: 'happy' }] as any }} /></Tricycle>}
      {is(358, 545) && <>
        <Tricycle solo pos={[-0.55, 0, 2.7]} rotY={0.55} f={f} color="#E8453A" name="JOMAR" plate="021" />
        <A c={JOMAR} p={[0.3, 0, 4.3]} r={-0.05} f={f} b={[{ f: 358, a: 'read', ex: 'neutral' }, { f: 396, a: 'read', ex: 'sad' }, { f: 424, a: 'phone-happy', ex: 'confused' }, { f: 475, a: 'phone-happy', ex: 'happy' }, { f: 520, a: 'read', ex: 'excited' }]} hand={OldPh} />
      </>}
      {is(711, 908) && <>
        <SchoolCar pos={[0.5, 0, 2.5]} rotY={0.22} color={CAR} f={f} /><Glow pos={[1.4, 1.0, 3.8]} size={0.5} color="#FFF" opacity={0.4 + Math.sin(f * 0.2) * 0.3} />
        <A c={CARLO} p={[-0.4, 0, 4.4]} r={0.1} f={f} v={v} b={[{ f: 711, a: 'proud', ex: 'proud' }, { f: 768, a: 'present', ex: 'smug' }, { f: 822, a: 'excited', ex: 'excited', say: 905 }, { f: 868, a: 'point-camera', ex: 'smug', say: 905 }]} />
      </>}
      {is(3143, 3428) && <>
        <JeepOutside pos={[-0.3, 0, 2.0]} rotY={1.25} f={f} night route="CUBAO" />
        <A c={CARLO} p={[0.75, 0, 4.1]} r={f < 3182 ? 0.4 : -0.3} f={f} t={1.1} v={v} b={[{ f: 3143, a: 'sigh', ex: 'tired' }, { f: 3190, a: 'shocked', ex: 'shocked' }, { f: 3262, a: 'idle', ex: 'nervous' }, { f: 3290, a: 'pat', ex: 'embarrassed' }, { f: 3374, a: 'shrug', ex: 'embarrassed', say: 3428 }]} />
        <A c={JNEW} p={[-0.65, 0, 4.2]} r={0.3} f={f} v={v} b={[{ f: 3143, a: 'idle', ex: 'sad' }, { f: 3182, a: 'idle', ex: 'shocked' }, { f: 3232, a: 'shrug', ex: 'confused', say: 3292 }, { f: 3300, a: 'idle', ex: 'confused' }, { f: 3380, a: 'idle', ex: 'shocked' }]} />
        <A c={CAST.migs} p={[-3.7, 0, 4.6]} r={0.4} f={f} t={2} b={[{ f: 3143, a: 'read', ex: 'neutral' }]} hand={OldPh} />
      </>}
      {is(3428, 3474) && <>
        <SchoolCar pos={[0.4, 0, 2.5]} rotY={0.22} color={CAR} f={f} /><Sign text="FOR RENT" sub="P1,500 / ARAW" pos={[0.75, 1.72, 3.25]} rot={[0, 0.12, 0.05]} w={1.5} h={0.62} bg="#F2C230" fg="#C8201A" border="#2A1A2A" size={0.5} />
        <A c={CARLO} p={[-0.45, 0, 4.4]} r={0.1} f={f} v={v} b={[{ f: 3428, a: 'present', ex: 'embarrassed', say: 3470 }]} />
      </>}
    </>
  );
};

const Home: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b), night = is(545, 711) || is(908, 990) || is(3093, 3143), alb = is(232, 296) || is(3093, 3143);
  return (
    <>
      <BahayTsuper f={f} night={night} wall={['#E8C49C', '#DCB488']} curtain="#4F9A6A" month={f > 4000 ? 'HUNYO' : 'MAYO'}
        table={<group position={[0, TABLE_Y, -0.35]}>{alb ? <><PhotoAlbum pos={[0, 0.24, 0.05]} rot={[-0.3, 0.1, 0]} s={1.15} glow={keys(f, f < 400 ? [[232, 0.05], [290, 0.35]] : [[3093, 0.05], [3135, 0.35]])} /><TCyl r={0.05} h={0.12} pos={[0.45, 0.06, 0.05]} color="#5AA8D8" /><TBox size={[0.3, 0.04, 0.22]} pos={[-0.5, 0.02, 0]} color="#C8A878" /></> : <><TCyl r={0.05} h={0.12} pos={[0.45, 0.06, 0]} color="#5AA8D8" /></>}</group>} />
      {is(545, 711) && <PhoneBig f={f} />}
      {is(908, 990) && <A c={JOMAR} p={[0, 0, 0.35]} f={f} b={[{ f: 908, a: 'read', ex: 'sad' }, { f: 950, a: 'read', ex: 'embarrassed' }]} hand={OldPh} />}
      {is(1876, 2310) && <>
        <A c={NANAY} p={[-0.62, 0, 0.35]} r={0.4} f={f} t={1.3} v={v} b={[{ f: 1876, a: 'idle', ex: 'happy' }, { f: 1918, a: 'give', ex: 'happy' }, { f: 2068, a: 'give', ex: 'beam', say: 2156 }, { f: 2160, a: 'give', ex: 'worried' }, { f: 2262, a: 'idle', ex: 'sad' }]} hand={AlbumH} />
        <A c={JNEW} p={[0.68, 0, 0.35]} r={-0.35} f={f} v={v} b={[{ f: 1876, a: 'proud', ex: 'proud' }, { f: 1930, a: 'idle', ex: 'confused' }, { f: 2158, a: 'palm-out', ex: 'embarrassed' }, { f: 2186, a: 'palm-out', ex: 'embarrassed', say: 2308 }]} />
      </>}
      {is(4653, 4786) && <>
        <A c={NANAY} p={[-0.62, 0, 0.35]} r={0.35} f={f} t={1.3} b={[{ f: 4653, a: 'idle', ex: 'happy' }, { f: 4700, a: 'pat', ex: 'beam' }]} />
        <A c={JOMAR} p={[0.55, 0, 0.35]} r={-0.15} f={f} b={[{ f: 4653, a: 'thinking', ex: 'thinking' }, { f: 4692, a: 'give', ex: 'happy' }, { f: 4745, a: 'give', ex: 'teary' }]} hand={<PhotoAlbum pos={[-0.2, -0.02, 0.14]} s={0.95} glow={keys(f, [[4692, 0], [4730, 0.4]])} />} />
      </>}
    </>
  );
};

const MallW: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b), sh = SHOP.shoes, po = SHOP.polo, focus = is(1610, 1674) ? sh : f >= 1674 ? po : 0;
  return (
    <>
      <Mall f={f} focus={focus} />
      {f < 1470 && <A c={SELLER} p={[0.75, 0, -1.3]} r={-0.15} f={f} t={0.9} v={v} b={[{ f: 990, a: 'wave', ex: 'happy' }, { f: 1100, a: 'present', ex: 'beam', say: 1276 }, { f: 1165, a: 'point-up', ex: 'excited', say: 1276 }, { f: 1246, a: 'present', ex: 'smug', say: 1276 }, { f: 1280, a: 'idle', ex: 'smug' }]} />}
      {is(990, 1100) && <><Person {...JOMAR} pos={[-2.6, 0, 1.5]} path={(q: number) => [keys(q, [[990, -2.4], [1060, -0.35]], lin), 0, 1.5]} rotY={f < 1060 ? PI / 2 : 0.35} frame={f} track={{ beats: [{ f: 0, a: 'walk', ex: 'neutral' }, { f: 1060, a: 'excited', ex: 'excited' }] as any }} />
        <A c={CAST.nena} p={[2.6, 0, 1.6]} r={-0.5} f={f} t={1.7} b={[{ f: 0, a: 'idle', ex: 'happy' }]} /></>}
      {is(1100, 1280) && <SmartPhone pos={[0.0, 1.14, -0.5]} rot={[0, PI + Math.sin(f * 0.05) * 0.5, 0]} s={1.9} />}
      {is(1280, 1368) && <>
        <TBox size={[0.34, 0.02, 0.44]} pos={[-0.45, 0.95, -0.55]} color="#FFFFFF" />
        <A c={JOMAR} p={[-0.45, 0, 0.55]} r={0.25} f={f} b={[{ f: 1280, a: 'sign', ex: 'excited' }, { f: 1320, a: 'hold-up', ex: 'beam' }]} hand={f >= 1320 ? NewPhUp : undefined} />
      </>}
      {is(1368, 1470) && <>
        <Sign text="KONTRATA" sub="P4,700 x 12 = ?" pos={[-0.62, 1.75, 0.3]} rot={[0, 0.1, -0.05]} w={0.95} h={0.62} bg="#FFFDF4" fg="#1E2A5A" border="#C8283E" size={0.42} />
        <A c={JOMAR} p={[0.3, 0, 1.0]} f={f} b={[{ f: 1368, a: 'read', ex: 'beam' }, { f: 1410, a: 'shrug', ex: 'happy' }]} hand={NewPh} /></>}
      {is(1470, 1566) && <A c={JOMAR} p={[0, 0, 1.2]} f={f} b={[{ f: 1470, a: 'read', ex: 'happy' }, { f: 1500, a: 'thinking', ex: 'thinking' }, { f: 1535, a: 'sigh', ex: 'embarrassed' }]} hand={NewPh} />}
      {is(1566, 1610) && <><TBox size={[1.3, 0.14, 0.7]} pos={[0, 0.07, 1.4]} color="#A8744A" /><Shoe old pos={[-0.32, 0.14, 1.45]} rot={[0, 0.5, 0]} s={1.1} /><Shoe old pos={[-0.1, 0.14, 1.5]} rot={[0, 0.7, 0]} s={1.1} /><SmartPhone pos={[0.3, 0.33, 1.4]} rot={[-0.1, PI - 0.3, 0]} s={1.7} /><Glow pos={[0.3, 0.4, 1.3]} size={0.9} color="#C8D8FF" opacity={0.5} /></>}
      {is(1610, 1674) && <><A c={JOMAR} p={[sh - 0.3, 0, 0.9]} f={f} b={[{ f: 1610, a: 'excited', ex: 'excited' }, { f: 1630, a: 'hold-up', ex: 'beam' }]} hand={ShoeH} /><A c={CAST.jun} p={[sh + 1.0, 0, -0.9]} r={-0.4} f={f} t={2} b={[{ f: 0, a: 'cheer', ex: 'happy' }]} /></>}
      {is(1674, 1815) && <A c={JOMAR} p={[po, 0, 1.0]} f={f} b={[{ f: 1674, a: 'hold-up', ex: 'happy' }, { f: 1716, a: 'sigh', ex: 'sad' }, { f: 1760, a: 'shrug', ex: 'embarrassed' }]} hand={ShoeH} />}
      {is(1815, 1876) && <><A c={JNEW} p={[po, 0, 1.0]} f={f} b={[{ f: 1815, a: 'jump', ex: 'beam' }, { f: 1835, a: 'proud', ex: 'smug' }]} hand={NewPh} /><A c={CAST.bea} p={[po + 1.35, 0, -0.6]} r={-0.4} f={f} t={1.2} b={[{ f: 0, a: 'cheer', ex: 'happy' }]} /></>}
    </>
  );
};

const Party: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b), y2 = f >= 4786, quiet = is(154, 232) || is(2866, 3093), T = RTABLE_Y;
  const phoneAt = (k = 1): V3 => [0, T + 0.12 + (1 - k) * 0.35, 0.2];
  const g = (c: any, p: V3, r: number, t: number, b: any[], hand?: React.ReactNode) => <A c={c} p={p} r={r} f={f} t={t} v={v} b={b} hand={hand} />;
  return (
    <>
      <Reunion f={f} year={y2 ? 2 : 1} quiet={quiet} chair={is(2866, 3040)} clear={between(f, 4786, 5016) || between(f, 2915, 2970)} />
      {/* 0 · twelve months paid for three seconds of a look */}
      {is(0, 154) && <>
        <SmartPhone pos={phoneAt()} rot={[-0.08, PI, 0]} s={1.35} />
        {g(JNEW, [-0.55, 0, -0.85], 0.15, 0.3, [{ f: 0, a: 'present', ex: 'beam' }, { f: 100, a: 'idle', ex: 'smug' }, { f: 126, a: 'idle', ex: 'shocked' }])}
        {g(CARLO, [0.6, 0, -0.85], f < 122 ? -0.35 : 0.75, 1.2, [{ f: 0, a: 'idle', ex: 'neutral' }, { f: 80, a: 'examine', ex: 'neutral' }, { f: 122, a: 'idle', ex: 'deadpan' }])}
        {g(CAST.nena, [-1.95, 0, 0], 0.7, 2, [{ f: 0, a: 'laugh', ex: 'laughing' }])}{g(CAST.migs, [1.95, 0, 0], -0.6, 1.6, [{ f: 0, a: 'eat', ex: 'happy' }])}
      </>}
      {is(154, 232) && <>
        {g(JNEW, [0, 0, -0.85], 0, 0.3, [{ f: 154, a: 'facepalm', ex: 'sad' }])}{g(CARLO, [0.95, 0, -0.95], -0.2, 1.2, [{ f: 154, a: 'shrug', ex: 'sad' }])}{g(CAST.bea, [-0.95, 0, -0.95], 0.2, 2, [{ f: 154, a: 'look-up', ex: 'sad' }])}
      </>}
      {/* 2310 · the phone goes to the middle of the table */}
      {is(2310, 2502) && <>
        {f < 2355 ? null : <SmartPhone pos={phoneAt(clamp01((f - 2355) / 14))} rot={[-0.08, PI, 0]} s={1.35} />}{f >= 2431 && <Glow pos={[-0.035, T + 0.24, 0.27]} size={0.16 + Math.sin(f * 0.25) * 0.05} color="#FFFFFF" opacity={0.8} />}
        {g(JNEW, [0, 0, -0.85], 0, 0.3, [{ f: 2310, a: 'wave', ex: 'beam' }, { f: 2348, a: 'put-down', ex: 'smug' }, { f: 2400, a: 'proud', ex: 'proud' }], f < 2355 ? NewPh : undefined)}
        {g(CARLO, [1.0, 0, -0.95], -0.3, 1.2, [{ f: 2310, a: 'wave', ex: 'happy' }, { f: 2350, a: 'idle', ex: 'neutral' }])}{g(CAST.bea, [-1.0, 0, -0.95], 0.3, 2, [{ f: 2310, a: 'wave', ex: 'happy' }, { f: 2360, a: 'laugh', ex: 'laughing' }])}
        {g(CAST.nena, [-1.95, 0, 0.1], 0.7, 0.9, [{ f: 2310, a: 'laugh', ex: 'laughing' }])}{g(CAST.migs, [1.95, 0, 0.1], -0.6, 1.6, [{ f: 2310, a: 'eat', ex: 'happy' }])}
      </>}
      {/* 2502 · three seconds, then the soy sauce */}
      {is(2502, 2662) && <>
        <SmartPhone pos={phoneAt()} rot={[-0.08, PI, 0]} s={1.35} />
        {g(JNEW, [-0.5, 0, -0.85], 0.25, 0.3, [{ f: 2502, a: 'proud', ex: 'excited' }, { f: 2620, a: 'idle', ex: 'shocked' }])}
        {g(CARLO, [0.6, 0, -0.85], f < 2590 ? -0.4 : 0.05, 1.2, [{ f: 2502, a: 'idle', ex: 'neutral' }, { f: 2600, a: 'shrug', ex: 'neutral', say: 2660 }, { f: 2622, a: 'point', ex: 'happy', say: 2660 }])}
        {g(CAST.migs, [1.95, 0, 0.1], -0.6, 1.6, [{ f: 2502, a: 'eat', ex: 'happy' }])}{g(CAST.nena, [-1.95, 0, 0.1], 0.7, 0.9, [{ f: 2502, a: 'eat', ex: 'happy' }])}
      </>}
      {/* 2662 · who has the graduation picture? */}
      {is(2662, 2866) && <>
        {g(CAST.bea, [0, 0, -0.85], 0, 2, [{ f: 2662, a: 'idle', ex: 'thinking' }, { f: 2700, a: 'raise-hand', ex: 'happy' }, { f: 2735, a: 'shrug', ex: 'happy', say: 2862 }, { f: 2815, a: 'thinking', ex: 'teary', say: 2862 }])}
        {g(JNEW, [-0.98, 0, -0.95], 0.35, 0.3, [{ f: 2662, a: 'idle', ex: 'sad' }, { f: 2770, a: 'idle', ex: 'shocked' }])}{g(CARLO, [0.98, 0, -0.95], -0.35, 1.2, [{ f: 2662, a: 'eat', ex: 'happy' }, { f: 2760, a: 'idle', ex: 'thinking' }])}
        {g(CAST.nena, [-1.95, 0, 0.1], 0.7, 0.9, [{ f: 2662, a: 'idle', ex: 'happy' }])}{g(CAST.migs, [1.95, 0, 0.1], -0.6, 1.6, [{ f: 2662, a: 'idle', ex: 'confused' }])}
      </>}
      {is(2866, 3093) && <>
        {g(JNEW, [0, 0, -0.85], 0, 0.3, [{ f: 2866, a: 'idle', ex: 'sad' }, { f: 3040, a: 'sigh', ex: 'sad' }])}
        {f < 3040 && <>{g(CARLO, [0.98, 0, -0.95], -0.1, 1.2, [{ f: 2866, a: 'idle', ex: 'sad' }, { f: 2970, a: 'read', ex: 'worried' }, { f: 3006, a: 'shrug', ex: 'sad' }], f >= 2970 ? NewPh : undefined)}{g(CAST.bea, [-0.98, 0, -0.95], 0.1, 2, [{ f: 2866, a: 'idle', ex: 'teary' }, { f: 2970, a: 'read', ex: 'sad' }, { f: 3010, a: 'shrug', ex: 'sad' }], f >= 2970 ? OldPh : undefined)}
          {g(CAST.nena, [-1.95, 0, 0.1], 0.5, 0.9, [{ f: 2866, a: 'idle', ex: 'sad' }, { f: 3000, a: 'shrug', ex: 'sad' }])}{f < 2915 || f >= 2970 ? g(CAST.migs, [1.95, 0, 0.1], -0.4, 1.6, [{ f: 2866, a: 'idle', ex: 'sad' }, { f: 2995, a: 'shrug', ex: 'sad' }]) : null}</>}
      </>}
      {/* 4786 · next year: the old polo and the album */}
      {is(4786, 4957) && <>
        {g(JOMAR, [0, 0, 1.6], 0, 0.3, [{ f: 4786, a: 'idle', ex: 'happy' }, { f: 4826, a: 'wave', ex: 'beam' }, { f: 4866, a: 'proud', ex: 'happy' }])}
        {g(CARLO, [1.15, 0, -0.95], -0.2, 1.2, [{ f: 4786, a: 'wave', ex: 'happy' }])}{g(CAST.bea, [-1.1, 0, -0.95], 0.2, 2, [{ f: 4786, a: 'cheer', ex: 'happy' }])}
      </>}
      {is(4957, 5016) && <>{g(JOMAR, [0, 0, 1.4], 0, 0.3, [{ f: 4957, a: 'give', ex: 'beam' }], <PhotoAlbum pos={[-0.22, -0.02, 0.14]} s={1.05} glow={0.25} />)}{g(CAST.bea, [-1.1, 0, -0.95], 0.4, 2, [{ f: 4957, a: 'excited', ex: 'shocked' }])}{g(CARLO, [1.15, 0, -0.95], -0.4, 1.2, [{ f: 4957, a: 'idle', ex: 'shocked' }])}</>}
      {is(5016, 5107) && <>
        <PhotoAlbum open pos={[0, T + 0.2, 0.16]} rot={[-0.5, 0, 0]} s={1.15} glow={0.5} /><SmartPhone pos={[-1.15, T + 0.02, 0.36]} rot={[-PI / 2, 0, 0.5]} s={1.1} on={false} />
        {g(JOMAR, [0, 0, -0.85], 0, 0.3, [{ f: 5016, a: 'laugh', ex: 'happy' }])}{g(CARLO, [0.92, 0, -0.95], -0.3, 1.2, [{ f: 5016, a: 'point', ex: 'laughing' }])}{g(CAST.bea, [-0.92, 0, -0.95], 0.3, 2, [{ f: 5016, a: 'laugh', ex: 'teary' }])}
        {g(CAST.nena, [-1.85, 0, 0.0], 0.8, 0.9, [{ f: 5016, a: 'laugh', ex: 'laughing' }])}{g(CAST.migs, [1.85, 0, 0.0], -0.8, 1.6, [{ f: 5016, a: 'cheer', ex: 'laughing' }])}
      </>}
      {f >= 5107 && <>
        {f < 5166 ? <PhotoAlbum open pos={[0.2, T + 0.2, 0.16]} rot={[-0.5, 0, 0]} s={1.05} glow={0.5} /> : <PhotoAlbum pos={[0, T + 0.2, 0.12]} rot={[-0.3, 0, 0]} s={0.95} />}
        {g(CARLO, f < 5166 ? [0.2, 0, -0.85] : [0.62, 0, -0.8], f < 5166 ? 0 : -0.1, 1.2, [{ f: 5107, a: 'idle', ex: 'teary' }, { f: 5134, a: 'pat', ex: 'happy' }, { f: 5166, a: 'proud', ex: 'happy' }])}
        {f >= 5166 && g(JOMAR, [-0.55, 0, -0.8], 0.08, 0.3, [{ f: 5166, a: 'point-camera', ex: 'happy' }, { f: 5226, a: 'thinking', ex: 'happy' }])}
      </>}
    </>
  );
};

const Stage: React.FC<{ f: number; v?: number[] }> = ({ f, v }) => {
  const is = (a: number, b: number) => between(f, a, b), jx = is(3590, 3687) ? Math.sin((f - 3590) * 0.045) * 0.55 : 0;
  const many: [any, number, number, string, string][] = [[JNEW, 0, 0.8, '#FFF0C0', 'thinking'], [CARLO, 1.15, 0.1, '#FFC8D8', 'read'], [CAST.bea, -1.15, 0.1, '#C8E8FF', 'thinking'], [CAST.migs, -0.62, -1.1, '#D8FFC8', 'facepalm'], [CAST.nena, 0.68, -1.1, '#FFE0B0', 'read']];
  const spots: any[] = f < 3590 ? [[0, 0.7, 0.8]] : f < 3687 ? [[jx, 0.7, 1]] : f < 3823 ? many.map(([, x, z, c], i) => [x, z, clamp01((f - 3695 - i * 14) / 10), c]) : f < 3985 ? [[-0.66, 0.6, 1, '#FFF0C0'], [0.66, 0.6, 1, '#FFC8D8']] : f < 4076 ? [[-0.62, 0.6, 0.8], [0.62, 0.6, 0.8]] : f < 4163 ? [[0, 0.7, 0.9]] : f < 4280 ? [[0, 0.7, keys(f, [[4225, 1], [4250, 0.12]])]] : [[0, -0.3, 0.7]];
  const title = is(3474, 3548) ? 'PAG-AARAL' : is(3548, 3687) ? 'SPOTLIGHT EFFECT' : is(3985, 4076) ? 'UTANG PARA SA ISAT ISA' : is(4076, 4163) ? '3 TANONG' : is(4163, 4280) ? '1. BIBILHIN KO PA BA?' : is(4280, 4480) ? '2. MAGKANO LAHAT?' : undefined;
  return (
    <>
      <SpotStage f={f} spots={spots as any} title={title} bright={is(3590, 3823) ? 0.25 : is(4225, 4280) ? 0.2 : 0.7} />
      {is(3474, 3590) && <A c={CAST.ben} p={[0, 0, 0.7]} f={f} b={[{ f: 3474, a: 'present', ex: 'happy' }, { f: 3522, a: 'point-up', ex: 'excited' }, { f: 3551, a: 'point-up', ex: 'beam' }]} />}
      {is(3590, 3687) && <Person {...JNEW} pos={[0, 0, 0.7]} path={(q: number) => [Math.sin((q - 3590) * 0.045) * 0.55, 0, 0.7]} rotY={Math.cos((f - 3590) * 0.045) * 0.8} frame={f} track={{ beats: [{ f: 0, a: 'tiptoe', ex: 'nervous' }] as any }} />}
      {is(3687, 3823) && many.map(([c, x, z, , a], i) => <A key={i} c={c} p={[x, 0, z]} r={-x * 0.15} f={f} t={i * 0.7} b={[{ f: 3687, a, ex: ['thinking', 'worried', 'sad', 'tired', 'confused'][i] }]} hand={a === 'read' ? NewPh : undefined} />)}
      {is(3823, 3985) && <>
        <A c={JNEW} p={[-0.66, 0, 0.6]} r={0.25} f={f} b={[{ f: 3823, a: 'thinking', ex: 'nervous' }]} /><A c={CARLO} p={[0.66, 0, 0.6]} r={-0.25} f={f} t={1.2} b={[{ f: 3823, a: 'idle', ex: 'neutral' }, { f: 3900, a: 'thinking', ex: 'nervous' }]} />
        <Thought pos={[-0.7, 2.2, 0.5]} k={clamp01((f - 3830) / 9)} text="CARLO?" sub="Ano iniisip ni" dx={0.1} f={f} /><Thought pos={[0.7, 2.28, 0.5]} k={clamp01((f - 3905) / 9)} text="JOMAR?" sub="Ano iniisip ni" dx={0.1} f={f + 30} />
      </>}
      {is(3985, 4076) && <><A c={JNEW} p={[-0.62, 0, 0.6]} r={0.3} f={f} b={[{ f: 3985, a: 'give', ex: 'sad' }, { f: 4035, a: 'shrug', ex: 'embarrassed' }]} hand={Cash} /><A c={CARLO} p={[0.62, 0, 0.6]} r={-0.3} f={f} t={1.2} b={[{ f: 3985, a: 'give', ex: 'sad' }, { f: 4035, a: 'shrug', ex: 'embarrassed' }]} hand={Cash} /></>}
      {is(4076, 4163) && <A c={JOMAR} p={[0, 0, 0.7]} f={f} b={[{ f: 4076, a: 'palm-out', ex: 'neutral' }, { f: 4116, a: 'point-camera', ex: 'happy' }]} />}
      {is(4163, 4280) && <><A c={JOMAR} p={[-0.3, 0, 0.7]} r={0.15} f={f} b={[{ f: 4163, a: 'thinking', ex: 'thinking' }, { f: 4236, a: 'shrug', ex: 'confused' }]} />{[[0.55, 0.75], [1.0, 0.4]].map(([x, z], i) => <group key={x}><TCyl r={0.2} h={0.8} pos={[x, 0.4, z]} color="#D8A83C" />{i ? <PoloOnHanger pos={[x, 1.2, z]} s={0.75} /> : <SmartPhone pos={[x, 1.02, z]} rot={[0, PI + Math.sin(f * 0.05) * 0.4, 0]} s={1.9} />}</group>)}</>}
      {is(4280, 4653) && <><Months f={f} at={4366} end={4460} />
        <A c={JOMAR} p={[f < 4366 ? 0 : -0.85, 0, 0.75]} r={0.12} f={f} b={[{ f: 4280, a: 'thinking', ex: 'thinking' }, { f: 4366, a: 'count', ex: 'worried' }, { f: 4484, a: 'shocked', ex: 'shocked' }, { f: 4546, a: 'horrified', ex: 'horrified' }]} /></>}
    </>
  );
};

const World: React.FC<WorldProps> = ({ f, voice }: any) => { const v = voice as number[] | undefined, p = place(f);
  return p === 'T' ? <Street f={f} v={v} /> : p === 'H' ? <Home f={f} v={v} /> : p === 'M' ? <MallW f={f} v={v} /> : p === 'R' ? <Party f={f} v={v} /> : <Stage f={f} v={v} />; };

const RED = '#D8302A', BLU = '#2E5AC8', GRN = '#1E8A4A', VIO = '#6A3AC8';
const TAGS: Tag[] = [
  [8, 74, RED, 'BINAYARAN NG', '12 BUWAN'], [85, 150, BLU, 'TINIGNAN NG', '3 SEGUNDO'],
  [1131, 1166, GRN, '', 'ZERO DOWN!'], [1172, 1244, BLU, 'KADA BUWAN', '₱4,700'], [1246, 1278, BLU, 'HULUGAN', '12 BUWAN'],
  [1330, 1366, RED, 'UTANG 1', 'CELLPHONE'], [1628, 1672, RED, 'UTANG 2', 'SAPATOS'], [1829, 1874, RED, 'UTANG 3', 'POLO'],
  [2546, 2560, BLU, '', '1'], [2560, 2576, BLU, '', '2'], [2576, 2600, RED, '', '3 SEGUNDO'],
  [4487, 4543, BLU, 'KADA BUWAN', '₱4,700'], [4546, 4650, RED, '₱4,700 x 12', '₱56,400'],
  [5200, 5400, VIO, '', 'PARA SA MATA NG IBA?'],
];
const Overlay: React.FC<WorldProps> = ({ f }) => <AbsoluteFill><Flash f={f} at={3428} /><Tags f={f} tags={TAGS} /></AbsoluteFill>;

const S = (f: number, pos: V3, target: V3, fov: number, to?: [V3, V3, number?], trans: Shot['trans'] = 'cut'): Shot =>
  ({ f, from: { pos, target, fov }, ...(to ? { to: { pos: to[0], target: to[1], fov: to[2] ?? fov } } : {}), trans });
const D: Shot['trans'] = 'dissolve', sh = SHOP.shoes, po = SHOP.polo;
const shots: Shot[] = [
  S(0, [0.2, 1.95, 3.7], [0, 1.05, -0.6], 54, [[0.05, 1.8, 3.1], [0, 1.05, -0.6]]), S(76, [0.0, 1.35, 2.5], [0.3, 1.12, -0.8], 50, [[0.15, 1.35, 2.2], [0.4, 1.15, -0.8]]),
  S(154, [0, 1.95, 3.7], [0, 1.05, -0.8], 54, [[0, 1.85, 3.3], [0, 1.05, -0.8]]), S(232, [0.35, 1.5, 1.6], [0, 0.95, -0.35], 48, [[0.1, 1.25, 0.95], [0, 0.95, -0.35]], D),
  S(296, [RIDE[2] - 4.0, 1.7, 7.2], [RIDE[2] + 0.1, 1.0, 4.2], 50, [[RIDE[3] - 3.7, 1.5, 6.9], [RIDE[3] + 0.1, 1.0, 4.2]]),
  S(358, [0.5, 1.45, 7.2], [0.2, 1.05, 4.2], 50, [[0.35, 1.4, 6.7], [0.25, 1.1, 4.2]]), S(424, [0.15, 1.4, 6.6], [0.3, 1.2, 4.3], 44, [[0.25, 1.35, 6.3], [0.3, 1.2, 4.3]]), S(500, [0.5, 1.5, 7.1], [0.25, 1.1, 4.2], 50),
  S(545, [0.02, 1.3, 2.35], [0, 1.27, 1.25], 48, [[0, 1.3, 2.2], [0, 1.29, 1.25]]),
  S(711, [0.8, 1.7, 9.4], [0.3, 1.0, 3.2], 54, [[0.4, 1.5, 8.6], [0.2, 1.05, 3.6]], D), S(822, [-0.2, 1.45, 7.4], [-0.25, 1.2, 4.3], 48, [[-0.3, 1.4, 6.9], [-0.32, 1.22, 4.3]]),
  S(908, [0.4, 1.5, 3.4], [0, 1.1, 0.3], 50, [[0.2, 1.4, 2.8], [0, 1.15, 0.3]], D),
  S(990, [0.3, 1.9, 7.6], [0, 1.6, 0], 56, [[0.1, 1.7, 6.0], [0, 1.4, 0]], D), S(1100, [0.2, 1.55, 2.4], [0.45, 1.3, -1.1], 52, [[0.3, 1.5, 1.9], [0.5, 1.3, -1.1]]),
  S(1280, [0.3, 1.7, 4.6], [-0.05, 1.15, 0.2], 54, [[0.15, 1.55, 4.0], [-0.1, 1.15, 0.2]]), S(1368, [-0.1, 1.5, 5.0], [-0.1, 1.2, 0.8], 52, [[-0.1, 1.45, 4.7], [-0.1, 1.22, 0.8]]),
  S(1470, [0.2, 1.5, 4.2], [0, 1.1, 1.1], 50, [[0.05, 1.45, 3.9], [0, 1.1, 1.1]]), S(1566, [0.15, 0.95, 3.35], [0.0, 0.3, 1.4], 46, [[0.05, 0.85, 3.1], [0, 0.3, 1.4]]),
  S(1610, [sh + 0.2, 1.7, 5.2], [sh + 0.05, 1.15, 0.3], 54, [[sh + 0.1, 1.6, 4.7], [sh, 1.2, 0.3]]), S(1674, [po + 0.1, 1.5, 4.3], [po, 1.15, 0.9], 50, [[po, 1.45, 3.9], [po, 1.15, 0.9]]), S(1750, [po + 0.05, 1.2, 3.2], [po, 1.0, 0.9], 46, [[po, 1.15, 2.9], [po, 1.0, 0.9]]),
  S(1815, [po + 0.2, 1.4, 5.0], [po + 0.15, 1.2, 0.4], 54, [[po + 0.1, 1.35, 4.6], [po + 0.1, 1.2, 0.4]]),
  S(1876, [0.4, 1.6, 4.6], [0.05, 1.1, 0.3], 54, [[0.2, 1.5, 4.2], [0.05, 1.12, 0.3]], D), S(1966, [-0.05, 1.3, 2.5], [-0.35, 1.05, 0.45], 46, [[-0.15, 1.2, 2.1], [-0.32, 1.02, 0.5]]), S(2068, [-0.1, 1.45, 2.9], [-0.55, 1.2, 0.35], 48), 
  S(2158, [0.3, 1.45, 3.0], [0.62, 1.2, 0.35], 48, [[0.35, 1.4, 2.7], [0.65, 1.2, 0.35]]), S(2262, [0.1, 1.5, 4.4], [0.05, 1.12, 0.3], 52),
  S(2310, [0.3, 2.4, 6.0], [0, 1.1, -0.6], 58, [[0.1, 2.0, 4.2], [0, 1.05, -0.6]], D), S(2405, [0.3, 1.15, 1.6], [0.02, 0.98, 0.1], 46, [[0.1, 1.05, 1.3], [0.02, 0.98, 0.1]]),
  S(2502, [0.1, 1.5, 3.3], [0.05, 1.12, -0.8], 52, [[0.25, 1.4, 2.4], [0.4, 1.18, -0.8]]), S(2600, [0.3, 1.8, 2.9], [0.1, 1.05, -0.7], 54), 
  S(2662, [0.2, 2.2, 4.6], [0, 1.05, -0.6], 56, [[0.1, 2.0, 3.9], [0, 1.05, -0.6]]), S(2735, [0.1, 1.45, 2.6], [0, 1.18, -0.8], 50, [[0, 1.42, 2.1], [0, 1.2, -0.8]]),
  S(2866, [0, 2.1, 4.3], [0, 1.05, -0.6], 56, [[0, 2.0, 4.0], [0, 1.05, -0.6]]), S(2915, [1.7, 1.25, 3.6], [2.15, 0.75, 1.0], 48, [[1.8, 1.15, 3.1], [2.18, 0.75, 1.0]]), S(2970, [0.1, 2.0, 4.0], [0, 1.05, -0.6], 56),
  S(3040, [0.15, 1.4, 2.2], [0, 1.15, -0.8], 48, [[0.05, 1.35, 1.8], [0, 1.15, -0.8]]), S(3093, [0.3, 1.4, 1.5], [0, 0.95, -0.35], 48, [[0.05, 1.2, 0.85], [0, 0.96, -0.35]], D),
  S(3143, [0.4, 1.9, 10.4], [-0.2, 1.2, 3.4], 54, [[0.1, 1.6, 9.2], [-0.1, 1.15, 3.6]], D), S(3236, [0.4, 1.45, 7.2], [-0.35, 1.15, 4.1], 50), S(3290, [0.3, 1.45, 7.0], [0.7, 1.2, 4.1], 48, [[0.45, 1.4, 6.6], [0.72, 1.22, 4.1]]), S(3374, [0.1, 1.5, 8.6], [0.05, 1.12, 4.0], 52),
  S(3428, [0.2, 1.6, 9.0], [0.1, 1.15, 3.4], 54, [[0.1, 1.55, 8.6], [0.1, 1.15, 3.4]], 'flash'),
  S(3474, [0.2, 1.6, 5.6], [0, 1.35, 0], 56, [[0, 1.5, 4.7], [0, 1.4, 0]], D), S(3590, [0, 1.9, 5.6], [0, 1.3, 0.4], 56, [[0, 1.7, 5.0], [0, 1.3, 0.4]]), S(3687, [0.2, 2.1, 6.5], [0, 1.25, 0], 56, [[0, 1.9, 6.0], [0, 1.2, 0]]),
  S(3823, [0, 1.6, 5.9], [0, 1.4, 0.5], 56, [[0, 1.55, 5.5], [0, 1.4, 0.5]]), S(3985, [0, 1.6, 5.0], [0, 1.3, 0.2], 56, [[0, 1.5, 4.6], [0, 1.35, 0.2]]),
  S(4076, [0.2, 1.5, 4.8], [0, 1.35, 0.3], 56, [[0, 1.5, 4.3], [0, 1.35, 0.3]], D), S(4163, [0, 1.6, 5.0], [0.15, 1.3, 0.3], 56, [[0, 1.55, 4.6], [0.15, 1.3, 0.3]]),
  S(4280, [0, 1.5, 4.6], [0, 1.35, 0.3], 56, [[0, 1.5, 4.3], [0, 1.35, 0.3]]), S(4366, [0, 1.7, 5.4], [0, 1.25, 0], 56, [[0, 1.5, 4.9], [0, 1.25, 0]]), S(4546, [-0.12, 1.5, 5.9], [-0.05, 1.25, 0.2], 56, [[-0.12, 1.4, 5.5], [-0.05, 1.25, 0.2]]),
  S(4653, [0.4, 1.6, 4.4], [0, 1.12, 0.3], 54, [[0.2, 1.45, 3.7], [0.05, 1.15, 0.3]], D),
  S(4786, [0.3, 2.0, 6.4], [0, 1.25, 0], 56, [[0.1, 1.7, 5.6], [0, 1.15, 0.3]], D), S(4866, [0.2, 1.2, 5.3], [0, 0.95, 1.5], 50, [[0.1, 1.15, 5.0], [0, 0.95, 1.5]]), S(4957, [0.2, 1.5, 4.5], [0, 1.15, 1.2], 50, [[0.05, 1.4, 4.0], [0, 1.15, 1.2]]),
  S(5016, [0.4, 2.3, 4.2], [0, 1.0, -0.4], 56, [[0.1, 2.1, 3.4], [0, 1.0, -0.3]], D), S(5107, [0.3, 1.75, 2.6], [0.2, 1.05, -0.5], 50, [[0.2, 1.65, 2.3], [0.2, 1.06, -0.5]], D), S(5166, [0, 1.85, 3.3], [0.02, 1.08, -0.7], 54, [[0, 1.75, 2.7], [0.02, 1.1, -0.7]]),
];

const film: FilmDef = {
  frames: 5320,
  voice: 'jomar-voice.wav',
  // no subtitles (user, 2026-12-24)
  mouth: 'jomar-mouth.json',
  sfx: 'jomar-sfx.wav',
  shots, World, overlay: Overlay,
};
export default film;
