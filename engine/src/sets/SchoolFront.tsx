/** SchoolFront — the front courtyard of a big Filipino school by day (phone kit, janitor 2026-12-21).
 *  Origin = courtyard middle. The 2-storey school building at z -4.2 (faces +z) with a covered entrance (x -0.9..0.9) and the
 *  school name sign over it; flagpole at (-3.2, 0, -2.4); concrete courtyard z -4..3.4 with planters, benches, a garden;
 *  the front fence at z 3.6 with the gate open at x -1.1..1.1; the street (asphalt) z 4.2..7.6, houses across it.
 *  `SchoolCar`: a black luxury car; drive it along x on the street at z 5.2 (stops at the gate around x 0).
 *  People act in the courtyard around z -1..2. Brings its own light. */
import React from 'react';
import { Lights, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { PottedPlant, WallClock } from '../style/decor';

type V3 = [number, number, number];

const Win: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <TBox size={[1.0, 0.9, 0.06]} color="#2A3A4A" />
    <TBox size={[0.9, 0.8, 0.04]} pos={[0, 0, 0.03]} color="#8EC4E0" emissive="#6AA0C0" emissiveIntensity={0.15} outline={0} />
    <TBox size={[0.04, 0.8, 0.05]} pos={[0, 0, 0.05]} color="#E8E4D8" outline={0} />
    {[0.2, -0.05, -0.3].map((y) => <TBox key={y} size={[0.9, 0.02, 0.05]} pos={[0, y, 0.06]} color="#3A5A4A" outline={0} />)}
    <TBox size={[1.1, 0.06, 0.16]} pos={[0, -0.48, 0.06]} color="#E8E4D8" />
  </group>
);

const Bench: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <TBox size={[1.4, 0.06, 0.4]} pos={[0, 0.45, 0]} color="#B8834E" />
    <TBox size={[1.4, 0.3, 0.05]} pos={[0, 0.7, -0.18]} color="#A8733E" />
    {[-0.6, 0.6].map((x) => <TBox key={x} size={[0.08, 0.45, 0.36]} pos={[x, 0.22, 0]} color="#5A5E66" />)}
  </group>
);

/** a black luxury car (faces +x): long body, dark glass, chrome grille, headlights, rims */
export const SchoolCar: React.FC<{ pos: V3; rotY?: number; door?: number; f?: number; color?: string }> = ({ pos, rotY = 0, door = 0, color = '#16181E' }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <TBox size={[4.4, 0.55, 1.75]} pos={[0, 0.5, 0]} color={color} />
    <TBox size={[2.3, 0.5, 1.6]} pos={[-0.2, 1.0, 0]} color={color} />
    <TBox size={[2.2, 0.4, 1.62]} pos={[-0.2, 1.02, 0]} color="#2A3442" emissive="#0A1420" emissiveIntensity={0.2} outline={0} />
    <TBox size={[0.04, 0.42, 1.0]} pos={[2.21, 0.52, 0]} color="#C8CCD4" />
    {[-0.6, 0.6].map((z) => <group key={z}><TBox size={[0.06, 0.12, 0.3]} pos={[2.2, 0.6, z]} color="#FFFFF0" emissive="#FFFFE0" emissiveIntensity={1.2} outline={0} /><TBox size={[0.06, 0.1, 0.25]} pos={[-2.2, 0.62, z]} color="#C8202A" emissive="#A01010" emissiveIntensity={0.8} outline={0} /></group>)}
    {[[-1.4, 0.88], [1.4, 0.88], [-1.4, -0.88], [1.4, -0.88]].map(([x, z], i) => (
      <group key={i} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]}>
        <TCyl r={0.36} h={0.24} color="#101012" />
        <TCyl r={0.2} h={0.26} color="#B8BCC4" outline={0} />
      </group>
    ))}
    <TBox size={[4.42, 0.04, 1.77]} pos={[0, 0.66, 0]} color="#B8BCC4" outline={0} />
    {/* the rear door on the +z side swings open */}
    <group position={[-0.95, 0.75, 0.88]} rotation={[0, -door * 1.1, 0]}>
      <TBox size={[1.0, 0.95, 0.06]} pos={[0.5, 0, 0]} color={color === '#16181E' ? '#1A1C22' : color} />
    </group>
    <TBox size={[0.3, 0.12, 0.1]} pos={[2.18, 0.35, 0]} color="#F2F2EE" outline={0} />
  </group>
);

