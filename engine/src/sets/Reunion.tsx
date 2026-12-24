/** Reunion — a function room set for a class reunion at night (phone kit, jomar 2026-12-24). Room 9 × 8 m, back wall z -3, open at +z.
 *  The long table: centre (0, 0, 0), 3.0 × 1.0, top y RTABLE_Y; food is kept clear of the middle (x -0.35..0.35, z -0.1..0.45).
 *  Guests stand behind it at z -0.95 (x -0.8, 0.8), at its ends (x ±1.95, z 0.1) and in a second row at z -1.8.
 *  Banner, balloons, string lights, videoke, buffet, windows onto the night. `chair` puts the empty chair with flowers for the teacher at the right. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome, NeighborHouse } from '../style/exterior';
import { PottedPlant, WallClock, CeilingFan } from '../style/decor';

const PI = Math.PI;
type V3 = [number, number, number];
export const RTABLE_Y = 0.76;
const BC = ['#E8304A', '#F2C230', '#2E6FD0', '#22A67A', '#B04AD8'];
const Plate: React.FC<{ pos: V3; food?: number }> = ({ pos, food = 0 }) => <group position={pos}><TCyl r={0.13} r2={0.09} h={0.025} pos={[0, 0.013, 0]} color="#F6F4EE" />{food === 1 && [0, 1, 2, 3, 4].map((i) => <TCyl key={i} r={0.02} h={0.15} pos={[-0.03 + i * 0.016, 0.04 + (i % 2) * 0.02, -0.03 + i * 0.016]} rot={[Math.PI / 2, 0, i * 0.6]} color="#B8743A" />)}{food === 2 && <TSphere r={0.08} pos={[0, 0.03, 0]} scale={[1, 0.6, 1]} color="#FFFDF4" />}{food === 3 && Array.from({ length: 7 }, (_, i) => <TBox key={i} size={[0.14, 0.012, 0.014]} pos={[Math.sin(i) * 0.03, 0.035 + i * 0.006, Math.cos(i * 2) * 0.03]} rot={[0, i * 0.9, 0]} color="#E8B85A" outline={0} round={0} />)}</group>;

export const Reunion: React.FC<{ f: number; batch?: string; year?: number; chair?: boolean; /** hide the empty chairs on the near side */ clear?: boolean; quiet?: boolean }> = ({ f, year = 1, chair, clear, quiet }) => (
  <>
    <SkyDome time="night" f={f} />
    <Lights keyColor={quiet ? '#C8D0F0' : '#FFE0B0'} keyPos={[2.2, 5, 5.5]} keyI={quiet ? 1.7 : 2.2} fill={quiet ? '#6A7AB0' : '#A890C8'} fillI={1.05} amb={0.45} shadowBox={5.5} target={[0, 0.8, -0.2]} rim="#FFC890" />
    <NeighborHouse pos={[-3, 0, -9]} w={4} h={3.4} color="#A8A0C0" roof="#4A3A5A" seed={4} f={f} night /><NeighborHouse pos={[3.2, 0, -9]} w={4} h={3.2} color="#B8A890" roof="#5A3A3A" seed={6} f={f} night />
    <Floor kind="parquet" a="#A87048" b="#946040" size={[9.2, 9]} repeat={[6, 6]} pos={[0, 0, 0.8]} />
    {/* back wall: wainscot below, warm wall above, two windows */}
    <Wall kind="wallpaper" a="#E8B870" b="#DCA860" size={[9.2, 2.5]} pos={[0, 2.35, -3]} repeat={[8, 2]} /><Wall kind="planks" a="#7A4A30" b="#6A3E28" size={[9.2, 1.1]} pos={[0, 0.55, -2.99]} repeat={[9, 1]} /><TBox size={[9.2, 0.09, 0.1]} pos={[0, 1.12, -2.95]} color="#5A3420" />
    {[-1, 1].map((s) => <Wall key={s} kind="wallpaper" a="#DCA860" b="#D09C54" size={[8, 3.6]} pos={[s * 4.6, 1.8, 0.8]} rotY={-s * Math.PI / 2} repeat={[7, 3]} />)}
    {[-3.3, 3.3].map((x) => <group key={x} position={[x, 2.0, -2.95]}><TBox size={[1.3, 1.3, 0.08]} color="#5A3420" /><TBox size={[1.14, 1.14, 0.06]} pos={[0, 0, 0.02]} color="#24386A" emissive="#1A2A58" emissiveIntensity={0.5} outline={0} /><TBox size={[0.05, 1.14, 0.04]} pos={[0, 0, 0.06]} color="#5A3420" outline={0} />{[-1, 1].map((s) => <TBox key={s} size={[0.3, 1.5, 0.08]} pos={[s * 0.66, -0.02, 0.1]} color="#A8304A" round={0.03} />)}</group>)}
    <TBox size={[9.3, 0.1, 9]} pos={[0, 3.62, 0.8]} color="#F2E4C8" outline={0} /><CeilingFan pos={[0, 3.55, 1.2]} f={f} />
    {/* banner, balloons, bulbs */}
    <Sign text="REUNION" sub={year === 1 ? 'BATCH 2010' : 'BATCH 2010  •  MULI'} pos={[0, 2.62, -2.88]} w={3.3} h={0.86} bg={year === 1 ? '#C8283E' : '#1E6A9A'} fg="#FFF6DC" border="#F2C230" size={0.52} />
    {Array.from({ length: 12 }, (_, i) => { const s = i < 6 ? -1 : 1, k = i % 6; return <group key={i} position={[s * (1.95 + (k % 3) * 0.24), 2.3 + Math.floor(k / 2) * 0.27 + Math.sin(f * 0.04 + i) * 0.02, -2.6 + (k % 2) * 0.16]}><TSphere r={0.17} scale={[1, 1.18, 1]} color={BC[(i + year) % 5]} /><TCyl r={0.004} h={0.7} pos={[0, -0.52, 0]} color="#EEE" outline={0} /></group>; })}
    {Array.from({ length: 19 }, (_, i) => { const x = -4.4 + i * 0.49, y = 3.35 - Math.abs(Math.sin(i * 0.52)) * 0.24; return <group key={i}><TSphere r={0.045} pos={[x, y, -2.1]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={quiet ? 0.8 : 1.4 + Math.sin(f * 0.1 + i * 1.7) * 0.6} outline={0} />{i % 3 === 0 && <Glow pos={[x, y, -2.05]} size={0.5} color="#FFE0A0" opacity={quiet ? 0.25 : 0.5} />}</group>; })}
    <pointLight position={[0, 2.9, 0.6]} color="#FFD8A0" intensity={quiet ? 4 : 8} distance={7} />
    <WallClock pos={[2.35, 1.75, -2.9]} r={0.2} hour={8} minute={15} /><PottedPlant pos={[-4.0, 0, -2.3]} s={1.6} f={f} /><PottedPlant pos={[4.0, 0, -2.3]} s={1.6} f={f} />
    {/* buffet on the left, videoke on the right */}
    <group position={[-3.9, 0, -0.4]} rotation={[0, Math.PI / 2, 0]}><TBox size={[2.4, 0.85, 0.7]} pos={[0, 0.43, 0]} color="#F6F0E0" /><TBox size={[2.44, 0.2, 0.74]} pos={[0, 0.78, 0]} color="#C8283E" outline={0} />{[-0.8, 0, 0.8].map((x, i) => <group key={x}><TBox size={[0.6, 0.12, 0.42]} pos={[x, 0.94, 0]} color="#C9CED6" /><TBox size={[0.54, 0.05, 0.36]} pos={[x, 1.0, 0]} color={['#C87A3A', '#E8C870', '#8A3A22'][i]} outline={0} /></group>)}</group>
    <group position={[3.8, 0, -0.6]} rotation={[0, -1.1, 0]}><TBox size={[0.9, 1.5, 0.5]} pos={[0, 0.75, 0]} color="#2A2A3A" /><TBox size={[0.74, 0.5, 0.04]} pos={[0, 1.18, 0.26]} color="#4AB0F0" emissive="#3A90E0" emissiveIntensity={0.8} outline={0} />{[-0.22, 0.22].map((x) => <TCyl key={x} r={0.16} h={0.04} pos={[x, 0.5, 0.26]} rot={[Math.PI / 2, 0, 0]} color="#14141C" />)}<Sign text="VIDEOKE" pos={[0, 1.66, 0.1]} w={0.86} h={0.24} bg="#E8304A" fg="#FFF" border="#F2C230" size={0.7} /></group>
    {/* the table */}
    <TBox size={[3.0, 0.05, 1.0]} pos={[0, RTABLE_Y - 0.03, 0]} color="#F8F2E4" /><TBox size={[2.96, 0.36, 0.03]} pos={[0, 0.56, 0.485]} color="#F4ECDA" />{Array.from({ length: 9 }, (_, i) => <TBox key={i} size={[0.02, 0.34, 0.02]} pos={[-1.32 + i * 0.33, 0.55, 0.505]} color="#D8CCB0" outline={0} />)}
    <TBox size={[3.01, 0.012, 0.34]} pos={[0, RTABLE_Y + 0.002, -0.28]} color={year === 1 ? '#C8283E' : '#1E6A9A'} outline={0} round={0} />{[-1.35, 1.35].map((x) => [-0.38, 0.38].map((z) => <TBox key={`${x}${z}`} size={[0.07, 0.72, 0.07]} pos={[x, 0.36, z]} color="#6A4028" />))}
    <Plate pos={[-1.15, RTABLE_Y, 0.2]} food={1} /><Plate pos={[1.15, RTABLE_Y, 0.2]} food={3} /><Plate pos={[-0.68, RTABLE_Y, 0.27]} food={2} /><Plate pos={[0.72, RTABLE_Y, 0.27]} food={2} />
    {[-1.3, -0.5, 0.5, 1.3].map((x, i) => <TCyl key={x} r={0.045} r2={0.036} h={0.14} pos={[x, RTABLE_Y + 0.07, -0.1]} color={['#B85A2A', '#F0A03A', '#B85A2A', '#8AC8E8'][i]} opacity={0.9} />)}
    {/* the soy sauce */}
    <group position={[0.42, RTABLE_Y, 0.02]}><TCyl r={0.035} r2={0.042} h={0.16} pos={[0, 0.08, 0]} color="#3A1A10" /><TCyl r={0.018} h={0.05} pos={[0, 0.18, 0]} color="#E8304A" /><TBox size={[0.05, 0.06, 0.005]} pos={[0, 0.08, 0.041]} color="#F2D070" outline={0} /></group>
    {!clear && [-1.05, 0, 1.05].map((x, i) => <group key={x} position={[x, 0, 1.0]} rotation={[0, PI + (i - 1) * 0.12, 0]}><TBox size={[0.46, 0.06, 0.42]} pos={[0, 0.44, 0]} color="#A8304A" round={0.03} /><TBox size={[0.46, 0.34, 0.05]} pos={[0, 0.7, -0.2]} color="#8A5A3C" /><TBox size={[0.34, 0.2, 0.02]} pos={[0, 0.71, -0.235]} color="#A8304A" outline={0} />{[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.17], [0.19, 0.17]].map(([a, b], j) => <TBox key={j} size={[0.05, 0.44, 0.05]} pos={[a, 0.22, b]} color="#6A4028" />)}</group>)}
    {chair && <group position={[2.2, 0, 1.0]} rotation={[0, -0.5, 0]}><TBox size={[0.5, 0.06, 0.46]} pos={[0, 0.46, 0]} color="#8A5A3C" /><TBox size={[0.5, 0.6, 0.06]} pos={[0, 0.82, -0.21]} color="#8A5A3C" />{[[-0.21, -0.18], [0.21, -0.18], [-0.21, 0.18], [0.21, 0.18]].map(([x, z], i) => <TBox key={i} size={[0.05, 0.45, 0.05]} pos={[x, 0.22, z]} color="#6A4028" />)}{[0, 1, 2, 3].map((i) => <TSphere key={i} r={0.055} pos={[-0.09 + i * 0.06, 0.54 + (i % 2) * 0.04, 0.02]} color={['#FFFFFF', '#F6D0DC'][i % 2]} />)}<Glow pos={[0, 0.8, 0.1]} size={1.5} color="#FFE8C0" opacity={0.4} /></group>}
  </>
);
