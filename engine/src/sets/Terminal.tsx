/** Terminal — a barangay tricycle terminal on a long street (phone kit, tonyo 2026-12-23). The street runs along x.
 *  North side (z < 1.6, faces +z): the TODA waiting shed at x 0 (bench, posts, fascia sign, z -1.4..1.0), the talyer (open repair shop)
 *  at x 9, a sari-sari front at x -7, houses along the whole street. Asphalt z 1.6..8; south houses at z 12.5 facing -z.
 *  Park tricycles at z 2..3 with rotY ~0.4, stand people at z 3.5..4.5, camera z 7..9 looking -z. Drive along x at z 4.6 (x -34..34).
 *  time 'day' | 'dusk' | 'night' · `flood` = water height in metres · `stairs` = concrete steps at STAIRS going up to +x (0.3 m each) ·
 *  `board` = the blackboard at BOARD ('curve' draws the debt curve with `boardK` 0..1, 'ask' = the question). Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, TBox, TCyl, TSphere, TTorus, useCanvasTex } from '../style/toon';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { Banderitas } from '../style/props2';
import { WallClock, Calendar, PottedPlant } from '../style/decor';

type V3 = [number, number, number];
export const TALYER: V3 = [9, 0, 2.6];
export const STAIRS: V3 = [-16, 0, 3.2];
export const BOARD: V3 = [4.6, 0, 1.6];
export const PUMP: V3 = [-12.2, 0, 1.0];

const HC = ['#E8A0B0', '#9CC8E0', '#F0D088', '#B8D8A8', '#D8B8E8', '#F0B890', '#A8D8D0'], RC = ['#B24A3A', '#3E5C8A', '#8A4A3A', '#4A6A4A', '#6A4A8A'];

const drawBoard = (c: CanvasRenderingContext2D, W: number, H: number, kind: 'curve' | 'ask', k: number) => {
  c.fillStyle = '#23483A'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 30; i++) c.fillRect((i * 137) % W, (i * 71) % H, 160, 14);
  c.fillStyle = '#F6F4EA'; c.textAlign = 'center'; c.font = '900 64px Nunito, sans-serif';
  if (kind === 'ask') {
    c.fillStyle = '#FFE27A'; c.fillText('BAGO PUMINDOT', W / 2, 90);
    c.fillStyle = '#F6F4EA'; c.font = '900 56px Nunito, sans-serif';
    ['MAGKANO ANG', 'KABUUAN KUNG', 'HINDI AKO', 'MAKABAYAD', 'SA ORAS?'].forEach((t, i) => { if (k > i / 5) c.fillText(t, W / 2, 190 + i * 74); });
    return;
  }
  c.fillStyle = '#FFE27A'; c.fillText('COMPOUND', W / 2, 78); c.fillText('INTEREST', W / 2, 146);
  c.strokeStyle = '#F6F4EA'; c.lineWidth = 7; c.beginPath(); c.moveTo(70, 190); c.lineTo(70, H - 70); c.lineTo(W - 40, H - 70); c.stroke();
  const X = (m: number) => 80 + (m / 12) * (W - 160), Y = (v: number) => H - 74 - ((v - 6000) / 38000) * (H - 290);
  c.strokeStyle = '#FF6A5A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i <= 60 * k; i++) { const m = (i / 60) * 12, v = 8000 * Math.pow(1.15, m); if (i) c.lineTo(X(m), Y(v)); else c.moveTo(X(m), Y(v)); } c.stroke();
  c.font = '800 34px Nunito, sans-serif'; c.fillStyle = '#F6F4EA';
  ([[0, '8,000'], [6, '18,504'], [12, '42,800']] as [number, string][]).forEach(([m, t]) => { if (k >= m / 12) { c.textAlign = m === 12 ? 'right' : m ? 'right' : 'left'; c.fillText(t, X(m) + (m ? -14 : 6), Y(8000 * Math.pow(1.15, m)) - 20); } });
};
const Blackboard: React.FC<{ kind: 'curve' | 'ask'; k: number }> = ({ kind, k }) => {
  const tex = useCanvasTex(640, 580, (c) => drawBoard(c, 640, 580, kind, k), [kind, Math.round(k * 60)]);
  return (
    <group position={BOARD}>
      <TBox size={[2.36, 2.16, 0.08]} pos={[0, 1.65, -0.05]} color="#8A5A3C" />
      <mesh position={[0, 1.65, 0.0]}><planeGeometry args={[2.2, 2.0]} /><meshBasicMaterial map={tex} /></mesh>
      {[-0.95, 0.95].map((x) => <TBox key={x} size={[0.09, 2.6, 0.08]} pos={[x, 1.3, -0.12]} color="#6A4028" />)}
      <TBox size={[2.2, 0.05, 0.14]} pos={[0, 0.55, 0.05]} color="#6A4028" />
      {[-0.3, 0, 0.2].map((x, i) => <TCyl key={x} r={0.015} h={0.1} pos={[x, 0.6, 0.06]} rot={[0, 0, 1.5]} color={['#fff', '#FFE27A', '#FF8A7A'][i]} outline={0} />)}
    </group>
  );
};

export interface TerminalProps { f: number; time?: 'day' | 'dusk' | 'night'; focus?: V3; flood?: number; stairs?: boolean; board?: { kind: 'curve' | 'ask'; k: number }; storm?: boolean; title?: string; sub?: string }

export const Terminal: React.FC<TerminalProps> = ({ f, time = 'day', focus = [0, 0.8, 3], flood = 0, stairs, board, storm, title = 'TRICYCLE TERMINAL', sub = 'TODA  •  Pila po tayo' }) => {
  const N = time === 'night', D = time === 'dusk';
  return (
    <>
      <SkyDome time={time} f={f} />
      <fog attach="fog" args={[N ? '#1A2440' : storm ? '#7A7A90' : D ? '#F0C0A0' : '#CFE6F4', 18, 62]} />
      <Lights keyColor={N ? '#9AB4F0' : D ? '#FFC088' : '#FFF1D6'} keyPos={D ? [-6, 4, 5] : [3.5, 8, 6]} keyI={N ? 1.5 : D ? 2.6 : 3.3} fill={N ? '#5A74B8' : '#A8C4F0'} fillI={N ? 1.0 : 1.15} amb={0.4} shadowBox={8} target={focus} rim={D ? '#FFC890' : N ? '#8AA8F0' : undefined} />
      {/* ground: asphalt, sidewalks, paint, patches, puddle stains, manhole */}
      <Floor kind="grass" a="#7DA85A" b="#6E9A4E" size={[110, 70]} repeat={[40, 26]} pos={[0, -0.02, 0]} />
      <Floor kind="stone" a="#77736F" b="#6C6864" size={[100, 6.6]} repeat={[46, 3]} pos={[0, 0, 4.8]} />
      {[[-0.1, 3.4, 1], [10.6, 4, -1]].map(([z, d], i) => <group key={i}>
        <Floor kind="tiles" a="#CFC6B4" b="#BDB4A2" size={[100, d]} repeat={[70, 3]} pos={[0, 0.02, z]} />
        <TBox size={[100, 0.16, 0.16]} pos={[0, 0.05, i ? 8.5 : 1.65]} color="#E8E2D2" round={0.02} />
      </group>)}
      {Array.from({ length: 34 }, (_, i) => <TBox key={i} size={[1.3, 0.008, 0.1]} pos={[-49 + i * 3, 0.006, 4.9]} color="#EFE6C0" outline={0} cast={false} round={0} />)}
      {[[-3, 6.2, 1.1], [5.5, 3.4, 0.8], [-9, 5.6, 1.3], [13, 6.4, 1]].map(([x, z, s], i) => <mesh key={i} position={[x, 0.007, z]} rotation={[-Math.PI / 2, 0, i]} scale={[s, s * 0.6, 1]}><circleGeometry args={[0.8, 18]} /><meshStandardMaterial color="#514E4C" roughness={0.6} /></mesh>)}
      <TCyl r={0.36} h={0.02} pos={[3, 0.008, 6.4]} color="#4E4C4C" />
      {/* the row of houses, trees, posts along the whole street */}
      {[-39, -33, -27, -21, -1.5, 3.6, 15.5, 21.5, 27.5, 33.5, 39.5].map((x, i) => <NeighborHouse key={x} pos={[x, 0, -5.2 - (i % 2) * 0.6]} w={4.2} h={3.3 + (i % 3) * 0.4} color={HC[i % 7]} roof={RC[i % 5]} seed={i + 2} f={f} night={N} />)}
      {[-36, -29, -22, -15, -8, -1, 6, 13, 20, 27, 34].map((x, i) => <NeighborHouse key={x} pos={[x, 0, 14.5]} rotY={Math.PI} w={4.4} h={3.3 + (i % 2) * 0.5} color={HC[(i + 3) % 7]} roof={RC[(i + 2) % 5]} seed={i + 20} f={f} night={N} />)}
      {[[-24, -2.2], [-18.5, -4], [-4.3, -3.2], [5.9, -3.4], [13, -2.4], [24.5, -2.4], [-11, 11.6], [2.6, 11.6], [16.8, 11.6]].map(([x, z], i) => <Tree key={i} pos={[x, 0, z]} f={f} s={1 + (i % 3) * 0.15} seed={i + 3} leaf={i % 2 ? '#5FA846' : '#4E9A3A'} />)}
      <PowerPost pos={[-5.2, 0, 1.2]} span={14} /><PowerPost pos={[14, 0, 1.2]} span={14} />
      <mesh position={[-22, 0, -48]}><coneGeometry args={[22, 11, 6]} /><meshStandardMaterial color={N ? '#26365A' : '#7E9ABC'} roughness={1} /></mesh>
      <mesh position={[18, 0, -50]}><coneGeometry args={[26, 9, 6]} /><meshStandardMaterial color={N ? '#2A3A60' : '#8AA6C4'} roughness={1} /></mesh>
      <Banderitas from={[-5.2, 4.2, 1.2]} to={[4, 4.4, 9]} f={f} /><Banderitas from={[3, 3.6, 1]} to={[14, 4.4, 1.2]} f={f} />

      {/* ── the TODA shed ── */}
      <TBox size={[6.4, 0.12, 2.9]} pos={[0, 0.07, -0.3]} color="#C8BEA8" />
      {[-2.9, 2.9].map((x) => [-1.4, 0.9].map((z) => <group key={`${x}${z}`}><TCyl r={0.07} h={2.6} pos={[x, 1.4, z]} color="#2F8C5A" /><TBox size={[0.24, 0.2, 0.24]} pos={[x, 0.2, z]} color="#8A8478" /></group>))}
      <TBox size={[6.8, 0.09, 3.2]} pos={[0, 2.86, -0.3]} rot={[0.1, 0, 0]} color="#C8503A" />
      {Array.from({ length: 17 }, (_, i) => <TBox key={i} size={[0.04, 0.03, 3.2]} pos={[-3.2 + i * 0.4, 2.92, -0.3]} rot={[0.1, 0, 0]} color="#A03A2A" outline={0} />)}
      <Sign text={title} sub={sub} pos={[0, 2.5, 1.42]} w={4.6} h={0.62} bg="#1E5AA8" fg="#FFF6DC" border="#F2C230" size={0.46} />
      <TBox size={[6.2, 1.15, 0.12]} pos={[0, 0.65, -1.6]} color="#F0E2B8" /><TBox size={[6.2, 0.3, 0.13]} pos={[0, 0.28, -1.59]} color="#2F8C5A" outline={0} />
      <TBox size={[5.0, 0.08, 0.46]} pos={[0, 0.58, -1.2]} color="#9A6A44" />
      {[-2.2, 0, 2.2].map((x) => <TBox key={x} size={[0.1, 0.5, 0.4]} pos={[x, 0.32, -1.2]} color="#7A4E32" />)}
      <Sign text="PAMASAHE P15" pos={[-2.0, 1.55, -1.5]} w={0.95} h={0.42} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.5} />
      <WallClock pos={[2.2, 2.0, -1.5]} r={0.2} hour={N ? 9 : D ? 6 : 10} minute={10} />
      <Calendar pos={[1.4, 1.5, -1.5]} month="TODA" crossed={9} />
      <TCyl r={0.2} r2={0.17} h={0.55} pos={[2.55, 0.4, -0.7]} color="#3C6FD6" /><TCyl r={0.16} h={0.03} pos={[2.55, 0.69, -0.7]} color="#2A4A9A" />
      <PottedPlant pos={[-2.6, 0.13, -0.6]} s={1.1} f={f} /><PottedPlant pos={[-3.5, 0.03, 0.9]} s={1.3} f={f} /><PottedPlant pos={[3.6, 0.03, 0.8]} s={1.2} f={f} />
      {(N || D) && <><TSphere r={0.08} pos={[0, 2.5, -0.2]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={2} /><pointLight position={[0, 2.3, 0.4]} color="#FFD08A" intensity={9} distance={7} /><Glow pos={[0, 2.5, -0.1]} size={1.2} color="#FFE0A0" opacity={0.6} /></>}

      {/* ── the talyer: open front, tools, tyres, oil ── */}
      <group position={[9, 0, -0.6]}>
        <TBox size={[4.8, 3.1, 0.14]} pos={[0, 1.55, -1.7]} color="#8FA8B8" />
        {[-2.4, 2.4].map((x) => <TBox key={x} size={[0.14, 3.1, 3.2]} pos={[x, 1.55, -0.2]} color="#7E98A8" />)}
        <TBox size={[5.2, 0.12, 3.9]} pos={[0, 3.15, 0]} color="#5A6A78" />
        <Sign text="TALYER" sub="Ayos makina  •  Vulcanizing" pos={[0, 2.85, 1.98]} w={3.8} h={0.62} bg="#F2C230" fg="#1E1E22" border="#C8302A" size={0.5} />
        <mesh position={[0, 0.045, 0.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.8, 20]} /><meshStandardMaterial color="#3A3634" roughness={0.35} /></mesh>
        {[0, 1, 2].map((i) => <TTorus key={i} R={0.3} r={0.09} pos={[-1.8, 0.12 + i * 0.18, -1.1]} rot={[Math.PI / 2, 0, 0]} color="#2A2A2E" />)}
        <TTorus R={0.3} r={0.09} pos={[1.9, 1.9, -1.55]} color="#2A2A2E" /><TTorus R={0.3} r={0.09} pos={[1.1, 1.9, -1.55]} color="#2A2A2E" />
        <TBox size={[1.7, 0.08, 0.6]} pos={[0.9, 0.86, -1.25]} color="#8A5A3C" />{[0.15, 1.65].map((x) => <TBox key={x} size={[0.09, 0.84, 0.5]} pos={[x, 0.42, -1.25]} color="#6A4028" />)}
        <TBox size={[0.5, 0.26, 0.28]} pos={[0.6, 1.03, -1.25]} color="#D8302A" /><TCyl r={0.09} h={0.26} pos={[1.2, 1.03, -1.2]} color="#3A9A5A" />
        <TBox size={[1.7, 1.0, 0.05]} pos={[-0.9, 1.75, -1.6]} color="#C8A878" />
        {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} position={[-1.55 + i * 0.26, 1.78, -1.55]}><TBox size={[0.05, 0.4 + (i % 3) * 0.12, 0.03]} color="#9AA2AC" /><TBox size={[0.13, 0.09, 0.04]} pos={[0, 0.25, 0]} color={i % 2 ? '#9AA2AC' : '#D8302A'} /></group>)}
        <TSphere r={0.08} pos={[0, 2.95, 0.3]} color="#FFF6D8" emissive="#FFE8B0" emissiveIntensity={2} /><pointLight position={[0, 2.6, 0.8]} color="#FFE8C0" intensity={6} distance={5} />
      </group>

      {/* ── a sari-sari front ── */}
      <group position={[-8.2, 0, -1.2]}>
        <TBox size={[3.4, 2.9, 0.3]} pos={[0, 1.45, 0]} color="#F0A84A" /><TBox size={[1.9, 1.1, 0.1]} pos={[-0.3, 1.6, 0.14]} color="#4A2E22" />
        {[0, 1].map((r) => Array.from({ length: 9 }, (_, i) => <TBox key={`${r}${i}`} size={[0.15, 0.24, 0.08]} pos={[-1.1 + i * 0.2, 1.3 + r * 0.42, 0.2]} color={HC[(i + r * 2) % 7]} outline={0} />))}
        <TBox size={[2.1, 0.08, 0.4]} pos={[-0.3, 1.03, 0.3]} color="#8A5A3C" />
        <TBox size={[3.7, 0.06, 1.2]} pos={[0, 2.5, 0.65]} rot={[0.25, 0, 0]} color="#3E8A5A" />
        <Sign text="SARI-SARI" pos={[-0.3, 2.68, 0.3]} w={2.2} h={0.4} bg="#FFF6DC" fg="#C0302A" border="#2F8C5A" size={0.66} />
      </group>
      {/* ── the fuel pump ── */}
      <group position={PUMP}>
        <TBox size={[1.6, 0.14, 1.0]} pos={[0, 0.07, 0]} color="#D8D0C0" /><TBox size={[0.7, 1.45, 0.42]} pos={[0, 0.86, 0]} color="#E8E8EC" />
        <TBox size={[0.72, 0.3, 0.44]} pos={[0, 1.5, 0]} color="#D8302A" /><Sign text="GASOLINA" pos={[0, 1.92, 0]} w={1.2} h={0.34} bg="#D8302A" fg="#FFF" border="#FFF" size={0.66} />
        <TBox size={[0.44, 0.24, 0.02]} pos={[0, 1.18, 0.22]} color="#1E2A2A" outline={0} /><TTorus R={0.3} r={0.022} arc={Math.PI * 1.2} pos={[0.45, 0.7, 0.1]} rot={[0, 0, 1.7]} color="#222" />
      </group>

      {stairs && <group position={STAIRS}>
        {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} position={[i * 0.85, 0, 0]}>
          <TBox size={[0.86, 0.34 * (i + 1), 1.5]} pos={[0, 0.17 * (i + 1), 0]} color={i % 2 ? '#C8BEAA' : '#D8CEBA'} round={0.02} />
          <Sign text={`BUWAN ${i + 1}`} pos={[0, 0.34 * (i + 1) - 0.17, 0.73]} w={0.7} h={0.22} bg="#FFF6DC" fg="#1E3A6A" border="#1E5AA8" size={0.6} />
        </group>)}
      </group>}
      {board && <Blackboard {...board} />}
      {flood > 0 && <group>
        <mesh position={[0, flood, 3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[90, 30]} /><meshStandardMaterial color="#7A6A4A" roughness={0.18} metalness={0.1} transparent opacity={0.88} /></mesh>
        {Array.from({ length: 26 }, (_, i) => { const x = -9 + ((i * 3.7 + f * 0.03) % 18), z = 1.8 + ((i * 1.93) % 6); return <TBox key={i} size={[0.5 + (i % 3) * 0.3, 0.006, 0.03]} pos={[x, flood + 0.008 + Math.sin(f * 0.12 + i) * 0.004, z]} color="#B8A884" outline={0} cast={false} round={0} />; })}
        {[[1.7, 4.4, '#3C6FD6'], [-1.8, 3.6, '#E84A3C'], [2.6, 2.7, '#F2C230']].map(([x, z, c], i) => <TBox key={i} size={[0.3, 0.2, 0.24]} pos={[x as number, flood + Math.sin(f * 0.1 + i * 2) * 0.03, z as number]} rot={[Math.sin(f * 0.07 + i) * 0.2, i + f * 0.004, 0.2]} color={c as string} />)}
      </group>}
    </>
  );
};