export const SchoolFront: React.FC<{ f: number; name?: string }> = ({ f, name = 'PAARALANG SAN ANTONIO' }) => (
  <>
    <SkyDome time="day" f={f} />
    <fog attach="fog" args={['#DDE8F0', 18, 48]} />
    <Lights keyColor="#FFF2D8" keyPos={[5, 8, 6]} keyI={2.9} fill="#BCD4F0" fillI={1.3} amb={0.5} shadowBox={9} target={[0, 0.8, 0.5]} rim="#FFE2B0" />
    {/* ground: courtyard tiles, grass strips, street, sidewalk */}
    <Floor kind="tiles" a="#D6D0C4" b="#C4BCAE" size={[16, 7.6]} repeat={[16, 8]} pos={[0, 0.002, -0.2]} />
    <TBox size={[40, 0.02, 40]} pos={[0, -0.02, 0]} color="#7FB060" outline={0} />
    <Floor kind="stone" a="#5A5C62" b="#4E5056" size={[40, 3.4]} repeat={[16, 2]} pos={[0, 0.004, 5.9]} />
    {[-6, -3, 0, 3, 6, 9, -9].map((x) => <TBox key={x} size={[1.0, 0.012, 0.1]} pos={[x, 0.012, 5.9]} color="#F2E6A0" outline={0} />)}
    <TBox size={[40, 0.12, 0.6]} pos={[0, 0.06, 3.9]} color="#B8B4AA" />
    {/* the school building: two floors, windows, covered entrance, name sign, clock */}
    <Wall kind="stone" a="#F2E2B8" b="#E6D4A4" size={[14, 6.4]} pos={[0, 3.2, -4.2]} repeat={[5, 3]} />
    <TBox size={[14, 1.0, 0.08]} pos={[0, 0.5, -4.16]} color="#2E7A4E" outline={0} />
    <TBox size={[14.4, 0.2, 0.5]} pos={[0, 3.2, -4.0]} color="#8A3A30" />
    <TBox size={[14.6, 0.3, 0.9]} pos={[0, 6.5, -3.9]} color="#8A3A30" />
    {[-5.5, -4, -2.5, 2.5, 4, 5.5].map((x) => <group key={x}><Win pos={[x, 1.8, -4.14]} /><Win pos={[x, 4.6, -4.14]} /></group>)}
    {[-1, 0, 1].map((x) => <Win key={x} pos={[x * 1.2, 4.6, -4.14]} />)}
    <TBox size={[2.0, 2.4, 0.06]} pos={[0, 1.2, -4.14]} color="#5A3A24" />
    <TBox size={[0.04, 2.3, 0.08]} pos={[0, 1.15, -4.1]} color="#3A2414" outline={0} />
    <TBox size={[2.8, 0.12, 1.6]} pos={[0, 2.75, -3.4]} color="#8A3A30" />
    {[-1.3, 1.3].map((x) => <TCyl key={x} r={0.08} h={2.7} pos={[x, 1.35, -2.7]} color="#F2F2EA" />)}
    <Sign text={name} pos={[0, 3.55, -4.0]} w={5.2} h={0.6} bg="#1E5A3A" fg="#F6E6A0" border="#C8A040" size={0.55} />
    <WallClock pos={[0, 5.6, -4.1]} r={0.35} hour={10} minute={0} />
    {[-3, 0, 3].map((x) => <TBox key={x} size={[0.1, 0.06, 0.1]} pos={[x, 3.0, -4.05]} color="#F2F2EA" outline={0} />)}
    {/* flagpole + flag (waves) */}
    <group position={[-3.2, 0, -2.4]}>
      <TBox size={[0.9, 0.3, 0.9]} pos={[0, 0.15, 0]} color="#C8C2B4" />
      <TCyl r={0.04} h={6} pos={[0, 3, 0]} color="#D8DCE0" />
      <TSphere r={0.07} pos={[0, 6.02, 0]} color="#E0C040" />
      {[0, 1, 2, 3].map((i) => <TBox key={i} size={[0.3, 0.6, 0.02]} pos={[0.17 + i * 0.3, 5.6 - i * 0.02, Math.sin(f / 7 + i) * 0.06]} rot={[0, Math.sin(f / 7 + i) * 0.25, 0]}
        color={i < 2 ? '#1E3C96' : '#C8202A'} outline={0} />)}
      <TBox size={[0.3, 0.6, 0.025]} pos={[0.17, 5.6, Math.sin(f / 7) * 0.06]} color="#F6F6F2" outline={0} />
    </group>
    {/* courtyard furniture: benches, planters, trash bins, a bulletin board, garden, trees */}
    <Bench pos={[-4.6, 0, 0.6]} rotY={Math.PI / 2} />
    <Bench pos={[4.6, 0, 0.2]} rotY={-Math.PI / 2} />
    {[-2.2, 2.2].map((x) => <group key={x}><TBox size={[1.2, 0.5, 0.7]} pos={[x, 0.25, -3.5]} color="#A89A86" /><PottedPlant pos={[x - 0.3, 0.5, -3.5]} s={1.1} f={f} /><PottedPlant pos={[x + 0.3, 0.5, -3.5]} s={0.9} f={f + 9} /></group>)}
    {[[-4.4, -1.6, '#2E7A4E'], [4.4, -2.0, '#2E6FB8'], [3.2, 3.0, '#C8A040']].map(([x, z, c], i) => <TCyl key={i} r={0.22} r2={0.18} h={0.7} pos={[x as number, 0.35, z as number]} color={c as string} />)}
    <group position={[5.6, 0, -2.6]} rotation={[0, -0.5, 0]}>
      <TBox size={[1.6, 1.1, 0.08]} pos={[0, 1.5, 0]} color="#B8834E" />
      {['#F2C230', '#E85A5A', '#5AA8E8', '#FFFFFF'].map((c, i) => <TBox key={i} size={[0.3, 0.35, 0.02]} pos={[-0.5 + i * 0.33, 1.55 + (i % 2) * 0.12, 0.05]} color={c} outline={0} />)}
      {[-0.7, 0.7].map((x) => <TCyl key={x} r={0.04} h={1.0} pos={[x, 0.5, 0]} color="#5A5E66" />)}
    </group>
    <Tree pos={[-6.2, 0, 1.6]} f={f} s={1.2} seed={4} />
    <Tree pos={[6.4, 0, 2.2]} f={f} s={1.1} seed={7} leaf="#5FA846" />
    <Tree pos={[-6.6, 0, -2.4]} f={f} s={0.95} seed={12} />
    {/* front fence + open gate */}
    {[-1, 1].map((k) => (
      <group key={k}>
        <TBox size={[7, 0.5, 0.2]} pos={[k * 4.6, 0.25, 3.6]} color="#E8E0CC" />
        {Array.from({ length: 22 }, (_, i) => <TCyl key={i} r={0.02} h={1.2} pos={[k * (1.3 + i * 0.3), 1.1, 3.6]} color="#2E5A3A" outline={0} />)}
        <TBox size={[6.9, 0.05, 0.05]} pos={[k * 4.6, 1.65, 3.6]} color="#2E5A3A" outline={0} />
        <TBox size={[0.35, 2.0, 0.35]} pos={[k * 1.2, 1.0, 3.6]} color="#E8E0CC" />
        <group position={[k * 1.15, 0, 3.6]} rotation={[0, k * 1.2, 0]}>
          {Array.from({ length: 6 }, (_, i) => <TCyl key={i} r={0.02} h={1.6} pos={[-k * (0.12 + i * 0.17), 0.85, 0]} color="#2E5A3A" outline={0} />)}
          <TBox size={[1.05, 0.05, 0.05]} pos={[-k * 0.52, 1.6, 0]} color="#2E5A3A" outline={0} />
          <TBox size={[1.05, 0.05, 0.05]} pos={[-k * 0.52, 0.15, 0]} color="#2E5A3A" outline={0} />
        </group>
      </group>
    ))}
    {/* across the street */}
    <NeighborHouse pos={[-4.0, 0, 10]} rotY={Math.PI} w={4.2} h={3.6} color="#E8D0B0" roof="#7A3A2A" seed={8} f={f} />
    <NeighborHouse pos={[1.5, 0, 10.5]} rotY={Math.PI} w={3.8} h={3.4} color="#B8D0E8" roof="#8A4A3A" seed={2} f={f} />
    <NeighborHouse pos={[6.5, 0, 10]} rotY={Math.PI} w={4.0} h={3.8} color="#D8E8C0" roof="#4A6A8A" seed={5} f={f} />
    <PowerPost pos={[-3.0, 0, 7.9]} span={12} />
    <Tree pos={[4.0, 0, 8.4]} f={f} s={0.9} seed={21} />
  </>
);
