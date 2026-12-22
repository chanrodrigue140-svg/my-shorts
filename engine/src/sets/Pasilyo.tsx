/** Pasilyo — the hallway of an old provincial house, the FORBIDDEN ROOM at its end, and the world inside its big mirror (phone kit, salamin 2026-12-22).
 *  Hallway: x -0.9..0.9, z 0..7, ceiling 3. The forbidden door at z 0 (x -0.5..0.5, hinge at x -0.5) opens INTO the room with `door` 0..1;
 *  `knocks` (frames) shake it; `locked` shows an old padlock. Clock on the hallway wall shows `clock` [h, m].
 *  Room: x -2.6..2.6, z -4.6..0, dark and dusty: sheet-covered furniture, a boarded window, old portraits, a trunk, candles, cobwebs.
 *  MIRROR: glass x -0.6..0.6, y 0.15..2.15 at z -4.45, facing +z. Behind it is the MIRROR WORLD, a cold blue copy of the room at z -4.6..-8.9:
 *  a person at (x, z) in the room has its reflection at (x, -8.9 - z) with rotY' = PI - rotY (`mirrorOf`). Its own door is at z -8.9
 *  (`rattle` frames shake it). `ripples` (frames) send rings over the glass. Brings its own light (`night` for the hallway). */
import React from 'react';
import * as THREE from 'three';
import { Lights, Glow } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { WallClock, FramedArt, PottedPlant, Vase } from '../style/decor';
import { DustMotes } from '../style/v2fx';

type V3 = [number, number, number];
export const MIRROR_Z = -4.45;
export const mirrorOf = (p: V3, rotY: number): [V3, number] => [[p[0], p[1], -8.9 - p[2]], Math.PI - rotY];

const PLANK_A = '#7A5034', PLANK_B = '#68422A', DARK = '#3E2616', PLASTER_A = '#D8CDB4', PLASTER_B = '#C8BCA0';
const shake = (f: number, frames: number[] = []) => frames.reduce((s, k) => s + (f >= k && f < k + 8 ? Math.sin((f - k) * 2.4) * 0.012 * (1 - (f - k) / 8) : 0), 0);

const OldDoor: React.FC<{ open: number; jitter: number; locked?: boolean; tint?: string }> = ({ open, jitter, locked, tint = '#5A3620' }) => (
  <group>
    {/* frame */}
    <TBox size={[1.24, 0.12, 0.22]} pos={[0, 2.18, 0]} color={DARK} />
    {[-1, 1].map((s) => <TBox key={s} size={[0.1, 2.2, 0.22]} pos={[s * 0.57, 1.1, 0]} color={DARK} />)}
    {/* leaf, hinge at x -0.5, swings toward -z */}
    <group position={[-0.5, 0, 0]} rotation={[0, open * 1.45 + jitter, 0]}>
      <group position={[0.5, 0, 0]}>
        <TBox size={[1.0, 2.1, 0.06]} pos={[0, 1.05, 0]} color={tint} />
        {[0.55, 1.45].map((y) => <TBox key={y} size={[0.72, 0.62, 0.08]} pos={[0, y, 0]} color="#6A4228" />)}
        {[0.2, 0.9, 1.75].map((y) => <TBox key={y} size={[0.98, 0.012, 0.075]} pos={[0, y, 0]} color="#3A2212" outline={0} />)}
        <TSphere r={0.04} pos={[0.38, 1.0, 0.07]} color="#B08A40" />
        <TBox size={[0.06, 0.12, 0.02]} pos={[0.38, 0.9, 0.05]} color="#8A6A30" outline={0} />
        {locked && <group position={[0.38, 0.82, 0.09]}>
          <TBox size={[0.09, 0.1, 0.04]} color="#6A6A70" />
          <TCyl r={0.035} h={0.012} rot={[Math.PI / 2, 0, 0]} pos={[0, 0.07, 0]} color="#8A8A90" outline={0} />
        </group>}
      </group>
    </group>
  </group>
);

const Covered: React.FC<{ pos: V3; size: V3; rotY?: number; tint?: string }> = ({ pos, size, rotY = 0, tint = '#E6E0D2' }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <TBox size={size} pos={[0, size[1] / 2, 0]} color={tint} round={0.12} />
    <TBox size={[size[0] * 0.6, size[1] * 0.4, size[2] * 0.8]} pos={[size[0] * 0.15, size[1] * 1.15, -size[2] * 0.05]} color={tint} round={0.12} />
    {[-1, 1].map((s) => <TBox key={s} size={[0.02, size[1] * 0.7, size[2] * 1.02]} pos={[s * size[0] * 0.3, size[1] * 0.45, 0]} color="#CFC8B8" outline={0} />)}
  </group>
);

