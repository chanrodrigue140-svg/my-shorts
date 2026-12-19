/** Tindahan — a Filipino sari-sari store on a sunny street at noon (phone kit).
 *  Store front at z -1.5 facing +z: painted wall, grilled window with a counter at y 1.0, shelves of goods inside, hanging sachet strips,
 *  hand-painted sign. The counter top is at y 0.91 (a kid can reach it). The store keeper stands inside around (0, 0, -2.1); buyers stand at the counter around z -0.9 or on the sidewalk.
 *  Street to +z, neighbour houses left and right, electric post + wires, plants, hard noon sun with patterned grille shadows. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';

const GOODS = ['#E84A3C', '#F2C230', '#3C8FE8', '#47B05A', '#F08A2C', '#D63C8C', '#FFFFFF', '#8C5AD6'];

const Shelf: React.FC<{ y: number; seed: number }> = ({ y, seed }) => (
  <group position={[0, y, -2.75]}>
    <TBox size={[2.6, 0.04, 0.4]} color="#8A5A3C" />
    {Array.from({ length: 13 }, (_, i) => {
      const c = GOODS[(i * 3 + seed) % GOODS.length], tall = (i + seed) % 3 === 0;
      return tall
        ? <TCyl key={i} r={0.06} h={0.3} pos={[-1.2 + i * 0.2, 0.17, 0]} color={c} />
        : <TBox key={i} size={[0.15, 0.2, 0.14]} pos={[-1.2 + i * 0.2, 0.12, 0]} color={c} />;
    })}
  </group>
);

const House: React.FC<{ x: number; color: string; roof: string; rot?: number }> = ({ x, color, roof, rot = 0 }) => (
  <group position={[x, 0, -1.2]} rotation={[0, rot, 0]}>
    <TBox size={[3.0, 2.8, 0.3]} pos={[0, 1.4, 0]} color={color} />
    <TBox size={[3.4, 0.25, 1.4]} pos={[0, 3.0, 0.4]} rot={[0.25, 0, 0]} color={roof} />
    <TBox size={[0.9, 0.9, 0.05]} pos={[-0.6, 1.7, 0.17]} color="#26324A" outline={0} />
    {[0, 1, 2, 3, 4].map((i) => <TBox key={i} size={[0.9, 0.03, 0.06]} pos={[-0.6, 1.3 + i * 0.2, 0.2]} color="#E8E2D2" />)}
    <TBox size={[0.8, 2.0, 0.06]} pos={[0.8, 1.0, 0.17]} color="#7A4E32" />
    <TCyl r={0.04} h={0.06} pos={[1.05, 1.0, 0.22]} rot={[Math.PI / 2, 0, 0]} color="#E0C060" />
  </group>
);

export const Tindahan: React.FC<{ f: number; owner?: string }> = ({ f, owner = 'Aling Mila' }) => (
  <>
    {/* never a plain sky: clouds, far hills, a second row of houses and trees above the roofline, more wires */}
    <SkyDome time="day" f={f} />
    <mesh position={[-6, 0, -30]}><coneGeometry args={[16, 7, 5]} /><meshStandardMaterial color="#6E86A8" roughness={1} /></mesh>
    <mesh position={[12, 0, -34]}><coneGeometry args={[13, 5, 5]} /><meshStandardMaterial color="#7E94B4" roughness={1} /></mesh>
    <NeighborHouse pos={[-1.5, 0, -7]} w={4.2} h={3.8} color="#D8C0A0" roof="#8A3A30" seed={4} />
    <NeighborHouse pos={[4.0, 0, -8]} w={3.6} h={3.4} color="#C8E0C8" roof="#4A6A8A" seed={5} />
    <NeighborHouse pos={[-6.5, 0, -6]} w={3.4} h={3.2} color="#F0D088" roof="#9A4A3A" seed={6} />
    <Tree pos={[1.8, 0, -4.2]} f={f} s={1.15} seed={9} />
    <Tree pos={[-4.6, 0, -3.8]} f={f} s={0.95} seed={11} leaf="#5FA846" />
    <PowerPost pos={[-2.6, 0, -3.0]} span={12} />
    <fog attach="fog" args={['#CFE6F4', 14, 40]} />
    <Lights keyColor="#FFF1D6" keyPos={[2.5, 7, 4]} keyI={3.6} fill="#8FB8F0" fillI={1.0} amb={0.3} shadowBox={7} target={[0, 0.8, -0.5]} />

    {/* street, sidewalk, curb */}
    <Floor kind="stone" a="#8E8B86" b="#7C7974" size={[30, 30]} repeat={[14, 14]} />
    <TBox size={[14, 0.12, 2.6]} pos={[0, 0.06, -0.2]} color="#C9C2B4" round={0.02} />
    <TBox size={[14, 0.14, 0.15]} pos={[0, 0.07, 1.1]} color="#E6E0D2" round={0.02} />

    {/* the store: yellow wall, window opening with green grille, counter, sign */}
    {/* the front wall is built AROUND the window opening (x -0.9..0.9, y 0.86..2.15) so the shop and its keeper show through the grille */}
    <Wall kind="stone" a="#F0C64A" b="#E3B63A" size={[0.8, 3.0]} pos={[-1.3, 1.5, -1.5]} repeat={[1, 2]} />
    <Wall kind="stone" a="#F0C64A" b="#E3B63A" size={[0.8, 3.0]} pos={[1.3, 1.5, -1.5]} repeat={[1, 2]} />
    <Wall kind="stone" a="#F0C64A" b="#E3B63A" size={[1.8, 0.86]} pos={[0, 0.43, -1.5]} repeat={[1, 1]} />
    <Wall kind="stone" a="#F0C64A" b="#E3B63A" size={[1.8, 0.85]} pos={[0, 2.575, -1.5]} repeat={[1, 1]} />
    <TBox size={[2.0, 0.1, 0.5]} pos={[0, 0.86, -1.3]} color="#2F8C5A" />
    <TBox size={[2.0, 0.08, 0.12]} pos={[0, 2.15, -1.4]} color="#2F8C5A" />
    {Array.from({ length: 11 }, (_, i) => <TCyl key={i} r={0.018} h={1.25} pos={[-0.9 + i * 0.18, 1.52, -1.38]} color="#2F8C5A" />)}
    <Sign text="BAWAL UTANG" pos={[0.62, 1.12, -1.34]} w={0.42} h={0.16} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.55} />
    <Sign text="SARI-SARI STORE" sub={`Tindahan ni ${owner}`} pos={[0, 2.55, -1.42]} w={2.6} h={0.6} bg="#E84A3C" fg="#FFF6DC" border="#7A1E16" size={0.42} />
    {/* inside: back wall, shelves of goods, sachet strips, a bulb */}
    <Wall kind="planks" a="#B08458" b="#9A7048" size={[3.2, 3.0]} pos={[0, 1.5, -3.0]} repeat={[3, 2]} />
    <Floor kind="tiles" a="#D9CDB6" b="#C4B79C" size={[3.2, 1.5]} repeat={[3, 2]} pos={[0, 0.005, -2.25]} />
    {[-1.6, 1.6].map((x) => <TBox key={x} size={[0.1, 3.0, 1.5]} pos={[x, 1.5, -2.25]} color="#E3B63A" />)}
    <TBox size={[3.3, 0.1, 1.6]} pos={[0, 3.0, -2.25]} color="#D9CDB6" outline={0} />
    <Shelf y={1.25} seed={0} />
    <Shelf y={1.7} seed={3} />
    <Shelf y={2.15} seed={5} />
    {[-0.7, -0.45, 0.45, 0.7].map((x, i) => (
      <group key={x} position={[x, 2.05, -1.62]}>
        {Array.from({ length: 6 }, (_, j) => <TBox key={j} size={[0.12, 0.14, 0.02]} pos={[0, -j * 0.15, 0]} rot={[0, 0, Math.sin(f / 20 + i + j) * 0.05]} color={GOODS[(i + j) % GOODS.length]} outline={0} />)}
      </group>
    ))}
    <TSphere r={0.07} pos={[0, 2.75, -2.2]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={2} />
    <pointLight position={[0, 2.6, -2.2]} color="#FFD08A" intensity={4} distance={3} />
    <Glow pos={[0, 2.75, -2.15]} size={0.5} color="#FFE0A0" opacity={0.5} />

    {/* neighbours, gate, plants, electric post + wires */}
    <House x={-3.4} color="#E8A0B0" roof="#B24A3A" />
    <House x={3.4} color="#9CC8E0" roof="#3E5C8A" />
    {[-1.95, 1.95].map((x) => <TBox key={x} size={[0.3, 3.1, 0.35]} pos={[x, 1.55, -1.45]} color="#D8D0C0" />)}
    {[[-1.5, 0.35], [1.45, 0.3], [-2.4, 0.5]].map(([x, s], i) => (
      <group key={i} position={[x, 0.12, -1.05]}>
        <TCyl r={0.16 * s / 0.35} r2={0.12 * s / 0.35} h={0.3} pos={[0, 0.15, 0]} color="#B5603A" />
        {[0, 1, 2, 3, 4].map((k) => <TSphere key={k} r={0.18 * s / 0.35} pos={[Math.cos(k * 1.3) * 0.12, 0.45 + (k % 3) * 0.14, Math.sin(k * 1.3) * 0.08]} scale={[1, 1.3, 0.7]} color={k % 2 ? '#3E8A3A' : '#5DB24A'} />)}
      </group>
    ))}
    <TCyl r={0.09} r2={0.11} h={7} pos={[2.4, 3.5, 1.0]} color="#9A968E" />
    <TBox size={[1.2, 0.08, 0.08]} pos={[2.4, 6.5, 1.0]} color="#6E6A64" />
    {[-0.4, 0, 0.4].map((z) => <TBox key={z} size={[16, 0.02, 0.02]} pos={[-5.5, 6.35 - Math.abs(z) * 0.3, 1.0 + z]} rot={[0, 0, 0.02]} color="#222" outline={0} />)}
  </>
);
