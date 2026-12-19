/** Classroom — a Filipino public-school classroom by day (phone kit, carlo 2026-12-20).
 *  Floor 7 × 8 m, origin = room middle. Blackboard wall at z -3.5 (faces +z), window wall at x -3.2 (sun comes in from the left),
 *  door + bulletin board on the right wall x 3.2, back wall z 4.5 with cubbies. Ceiling 3.2 with two fans and tube lights.
 *  Desks in 3 rows × 3 (tops y 0.7) at x -1.6 / 0 / 1.6, z -1.2 / 0.3 / 1.8; aisles at x ±0.8. Kids stand in the aisles.
 *  `emptyDesk`: the desk at (0, 0.3) is tidied away (chair tucked in): Carlo's seat. Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { CeilingFan, WallClock, Calendar, PottedPlant } from '../style/decor';
import { SkyDome } from '../style/exterior';

type V3 = [number, number, number];
export const DESKS: V3[] = [-1.2, 0.3, 1.8].flatMap((z) => [-1.6, 0, 1.6].map((x) => [x, 0, z] as V3));

const Desk: React.FC<{ pos: V3; color?: string; chairOut?: boolean; books?: boolean }> = ({ pos, color = '#B8834E', chairOut = true, books = true }) => (
  <group position={pos}>
    <TBox size={[0.9, 0.05, 0.5]} pos={[0, 0.7, 0]} color={color} />
    <TBox size={[0.86, 0.12, 0.45]} pos={[0, 0.61, -0.01]} color="#6A5A4A" />
    {[[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].map(([x, z], i) => <TCyl key={i} r={0.02} h={0.68} pos={[x, 0.34, z]} color="#4A5058" />)}
    {/* the chair behind the desk (toward +z) */}
    <group position={[0, 0, chairOut ? 0.55 : 0.32]}>
      <TBox size={[0.42, 0.04, 0.38]} pos={[0, 0.44, 0]} color="#2E6FB8" />
      <TBox size={[0.42, 0.32, 0.03]} pos={[0, 0.66, 0.19]} color="#2E6FB8" />
      {[[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]].map(([x, z], i) => <TCyl key={i} r={0.015} h={0.44} pos={[x, 0.22, z]} color="#4A5058" />)}
    </group>
    {books && <>
      <TBox size={[0.22, 0.04, 0.3]} pos={[-0.2, 0.745, 0]} rot={[0, 0.2, 0]} color="#C8302A" />
      <TBox size={[0.2, 0.035, 0.28]} pos={[-0.2, 0.78, 0.01]} rot={[0, 0.1, 0]} color="#2E8C5A" />
      <TCyl r={0.01} h={0.16} pos={[0.2, 0.735, 0.05]} rot={[0, 0, Math.PI / 2]} color="#F2C230" />
    </>}
  </group>
);