const Cobweb: React.FC<{ pos: V3; rot: V3; s?: number }> = ({ pos, rot, s = 0.5 }) => (
  <group position={pos} rotation={rot}>
    {[0, 0.4, 0.8, 1.2].map((a) => <mesh key={a} position={[Math.cos(a) * s / 2, -Math.sin(a) * s / 2, 0]} rotation={[0, 0, -a]}><planeGeometry args={[s, 0.006]} /><meshBasicMaterial color="#E8E8E8" transparent opacity={0.5} /></mesh>)}
    {[0.18, 0.32, 0.45].map((r) => <mesh key={r}><ringGeometry args={[r * s, r * s + 0.004, 12, 1, -Math.PI / 2, Math.PI / 2]} /><meshBasicMaterial color="#E8E8E8" transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>)}
  </group>
);

/** one room's furniture; `cold` = the mirror-world copy (z mirrored by the caller) */
const RoomStuff: React.FC<{ f: number; cold?: boolean }> = ({ f, cold }) => {
  const sheet = cold ? '#B8C4D8' : '#E6E0D2';
  const Z = (z: number) => (cold ? -8.9 - z : z);
  return (
    <>
      <Covered pos={[-1.9, 0, Z(-1.2)]} size={[0.9, 0.7, 0.8]} rotY={0.3} tint={sheet} />
      <Covered pos={[1.95, 0, Z(-3.5)]} size={[1.0, 0.9, 0.7]} rotY={-0.2} tint={sheet} />
      <Covered pos={[-2.0, 0, Z(-3.7)]} size={[0.6, 1.4, 0.55]} rotY={0.4} tint={sheet} />
      {/* old trunk */}
      <group position={[1.9, 0, Z(-0.9)]} rotation={[0, -0.5, 0]}>
        <TBox size={[0.8, 0.45, 0.5]} pos={[0, 0.225, 0]} color={cold ? '#4A5468' : '#6A4028'} />
        {[-0.25, 0.25].map((x) => <TBox key={x} size={[0.05, 0.47, 0.52]} pos={[x, 0.225, 0]} color="#8A7A50" outline={0} />)}
      </group>
      {/* a broken chair on its side */}
      <group position={[0.9, 0, Z(-1.7)]} rotation={[0, 0.8, Math.PI / 2 - 0.1]}>
        <TBox size={[0.45, 0.05, 0.45]} pos={[0.25, 0, 0]} color={DARK} />
        <TBox size={[0.04, 0.5, 0.04]} pos={[0.48, 0.25, 0.2]} color={DARK} /><TBox size={[0.04, 0.5, 0.04]} pos={[0.48, 0.25, -0.2]} color={DARK} />
      </group>
      {/* candle stubs on the floor */}
      {[[-0.9, -3.9], [0.9, -3.95]].map(([x, z], i) => <group key={i} position={[x, 0, Z(z)]}>
        <TCyl r={0.035} h={0.1} pos={[0, 0.05, 0]} color="#E8DCC0" />
        {!cold && <><TSphere r={0.014} pos={[0, 0.12 + Math.sin(f * 0.5 + i) * 0.003, 0]} scale={[1, 1.6, 1]} color="#FFD070" emissive="#FFB040" emissiveIntensity={2} outline={0} />
          <Glow pos={[0, 0.14, 0.02]} size={0.4} color="#FFC060" opacity={0.55} /></>}
      </group>)}
      {/* old portraits, tilted */}
      <group position={[-2.58, 1.8, Z(-2.6)]} rotation={[0, Math.PI / 2, 0.08]}><FramedArt pos={[0, 0, 0]} size={[0.5, 0.65]} art="family" seed={21} frame="#2A1A10" /></group>
      <group position={[2.58, 1.7, Z(-2.0)]} rotation={[0, -Math.PI / 2, -0.12]}><FramedArt pos={[0, 0, 0]} size={[0.45, 0.6]} art="graduate" seed={22} frame="#2A1A10" /></group>
      {/* a dusty rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0.1]} position={[0, 0.006, Z(-2.4)]}><planeGeometry args={[2.2, 1.6]} /><meshStandardMaterial color={cold ? '#3A4A6A' : '#6A2A2A'} roughness={1} /></mesh>
      {!cold && <><Cobweb pos={[-2.55, 2.95, -0.05]} rot={[0, Math.PI / 4, 0]} />
      <Cobweb pos={[2.55, 2.95, -4.55]} rot={[0, -Math.PI / 4 - Math.PI / 2, 0]} s={0.7} /></>}
    </>
  );
};

const MirrorFrame: React.FC<{ f: number; ripples?: number[] }> = ({ f, ripples = [] }) => (
  <group position={[0, 0, MIRROR_Z]}>
    {/* ornate dark-gold frame */}
    <TBox size={[1.46, 0.16, 0.12]} pos={[0, 2.23, 0]} color="#8A6A2A" />
    <TBox size={[1.46, 0.16, 0.12]} pos={[0, 0.07, 0]} color="#8A6A2A" />
    {[-1, 1].map((s) => <TBox key={s} size={[0.13, 2.3, 0.12]} pos={[s * 0.665, 1.15, 0]} color="#8A6A2A" />)}
    <TSphere r={0.12} pos={[0, 2.42, 0]} scale={[1.6, 1, 0.6]} color="#A07E34" />
    {[-1, 1].map((s) => <TSphere key={s} r={0.07} pos={[s * 0.67, 2.33, 0]} color="#A07E34" />)}
    {[-1, 1].map((s) => <TBox key={s} size={[0.12, 0.06, 0.5]} pos={[s * 0.6, 0.03, 0.1]} color="#5A4418" />)}
    {/* glass: faint cold tint and a streak, so the world behind shows through */}
    <mesh position={[0, 1.15, 0.01]}><planeGeometry args={[1.2, 2.0]} /><meshBasicMaterial color="#A8C4E0" transparent opacity={0.14} depthWrite={false} /></mesh>
    <mesh position={[-0.2, 1.5, 0.015]} rotation={[0, 0, 0.6]}><planeGeometry args={[0.05, 1.2]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.12} depthWrite={false} /></mesh>
    {ripples.filter((k) => f >= k && f < k + 18).map((k) => {
      const u = (f - k) / 18;
      return <mesh key={k} position={[0, 1.3, 0.02]} scale={[0.1 + u * 0.7, 0.1 + u * 0.7, 1]}><ringGeometry args={[0.8, 1, 32]} /><meshBasicMaterial color="#BFE0FF" transparent opacity={0.6 * (1 - u)} depthWrite={false} /></mesh>;
    })}
  </group>
);

export const Pasilyo: React.FC<{ f: number; night?: boolean; door?: number; knocks?: number[]; locked?: boolean; clock?: [number, number];
  ripples?: number[]; rattle?: number[] }> = ({ f, night = false, door = 0, knocks = [], locked = false, clock, ripples, rattle = [] }) => (
  <>
    <Lights keyColor={night ? '#8AA0D8' : '#FFE8C8'} keyPos={[2, 6, 6]} keyI={night ? 0.9 : 1.6} fill={night ? '#5A6A98' : '#C8BCA8'} fillI={0.8} amb={0.38} shadowBox={8} target={[0, 0.8, 0]} rim={night ? '#9AB0FF' : '#FFE0B0'} />
    {/* ── HALLWAY (z 0..7) */}
    <Floor kind="parquet" a="#8A5A38" b="#744A2C" size={[1.8, 7]} repeat={[1, 4]} pos={[0, 0.002, 3.5]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 3.3]}><planeGeometry args={[0.8, 5.6]} /><meshStandardMaterial color="#7A2A28" roughness={1} /></mesh>
    {[-0.37, 0.37].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.007, 3.3]}><planeGeometry args={[0.05, 5.6]} /><meshStandardMaterial color="#C8A050" /></mesh>)}
    <TBox size={[1.8, 0.05, 7]} pos={[0, 3.0, 3.5]} color="#D8CEB8" outline={0} />
    {[1.2, 3.2, 5.2].map((z) => <TBox key={z} size={[1.8, 0.12, 0.14]} pos={[0, 2.92, z]} color={DARK} outline={0} />)}
    {[-1, 1].map((s) => <group key={s}>
      <Wall kind="stone" a={PLASTER_A} b={PLASTER_B} size={[7, 3]} pos={[s * 0.9, 1.5, 3.5]} rotY={-s * Math.PI / 2} repeat={[4, 2]} />
      <TBox size={[0.04, 1.0, 7]} pos={[s * 0.88, 0.5, 3.5]} color={PLANK_B} outline={0} />
      <TBox size={[0.06, 0.06, 7]} pos={[s * 0.87, 1.02, 3.5]} color={DARK} outline={0} />
    </group>)}
    <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[1.8, 3]} pos={[0, 1.5, 7]} rotY={Math.PI} repeat={[2, 2]} />
    {/* hallway dressing: window, sconces, photos, side table, umbrella stand, plant, clock, crucifix */}
    <group position={[0.88, 1.6, 4.6]} rotation={[0, -Math.PI / 2, 0]}>
      <TBox size={[0.9, 1.1, 0.06]} color={DARK} />
      <mesh position={[0, 0, 0.04]}><planeGeometry args={[0.8, 1.0]} /><meshStandardMaterial color={night ? '#2A3A60' : '#F4ECD8'} emissive={night ? '#203060' : '#FFF4D8'} emissiveIntensity={night ? 0.6 : 0.5} /></mesh>
      <TBox size={[0.02, 1.0, 0.03]} pos={[0, 0, 0.06]} color={DARK} outline={0} /><TBox size={[0.8, 0.02, 0.03]} pos={[0, 0.1, 0.06]} color={DARK} outline={0} />
      <TBox size={[0.25, 1.2, 0.04]} pos={[-0.52, -0.05, 0.08]} color="#8A3A3A" /><TBox size={[0.25, 1.2, 0.04]} pos={[0.52, -0.05, 0.08]} color="#8A3A3A" />
    </group>
    {[[-0.85, 2.3], [-0.85, 5.2]].map(([x, z], i) => <group key={i} position={[x, 2.05, z]}>
      <TBox size={[0.06, 0.18, 0.12]} color="#8A6A30" />
      <TCyl r={0.07} r2={0.05} h={0.14} pos={[0.07, 0.12, 0]} color="#F4E2B8" emissive="#FFD080" emissiveIntensity={night ? 1.4 : 0.4} />
      <Glow pos={[0.1, 0.12, 0]} size={night ? 1.3 : 0.6} color="#FFC870" opacity={night ? 0.6 : 0.3} />
    </group>)}
    {night && <><pointLight position={[-0.5, 2.1, 2.3]} color="#FFC070" intensity={3.2} distance={5} /><pointLight position={[-0.5, 2.1, 5.2]} color="#FFC070" intensity={2.4} distance={5} /></>}
    {!night && <pointLight position={[0.3, 1.8, 4.6]} color="#FFF0D8" intensity={3} distance={6} />}
    <FramedArt pos={[-0.88, 1.65, 3.6]} size={[0.4, 0.5]} art="family" seed={31} rotY={Math.PI / 2} frame="#3A2414" />
    <FramedArt pos={[-0.88, 1.75, 1.3]} size={[0.32, 0.42]} art="graduate" seed={32} rotY={Math.PI / 2} frame="#3A2414" />
    <FramedArt pos={[0.88, 1.7, 2.4]} size={[0.45, 0.35]} art="family" seed={33} rotY={-Math.PI / 2} frame="#3A2414" />
    <WallClock pos={[0.88, 2.35, 3.4]} rotY={-Math.PI / 2} r={0.18} hour={clock ? clock[0] : 3} minute={clock ? clock[1] : 15} />
    <group position={[0.68, 0, 5.8]}>
      <TBox size={[0.36, 0.75, 0.5]} pos={[0, 0.375, 0]} color={PLANK_B} />
      <TBox size={[0.4, 0.04, 0.54]} pos={[0, 0.77, 0]} color={DARK} />
      <Vase pos={[0, 0.79, 0.1]} color="#2E6FB8" h={0.24} />
      <TBox size={[0.14, 0.03, 0.1]} pos={[0.02, 0.8, -0.12]} color="#C8A050" outline={0} />
    </group>
    <group position={[-0.68, 0, 6.2]}>
      <TCyl r={0.12} h={0.5} pos={[0, 0.25, 0]} color="#5A6A58" />
      <TCyl r={0.012} h={0.8} pos={[0.03, 0.6, 0]} rot={[0, 0, 0.1]} color="#2A2A2A" outline={0} />
    </group>
    <PottedPlant pos={[0.65, 0, 6.6]} s={0.8} f={f} />
    <group position={[0, 2.5, 0.12]}><TBox size={[0.04, 0.24, 0.02]} color="#3A2414" /><TBox size={[0.15, 0.04, 0.02]} pos={[0, 0.04, 0]} color="#3A2414" /></group>
    {/* end wall at z 0 with the forbidden door */}
    {[[-1.73, 2.36], [1.73, 2.36]].map(([x, w], i) => <group key={i}>
      <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[w, 3]} pos={[x, 1.5, 0.01]} repeat={[2, 2]} />
      <Wall kind="planks" a={PLANK_A} b={PLANK_B} size={[w, 3]} pos={[x, 1.5, -0.01]} rotY={Math.PI} repeat={[2, 2]} />
    </group>)}
    <TBox size={[1.1, 0.8, 0.04]} pos={[0, 2.6, 0]} color={PLANK_B} />
    <OldDoor open={door} jitter={shake(f, knocks)} locked={locked} />
    {/* ── THE ROOM (z -4.6..0): dark, dusty, cold */}
    <Floor kind="parquet" a="#5A3C26" b="#4A301E" size={[5.2, 4.6]} repeat={[3, 3]} pos={[0, 0.001, -2.3]} />
    <TBox size={[5.2, 0.05, 4.6]} pos={[0, 3.0, -2.3]} color="#3A2A1E" outline={0} />
    {[-1, 1].map((s) => <Wall key={s} kind="planks" a="#5A3C26" b="#4E321E" size={[4.6, 3]} pos={[s * 2.6, 1.5, -2.3]} rotY={-s * Math.PI / 2} repeat={[4, 2]} />)}
    {/* boarded window on the left wall: light leaks between the boards */}
    <group position={[-2.58, 1.6, -1.6]} rotation={[0, Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[0.9, 1.0]} /><meshBasicMaterial color={night ? '#5A70A8' : '#FFF2D0'} /></mesh>
      {[-0.32, -0.1, 0.12, 0.34].map((y, i) => <TBox key={y} size={[1.05, 0.16, 0.04]} pos={[0, y, 0.03]} rot={[0, 0, (i - 1.5) * 0.04]} color="#6A4A30" />)}
    </group>
    <pointLight position={[-1.8, 1.6, -1.6]} color={night ? '#8AA0E0' : '#FFE2B0'} intensity={1.6} distance={4} />
    <pointLight position={[0, 2.2, -2.6]} color="#8AA8E0" intensity={2.2} distance={5} />
    <pointLight position={[0.6, 1.6, -0.6]} color="#FFD8A8" intensity={door > 0.3 ? 2.2 : 1.0} distance={4} />
    <RoomStuff f={f} />
    {/* back wall with the hole the mirror glass looks through */}
    {[[-1.6, 2.0, 1.5, 3], [1.6, 2.0, 1.5, 3]].map(([x, w, y, h], i) => <group key={i}>
      <Wall kind="planks" a="#5A3C26" b="#4E321E" size={[w, h]} pos={[x, y, -4.6]} repeat={[2, 2]} />
      <Wall kind="planks" a="#2E3A52" b="#283248" size={[w, h]} pos={[x, y, -4.62]} rotY={Math.PI} repeat={[2, 2]} />
    </group>)}
    <TBox size={[1.2, 0.85, 0.06]} pos={[0, 2.575, -4.61]} color="#4E321E" />
    <TBox size={[1.2, 0.15, 0.06]} pos={[0, 0.075, -4.61]} color="#4E321E" />
    <MirrorFrame f={f} ripples={ripples} />
    <DustMotes f={f} box={[[-2.4, 0.2, -4.3], [2.4, 2.8, -0.2]]} count={160} color="#CFE0FF" />
    {/* ── THE MIRROR WORLD (z -4.6..-8.9): the same room, cold and blue */}
    <group>
      <Floor kind="parquet" a="#3A4660" b="#323C54" size={[5.2, 4.3]} repeat={[3, 3]} pos={[0, 0.001, -6.75]} />
      <TBox size={[5.2, 0.05, 4.3]} pos={[0, 3.0, -6.75]} color="#1E2638" outline={0} />
      {[-1, 1].map((s) => <Wall key={s} kind="planks" a="#2E3A52" b="#283248" size={[4.3, 3]} pos={[s * 2.6, 1.5, -6.75]} rotY={-s * Math.PI / 2} repeat={[4, 2]} />)}
      {[[-1.73, 2.36], [1.73, 2.36]].map(([x, w], i) => <Wall key={i} kind="planks" a="#2E3A52" b="#283248" size={[w, 3]} pos={[x, 1.5, -8.9]} repeat={[2, 2]} />)}
      <TBox size={[1.1, 0.8, 0.04]} pos={[0, 2.6, -8.9]} color="#283248" />
      <group position={[0, 0, -8.9]}><OldDoor open={0} jitter={shake(f, rattle)} tint="#3A4258" /></group>
      <RoomStuff f={f} cold />
      <pointLight position={[0, 2.4, -6.6]} color="#7A9AE8" intensity={4} distance={7} />
      <pointLight position={[0.5, 1.5, -5.2]} color="#AFC6FF" intensity={1.6} distance={3.5} />
      <DustMotes f={f} box={[[-2.4, 0.2, -8.6], [2.4, 2.8, -4.8]]} count={120} color="#AFC6FF" />
    </group>
  </>
);
