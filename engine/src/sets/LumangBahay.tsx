/** LumangBahay — Lola's old Filipino house (bahay na bato interior) by day or night (phone kit, ana 2026-12-22). Floor 10 × 10 m, origin = middle, ceiling 3.4.
 *  Back wall z -5 (faces +z): dark narra planks, capiz-shell windows (x -1..2) onto the garden and sky, the family ALTAR with a Santo Niño,
 *  candles and old photos at x 3.6, the old cabinet with drawers `CABINET` at (2.6, 0, -4.55) (the photo is hidden in it).
 *  The sala: old wooden sofa at (0.9, 0, -3.6) facing +z, the low narra table at (0.9, 0, -2.6); open floor for the action x -1.5..3, z -2..1.5.
 *  Lola's ROOM on the left behind a plank partition at x -2.2 (z -5..-0.4): her bed along the back, the side table with the lamp and the
 *  DIARY at `DIARY_TABLE` (-4.45, 0, -2.0) against the left wall, an aparador, a rosary; stand at (-3.7, 0, -2.0) to read.
 *  Front DOOR in the right wall x 5, centred at z 1.5 (1.1 wide), opening inward with `door` 0..1; outside: a porch, a street with houses.
 *  `night`: moon through the capiz, the lamps on, dark corners. Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere, useCanvasTex } from '../style/toon';
import { WallClock, Calendar, PottedPlant, FramedArt, Vase } from '../style/decor';
import { Sofa, WoodTable } from '../style/furniture';
import { Bed } from '../style/props2';
import { SkyDome, NeighborHouse, Tree } from '../style/exterior';

type V3 = [number, number, number];
export const CABINET: V3 = [2.6, 0, -4.55];
export const DIARY_TABLE: V3 = [-4.45, 0, -2.0];
export const DOOR: V3 = [5, 0, 1.5];

const WOOD = '#6A4028', DARK = '#4A2A18', PLANK_A = '#8A5A36', PLANK_B = '#76482A';

const Capiz: React.FC<{ pos: V3; w: number; h: number; night: boolean; open?: number }> = ({ pos, w, h, night }) => {
  const tex = useCanvasTex(256, 256, (c) => {
    c.fillStyle = night ? '#3A4A6A' : '#F4ECD8'; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = night ? (x + y) % 3 ? '#46587A' : '#526688' : (x + y) % 3 ? '#FAF4E2' : '#EFE4C8';
      c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
    }
  }, [night]);
  return (
    <group position={pos}>
      <TBox size={[w + 0.12, h + 0.12, 0.08]} color={DARK} />
      {[0, 1].map((i) => <group key={i} position={[(i - 0.5) * w / 2, 0, 0.05]}>
        <mesh><planeGeometry args={[w / 2 - 0.04, h - 0.04]} /><meshStandardMaterial map={tex} emissive={night ? '#203050' : '#FFF4D8'} emissiveIntensity={night ? 0.5 : 0.35} transparent opacity={0.92} /></mesh>
        {[1, 2, 3].map((k) => <TBox key={k} size={[w / 2 - 0.04, 0.02, 0.02]} pos={[0, -h / 2 + (k * h) / 4, 0.01]} color={DARK} outline={0} />)}
        <TBox size={[0.02, h - 0.04, 0.02]} pos={[0, 0, 0.01]} color={DARK} outline={0} />
      </group>)}
      <TBox size={[w + 0.3, 0.06, 0.18]} pos={[0, -h / 2 - 0.06, 0.06]} color={WOOD} />
    </group>
  );
};

const SantoNino: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <TCyl r={0.07} r2={0.1} h={0.3} pos={[0, 0.15, 0]} color="#C8302A" />
    <TSphere r={0.055} pos={[0, 0.36, 0]} color="#F0C8A0" />
    <TCyl r={0.06} r2={0.05} h={0.06} pos={[0, 0.44, 0]} color="#E8C46A" />
    <TSphere r={0.03} pos={[0.07, 0.24, 0.02]} color="#E8C46A" />
  </group>
);

const Candle: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => (
  <group position={pos}>
    <TCyl r={0.025} h={0.16} pos={[0, 0.08, 0]} color="#F4EEDC" />
    <TSphere r={0.016} pos={[0, 0.18 + Math.sin(f * 0.4 + pos[0] * 9) * 0.003, 0]} scale={[1, 1.6, 1]} color="#FFD070" emissive="#FFB040" emissiveIntensity={2} outline={0} />
    <Glow pos={[0, 0.2, 0.03]} size={0.35} color="#FFC060" opacity={0.6} />
  </group>
);

export const LumangBahay: React.FC<{ f: number; night?: boolean; door?: number; outside?: boolean; apShake?: number; apGlow?: boolean }> = ({ f, night = false, door = 0, outside = true, apShake = 0, apGlow = false }) => (
  <>
    {night
      ? <Lights keyColor="#9AB0E0" keyPos={[-3, 6, 4]} keyI={1.1} fill="#6A7AA8" fillI={0.7} amb={0.3} shadowBox={8} target={[-1, 0.8, -2]} rim="#FFC080" />
      : <Lights keyColor="#FFF0D6" keyPos={[4, 7, 5]} keyI={2.4} fill="#E8DCC8" fillI={1.3} amb={0.5} shadowBox={8} target={[0, 0.8, -2]} rim="#FFE0B0" />}
    {night && <>
      <pointLight position={[-4.2, 1.3, -1.6]} color="#FFC070" intensity={5} distance={5} />
      <pointLight position={[3.6, 1.6, -4.4]} color="#FFB050" intensity={2.5} distance={4} />
      <pointLight position={[0.9, 2.8, -1.5]} color="#FFD8A0" intensity={1.6} distance={6} />
    </>}
    {outside && <SkyDome time={night ? 'night' : 'day'} f={f} />}
    {/* floor: wide narra planks; ceiling with beams */}
    <Floor kind="parquet" a="#9A6440" b="#80502E" size={[10, 10]} repeat={[5, 5]} pos={[0, 0.002, 0]} />
    <TBox size={[10, 0.06, 10]} pos={[0, 3.4, 0]} color="#E8DCC4" outline={0} />
    {[-4, -2, 0, 2, 4].map((x) => <TBox key={x} size={[0.16, 0.2, 10]} pos={[x, 3.28, 0]} color={DARK} outline={0} />)}
    {/* walls: planks below, white plaster above (the old house look) */}
    <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[10, 3.4]} pos={[0, 1.7, -5]} repeat={[10, 2]} />
    <Wall kind="stone" a="#EEE6D4" b="#E2D8C2" size={[10, 3.4]} pos={[-5, 1.7, 0]} rotY={Math.PI / 2} repeat={[5, 2]} />
    <Wall kind="stone" a="#EEE6D4" b="#E2D8C2" size={[10, 3.4]} pos={[0, 1.7, 5]} rotY={Math.PI} repeat={[5, 2]} />
    <TBox size={[0.04, 1.0, 10]} pos={[-4.97, 0.5, 0]} color={PLANK_B} outline={0} />
    <TBox size={[10, 1.0, 0.04]} pos={[0, 0.5, 4.97]} color={PLANK_B} outline={0} />
    {/* right wall with the front door gap at z 0.95..2.05 */}
    {[[-2.0, 5.9], [3.5, 2.9]].map(([z, len], i) => <group key={i}>
      <Wall kind="stone" a="#EEE6D4" b="#E2D8C2" size={[len, 3.4]} pos={[5, 1.7, z]} rotY={-Math.PI / 2} repeat={[3, 2]} />
      <TBox size={[0.04, 1.0, len]} pos={[4.97, 0.5, z]} color={PLANK_B} outline={0} />
    </group>)}
    <TBox size={[0.2, 1.3, 1.1]} pos={[5, 2.75, 1.5]} color="#EEE6D4" />
    <TBox size={[0.24, 0.12, 1.34]} pos={[4.95, 2.12, 1.5]} color={DARK} />
    {[-1, 1].map((s) => <TBox key={s} size={[0.24, 2.1, 0.1]} pos={[4.95, 1.05, 1.5 + s * 0.6]} color={DARK} />)}
    {/* the door leaf: hinge at z 0.95, swings inward */}
    <group position={[4.95, 0, 0.95]} rotation={[0, -door * 1.6, 0]}>
      <group position={[0, 0, 0.55]}>
        <TBox size={[0.07, 2.06, 1.08]} pos={[0, 1.03, 0]} color="#7A4A2A" />
        {[0.55, 1.5].map((y) => <TBox key={y} size={[0.09, 0.6, 0.8]} pos={[0, y, 0]} color="#8A5A36" />)}
        <TSphere r={0.04} pos={[-0.07, 1.0, 0.4]} color="#C8A050" />
      </group>
    </group>
    {/* outside the door: porch, street, houses */}
    {outside && <group>
      <TBox size={[2.4, 0.12, 3.0]} pos={[6.2, -0.06, 1.5]} color="#A8A098" />
      <Floor kind="dirt" a="#8E8478" b="#7A7066" size={[14, 30]} repeat={[4, 8]} pos={[13, -0.1, 1.5]} />
      <NeighborHouse pos={[12, 0, -2.5]} rotY={-Math.PI / 2} color="#E8C8A0" roof="#A04A38" night={night} seed={2} f={f} />
      <NeighborHouse pos={[12.5, 0, 4.5]} rotY={-Math.PI / 2} color="#B8D8C8" roof="#6A4A3A" night={night} seed={5} f={f} />
      <Tree pos={[9, 0, -0.5]} f={f} s={1.1} />
      <Tree pos={[9.5, 0, 4.2]} f={f} s={0.9} seed={7} />
    </group>}
    {/* capiz windows on the back wall, garden green behind */}
    <Capiz pos={[-0.2, 1.75, -4.95]} w={1.3} h={1.4} night={night} />
    <Capiz pos={[1.6, 1.75, -4.95]} w={1.3} h={1.4} night={night} />
    <Capiz pos={[-4.95, 1.8, 2.2]} w={1.4} h={1.4} night={night} />
    {/* the altar: a shelf with Santo Niño, candles, flowers and the old family photos */}
    <group position={[3.8, 0, -4.75]}>
      <TBox size={[1.3, 0.9, 0.42]} pos={[0, 0.45, 0]} color={WOOD} />
      <TBox size={[1.4, 0.05, 0.48]} pos={[0, 0.92, 0]} color={DARK} />
      <TBox size={[1.3, 0.03, 0.43]} pos={[0, 0.955, 0]} color="#F4EEDC" outline={0} />
      <SantoNino pos={[0, 0.97, -0.05]} />
      <Candle pos={[-0.35, 0.97, 0.08]} f={f} /><Candle pos={[0.35, 0.97, 0.08]} f={f} />
      <Vase pos={[-0.55, 0.97, -0.05]} color="#E8E0D0" h={0.25} />
      <TSphere r={0.07} pos={[-0.55, 1.28, -0.05]} color="#E8463C" />
      <TSphere r={0.05} pos={[-0.5, 1.33, 0.0]} color="#F2C230" />
      <FramedArt pos={[-0.1, 1.75, 0.0]} size={[0.5, 0.38]} art="family" seed={3} frame="#3A2414" />
      <FramedArt pos={[0.5, 1.6, 0.0]} size={[0.3, 0.38]} art="graduate" seed={4} frame="#3A2414" />
      <FramedArt pos={[-0.55, 2.2, 0.0]} size={[0.32, 0.4]} art="family" seed={8} frame="#3A2414" />
    </group>
    {/* the old cabinet with drawers (the photo is hidden here) */}
    <group position={CABINET}>
      <TBox size={[1.0, 1.1, 0.5]} pos={[0, 0.55, 0]} color={WOOD} />
      {[0, 1, 2].map((k) => <group key={k}><TBox size={[0.9, 0.3, 0.02]} pos={[0, 0.22 + k * 0.34, 0.26]} color="#7A4A2A" /><TSphere r={0.025} pos={[0, 0.22 + k * 0.34, 0.28]} color="#C8A050" outline={0} /></group>)}
      <TBox size={[1.06, 0.04, 0.54]} pos={[0, 1.12, 0]} color={DARK} />
      <TBox size={[0.4, 0.04, 0.3]} pos={[0.2, 1.15, 0]} color="#F4EEDC" outline={0} />
      <Vase pos={[-0.25, 1.14, 0]} color="#2E6FB8" h={0.3} />
    </group>
    <WallClock pos={[2.6, 2.4, -4.96]} hour={night ? 9 : 10} minute={night ? 40 : 15} />
    <Calendar pos={[4.94, 1.7, -1.0]} rotY={-Math.PI / 2} />
    {/* the sala: old sofa, narra table with a doily, a rocking chair, plants */}
    <Sofa pos={[0.9, 0, -3.6]} color="#7A5A3A" cushion="#C8B898" w={2.0} />
    <WoodTable pos={[0.9, 0, -2.6]} size={[1.0, 0.55]} h={0.45} wood={WOOD} />
    <TCyl r={0.2} h={0.005} pos={[0.9, 0.47, -2.6]} color="#F4EEDC" outline={0} />
    <Vase pos={[0.9, 0.47, -2.6]} color="#C8302A" h={0.2} />
    <group position={[-1.3, 0, -3.8]} rotation={[0, 0.5, 0]}>
      <TBox size={[0.55, 0.06, 0.5]} pos={[0, 0.42, 0]} color={WOOD} />
      <TBox size={[0.55, 0.7, 0.06]} pos={[0, 0.8, -0.24]} rot={[-0.15, 0, 0]} color={WOOD} />
      {[-1, 1].map((s) => <TBox key={s} size={[0.04, 0.1, 0.9]} pos={[s * 0.27, 0.05, 0]} color={DARK} />)}
    </group>
    <PottedPlant pos={[-1.8, 0, -4.5]} s={1.2} f={f} leaf="#3E8A3A" />
    <PottedPlant pos={[4.5, 0, 4.4]} s={1.1} f={f} />
    <PottedPlant pos={[4.5, 0, -3.0]} s={0.9} f={f} leaf="#5AA84E" />
    {/* a dining corner at the front right: table, two chairs, a pitcher */}
    <WoodTable pos={[3.4, 0, 3.6]} size={[1.2, 0.8]} h={0.75} wood={WOOD} />
    <TCyl r={0.07} r2={0.09} h={0.22} pos={[3.2, 0.86, 3.6]} color="#C8E4F0" opacity={0.7} />
    {/* Lola's room: plank partition, bed, side table with lamp, aparador, rosary */}
    <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[4.6, 3.4]} pos={[-2.2, 1.7, -2.7]} rotY={Math.PI / 2} repeat={[5, 2]} />
    <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[4.6, 3.4]} pos={[-2.2, 1.7, -2.7]} rotY={-Math.PI / 2} repeat={[5, 2]} />
    <TBox size={[0.12, 3.4, 0.12]} pos={[-2.2, 1.7, -0.4]} color={DARK} />
    <Bed pos={[-3.6, 0, -4.0]} rotY={Math.PI / 2} blanket="#B85A7A" w={1.1} />
    <group position={DIARY_TABLE}>
      <TBox size={[0.5, 0.7, 0.45]} pos={[0, 0.35, 0]} color={WOOD} />
      <TBox size={[0.56, 0.04, 0.5]} pos={[0, 0.72, 0]} color={DARK} />
      <TCyl r={0.08} r2={0.1} h={0.3} pos={[-0.08, 0.89, -0.12]} color="#C8A050" />
      <TCyl r={0.16} r2={0.11} h={0.18} pos={[-0.08, 1.12, -0.12]} color="#F4E2B8" emissive={night ? '#FFD080' : '#000000'} emissiveIntensity={night ? 1.2 : 0} />
      {night && <Glow pos={[-0.08, 1.12, 0.0]} size={1.1} color="#FFC870" opacity={0.5} />}
      <TBox size={[0.06, 0.01, 0.2]} pos={[0.1, 0.745, 0.1]} color="#7A2A2A" outline={0} />
    </group>
    <group position={[-4.65 + apShake, 0, -0.9]} rotation={[0, 0, apShake * 2]}>
      {apGlow && <><mesh position={[0.325, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.02, 1.7]} /><meshBasicMaterial color="#FFE6A0" /></mesh><Glow pos={[0.45, 1.1, 0]} size={1.0} color="#FFD080" opacity={0.45} /></>}
      <TBox size={[0.6, 2.0, 1.0]} pos={[0, 1.0, 0]} color={WOOD} />
      <TBox size={[0.02, 1.7, 0.45]} pos={[0.31, 1.05, -0.23]} color="#7A4A2A" /><TBox size={[0.02, 1.7, 0.45]} pos={[0.31, 1.05, 0.23]} color="#7A4A2A" />
      <TBox size={[0.02, 0.4, 0.3]} pos={[0.32, 1.3, 0.23]} color="#D8E4EC" outline={0} />
    </group>
    <group position={[-4.95, 2.0, -2.0]} rotation={[0, Math.PI / 2, 0]}>
      <TCyl r={0.012} h={0.5} pos={[0, -0.2, 0.02]} color="#8A5A36" outline={0} />
      <TBox size={[0.03, 0.18, 0.02]} pos={[0, -0.5, 0.02]} color="#3A2414" outline={0} /><TBox size={[0.12, 0.03, 0.02]} pos={[0, -0.47, 0.02]} color="#3A2414" outline={0} />
    </group>
    <FramedArt pos={[-4.95, 1.9, -3.4]} size={[0.4, 0.5]} art="family" seed={11} rotY={Math.PI / 2} frame="#3A2414" />
  </>
);