export const Classroom: React.FC<{ f: number; emptyDesk?: boolean; light?: 'day' | 'noon' }> = ({ f, emptyDesk }) => (
  <>
    <SkyDome time="day" f={f} />
    <fog attach="fog" args={['#E8EEF2', 14, 40]} />
    <Lights keyColor="#FFF0D2" keyPos={[-6, 5, 1]} keyI={3.0} fill="#B8D0F0" fillI={1.1} amb={0.38} shadowBox={6} target={[0, 0.8, 0.5]} />
    {/* floor tiles, walls (cream upper, green wainscot), ceiling */}
    <Floor kind="tiles" a="#D8CFC0" b="#C2B8A6" size={[6.4, 8]} repeat={[8, 10]} pos={[0, 0.002, 0.5]} />
    <Wall kind="stone" a="#F2E6C8" b="#E8DABA" size={[6.4, 3.2]} pos={[0, 1.6, -3.5]} repeat={[3, 2]} />
    <TBox size={[6.4, 1.0, 0.04]} pos={[0, 0.5, -3.47]} color="#4E9A6A" outline={0} />
    <Wall kind="stone" a="#F2E6C8" b="#E8DABA" size={[6.4, 3.2]} pos={[0, 1.6, 4.5]} rotY={Math.PI} repeat={[3, 2]} />
    <TBox size={[6.4, 1.0, 0.04]} pos={[0, 0.5, 4.47]} color="#4E9A6A" outline={0} />
    <TBox size={[6.4, 0.06, 8]} pos={[0, 3.2, 0.5]} color="#F4F0E6" outline={0} />
    {/* blackboard + chalk ledge + teacher's table + flag + sign */}
    <TBox size={[3.4, 1.3, 0.06]} pos={[0, 1.75, -3.44]} color="#2E4A3A" />
    <TBox size={[3.5, 0.06, 0.1]} pos={[0, 1.07, -3.4]} color="#8A5A3C" />
    <Sign text="MAGANDANG UMAGA, BAITANG 6!" pos={[0, 2.1, -3.4]} w={2.6} h={0.3} bg="#2E4A3A" fg="#F4F0E6" border="#2E4A3A" size={0.6} />
    <Sign text="Bawal ang pang-aapi" pos={[0, 1.55, -3.4]} w={1.8} h={0.22} bg="#2E4A3A" fg="#F2D36A" border="#2E4A3A" size={0.6} />
    <TBox size={[1.3, 0.75, 0.6]} pos={[1.9, 0.38, -2.7]} color="#7A4E32" />
    <TBox size={[0.3, 0.05, 0.22]} pos={[1.7, 0.78, -2.7]} color="#2E8C5A" />
    <WallClock pos={[-2.2, 2.6, -3.45]} r={0.18} hour={12} minute={5} />
    <Calendar pos={[2.6, 1.9, -3.46]} month="DISYEMBRE" crossed={18} />
    {/* window wall (left): openings with grilles, the schoolyard and sky behind, sunbeams */}
    {[-2.2, -0.6, 1.0, 2.6].map((z) => (
      <group key={z}>
        <TBox size={[0.08, 1.2, 0.12]} pos={[-3.2, 1.75, z - 0.6]} color="#E8DABA" />
        {[0, 1, 2, 3].map((k) => <TCyl key={k} r={0.012} h={1.2} pos={[-3.18, 1.75, z - 0.45 + k * 0.3]} color="#3A6A5A" outline={0} />)}
      </group>
    ))}
    <TBox size={[0.1, 1.15, 8]} pos={[-3.2, 0.57, 0.5]} color="#F2E6C8" />
    <TBox size={[0.1, 0.85, 8]} pos={[-3.2, 2.78, 0.5]} color="#F2E6C8" />
    <TBox size={[0.06, 1.0, 8]} pos={[-3.17, 0.5, 0.5]} color="#4E9A6A" outline={0} />
    <TBox size={[12, 0.02, 12]} pos={[-9.5, -0.02, 0.5]} color="#7FB060" outline={0} />
    {[[-6, -1], [-7.5, 2.5], [-5.2, 4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><TCyl r={0.15} h={2.4} pos={[0, 1.2, 0]} color="#7A5A3A" /><TSphere r={1.3} pos={[0, 2.9, 0]} color={i % 2 ? '#4E9A3A' : '#5FB046'} /></group>)}
    {/* right wall: door (open, the hallway lit behind), bulletin board */}
    <Wall kind="stone" a="#F2E6C8" b="#E8DABA" size={[8, 3.2]} pos={[3.2, 1.6, 0.5]} rotY={-Math.PI / 2} repeat={[3, 2]} />
    <TBox size={[0.04, 1.0, 8]} pos={[3.17, 0.5, 0.5]} color="#4E9A6A" outline={0} />
    <TBox size={[0.08, 2.1, 1.0]} pos={[3.15, 1.05, 3.4]} color="#3A2A20" outline={0} />
    <TBox size={[0.06, 2.0, 0.9]} pos={[3.0, 1.0, 3.95]} rot={[0, 0.9, 0]} color="#8A5A3C" />
    <TBox size={[0.05, 1.1, 1.8]} pos={[3.15, 1.75, -1.2]} color="#B8834E" />
    {['#F2C230', '#E85A5A', '#5AA8E8', '#FFFFFF', '#8AD05A'].map((c, i) => <TBox key={i} size={[0.02, 0.3, 0.3]} pos={[3.11, 1.6 + (i % 2) * 0.35, -1.85 + i * 0.32]} rot={[0.1 * (i - 2), 0, 0]} color={c} outline={0} />)}
    <Sign text="MGA GAWA NAMIN" pos={[3.11, 2.2, -1.2]} rot={[0, -Math.PI / 2, 0]} w={1.2} h={0.2} bg="#F2C230" fg="#2A2420" border="#2A2420" size={0.6} />
    {/* back wall cubbies with bags */}
    {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-2.25 + i * 0.9, 0.9, 4.3]}><TBox size={[0.85, 0.6, 0.35]} color="#8A5A3C" /><TBox size={[0.4, 0.4, 0.2]} pos={[0, 0, -0.1]} color={['#C8302A', '#2E6FB8', '#F2C230', '#8C5AD6', '#2E8C5A', '#F08A2C'][i]} /></group>)}
    <PottedPlant pos={[-2.8, 0, -3.0]} s={1.1} f={f} />
    <PottedPlant pos={[2.8, 0, 4.0]} s={0.9} f={f} />
    {/* desks */}
    {DESKS.map((p, i) => <Desk key={i} pos={p} color={i % 2 ? '#B8834E' : '#C8925A'} chairOut={!(emptyDesk && i === 4)} books={!(emptyDesk && i === 4)} />)}
    {/* fans, tube lights */}
    <CeilingFan pos={[-1.0, 3.18, -0.5]} f={f} />
    <CeilingFan pos={[1.0, 3.18, 2.0]} f={f + 13} />
    {[[-1.5, -1.8], [1.5, -1.8], [-1.5, 2.6], [1.5, 2.6]].map(([x, z], i) => <group key={i}><TBox size={[0.1, 0.05, 1.2]} pos={[x, 3.14, z]} color="#FFFFF0" emissive="#FFFFE8" emissiveIntensity={1.5} outline={0} /><Glow pos={[x, 3.1, z]} size={0.8} color="#FFFFF0" opacity={0.3} /></group>)}
    <pointLight position={[0, 2.8, 0.5]} color="#FFF6E0" intensity={6} distance={8} />
  </>
);
