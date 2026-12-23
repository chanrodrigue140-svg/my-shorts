/** Bakod — a barangay shut in by a giant wall, and the world outside it (phone kit, bakod 2026-12-23). Brings its own light.
 *  THE WALL runs along x at z 0 (x -45..45), WALL_H = 16 tall, 1.2 thick, inside is +z: old stone below, rusty corrugated yero above,
 *  a top walk at y 16 (stand there with pos y = WALL_H), iron rungs up the inside face at x 2.0 (climb with pos [2.0, y, 0.75], rotY PI).
 *  INSIDE (z 1..30): dirt plaza (x -6..6, z 2..9) with the barangay hall sign, houses facing the wall at z ~13, trees, posts, a basketball ring.
 *  OUTSIDE (z < 0): rice paddies, the AIRSTRIP along x at z -10..-14 with the old plane parked at PARKED (door open, stairs),
 *  a highway at z -32 with cars, the lights of the next town at z -75, hills. `night`: moon at MOON, lit windows, headlights.
 *  Extras: `giant` (the legend: a towering dark figure outside, red eyes), `flying` planes, `crates` with parachutes, `balloon`, `focus` for the light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';

type V3 = [number, number, number];
export const WALL_H = 16;
export const PARKED: V3 = [5, 0, -12];
export const MOON: V3 = [-6, 42, -70];

const RUST = ['#8A4A2A', '#9A5A32', '#7A3E24', '#A86A3A'];

/** the old cargo plane: twin propellers, olive paint with rust patches. Faces +x. */
export const OldPlane: React.FC<{ f: number; pos: V3; rotY?: number; roll?: number; door?: number; dark?: boolean; lights?: boolean }> = ({ f, pos, rotY = 0, roll = 0, door = 0, dark, lights }) => {
  const body = dark ? '#0A0A10' : '#6E7A52', trim = dark ? '#0A0A10' : '#4E5A3A', ol = dark ? 0 : undefined;
  return (
    <group position={pos} rotation={[roll, rotY, 0]}>
      <TCyl r={0.85} r2={0.85} h={8} rot={[0, 0, Math.PI / 2]} pos={[0, 1.6, 0]} color={body} outline={ol} />
      <TSphere r={0.85} pos={[4, 1.6, 0]} scale={[1.4, 1, 1]} color={body} outline={ol} />
      <TCyl r={0.85} r2={0.25} h={3} rot={[0, 0, Math.PI / 2]} pos={[-5.5, 1.8, 0]} color={body} outline={ol} />
      <TBox size={[2.2, 0.12, 13]} pos={[0.6, 1.9, 0]} color={trim} outline={ol} />
      <TBox size={[1.4, 1.8, 0.12]} pos={[-6.6, 2.7, 0]} color={trim} outline={ol} />
      <TBox size={[1.2, 0.1, 4]} pos={[-6.6, 1.9, 0]} color={trim} outline={ol} />
      {[-1, 1].map((s) => <group key={s} position={[1.4, 1.8, s * 2.6]}>
        <TCyl r={0.35} h={1.6} rot={[0, 0, Math.PI / 2]} pos={[0, 0, 0]} color={trim} outline={ol} />
        <group position={[0.85, 0, 0]} rotation={[f * 1.4, 0, 0]}><TBox size={[0.06, 2.0, 0.16]} color="#222" outline={ol} /><TBox size={[0.06, 0.16, 2.0]} color="#222" outline={ol} /></group>
        {!dark && <TBox size={[0.06, 0.4, 0.06]} pos={[0, -0.6, 0]} color="#333" />}
      </group>)}
      {!dark && <>
        {[-2.5, -1.5, -0.5, 0.5, 1.5].map((x) => <TSphere key={x} r={0.16} pos={[x, 1.85, 0.83]} scale={[1, 1, 0.3]} color="#BFD8E8" outline={0} />)}
        <TBox size={[0.9, 0.35, 1.0]} pos={[4.2, 2.15, 0]} color="#3A4A5A" />
        {[[-1, 1.2, 0.86], [1.6, 1.3, -0.86], [-3, 1.7, 0.85]].map(([x, y, z], i) => <TBox key={i} size={[0.9, 0.5, 0.02]} pos={[x, y, z]} color={RUST[i]} outline={0} />)}
        <TBox size={[0.02, 0.6, 0.02]} pos={[3.2, 0.6, 0.5]} color="#222" /><TCyl r={0.25} h={0.18} rot={[Math.PI / 2, 0, 0]} pos={[3.2, 0.25, 0.5]} color="#222" />
        {[-1, 1].map((s) => <TCyl key={s} r={0.35} h={0.25} rot={[Math.PI / 2, 0, 0]} pos={[0.8, 0.35, s * 1.2]} color="#222" />)}
        {/* side door + stairs */}
        <group position={[-2.6, 1.0, 0.86]} rotation={[0, -door * 1.4, 0]}><TBox size={[1.0, 1.6, 0.06]} pos={[0.5, 0.8, 0]} color={trim} /></group>
        {door > 0.5 && <group position={[-2.1, 0, 1.6]}>
          {[0, 1, 2, 3, 4].map((k) => <TBox key={k} size={[0.9, 0.08, 0.3]} pos={[0, 0.2 + k * 0.2, 0.9 - k * 0.2]} color="#A8A8A0" />)}
          {[-1, 1].map((s) => <TBox key={s} size={[0.04, 0.04, 1.6]} pos={[s * 0.45, 1.3, 0.5]} rot={[0.7, 0, 0]} color="#888" />)}
        </group>}
      </>}
      {lights && <><Glow pos={[0.6, 1.9, 6.5]} size={1.2} color="#FF3030" opacity={0.9} /><Glow pos={[0.6, 1.9, -6.5]} size={1.2} color="#30FF60" opacity={0.9} />
        <Glow pos={[-6.6, 3.6, 0]} size={1.0} color="#FFFFFF" opacity={0.8} /></>}
    </group>
  );
};

/** a supply crate under a parachute */
export const Crate: React.FC<{ pos: V3; chute?: boolean; open?: boolean; seed?: number }> = ({ pos, chute = true, open, seed = 1 }) => (
  <group position={pos}>
    <TBox size={[0.8, 0.6, 0.6]} pos={[0, 0.3, 0]} color="#8A6A3A" />
    {[0.12, 0.48].map((y) => <TBox key={y} size={[0.82, 0.05, 0.62]} pos={[0, y, 0]} color="#5A4422" outline={0} />)}
    <Sign text="RELIEF" pos={[0, 0.32, 0.31]} w={0.5} h={0.16} bg="#E8E0C8" fg="#2A3A6A" size={0.11} />
    {chute && <group position={[0, 2.6, 0]}>
      <TSphere r={1.3} scale={[1, 0.5, 1]} color={seed % 2 ? '#E8E8E0' : '#E85A3A'} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <TCyl key={i} r={0.008} h={2.4} pos={[a * 0.55, -1.15, b * 0.45]} rot={[b * 0.3, 0, -a * 0.35]} color="#DDD" outline={0} />)}
    </group>}
    {open && <group>
      <TBox size={[0.5, 0.35, 0.3]} pos={[-0.7, 0.18, 0.5]} color="#E8E0C8" />
      <Sign text="BIGAS" pos={[-0.7, 0.2, 0.66]} w={0.36} h={0.12} bg="#E8E0C8" fg="#8A2A2A" size={0.09} />
      {[0, 1, 2].map((k) => <TCyl key={k} r={0.07} h={0.13} pos={[0.6 + k * 0.16, 0.065, 0.5]} color={['#C83A2A', '#E8C83A', '#3A8AC8'][k]} />)}
      {[0, 1, 2, 3].map((k) => <TCyl key={k} r={0.025} h={0.22} pos={[0.2 + k * 0.07, 0.11, 0.7]} color="#F4EEDC" />)}
      <TBox size={[0.22, 0.28, 0.14]} pos={[-1.2, 0.14, 0.2]} color="#C83A2A" />
      <TBox size={[0.2, 0.14, 0.12]} pos={[0.9, 0.07, 0.15]} color="#FFFFFF" /><TBox size={[0.05, 0.12, 0.13]} pos={[0.9, 0.07, 0.15]} color="#D8302A" outline={0} />
    </group>}
  </group>
);

/** the big red balloon with the list tied under it */
export const Balloon: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => (
  <group position={pos} rotation={[0, 0, Math.sin(f * 0.04) * 0.06]}>
    <TSphere r={0.8} pos={[0, 2.3, 0]} scale={[1, 1.15, 1]} color="#E8302A" />
    <TCyl r={0.012} h={1.4} pos={[0, 0.85, 0]} color="#EEE" outline={0} />
    <TBox size={[0.36, 0.48, 0.01]} pos={[0, 0.0, 0]} rot={[0, Math.sin(f * 0.07) * 0.4, 0]} color="#F4EEDC" />
  </group>
);

/** the giant of the legend: darker than the night, a branch for a nose, eyes like embers */
export const Giant: React.FC<{ pos: V3; f: number; rotY?: number; eyes?: number }> = ({ pos, f, rotY = 0, eyes = 1 }) => {
  const sway = Math.sin(f * 0.03) * 0.04, D = '#0C0C14';
  return (
    <group position={pos} rotation={[0, rotY, sway]}>
      {[-1, 1].map((s) => <TCyl key={s} r={1.2} r2={1.6} h={12} pos={[s * 1.8, 6, 0]} color={D} outline={0} />)}
      <TCyl r={3.6} r2={2.6} h={10} pos={[0, 16, 0]} color={D} outline={0} />
      {[-1, 1].map((s) => <TCyl key={s} r={0.8} r2={1.0} h={11} pos={[s * 4.0, 15.5, 0]} rot={[0, 0, s * 0.18]} color={D} outline={0} />)}
      <TSphere r={2.6} pos={[0, 23.2, 0.2]} scale={[1, 1.25, 1]} color={D} outline={0} />
      {/* the branch nose, with twigs */}
      <group position={[0, 22.8, 2.4]} rotation={[1.25, 0, 0]}>
        <TCyl r={0.12} r2={0.45} h={4.5} pos={[0, 2.25, 0]} color="#1A140E" outline={0} />
        <TCyl r={0.05} r2={0.12} h={1.2} pos={[0.3, 3.0, 0]} rot={[0, 0, -0.8]} color="#1A140E" outline={0} />
        <TCyl r={0.05} r2={0.1} h={0.9} pos={[-0.25, 3.8, 0]} rot={[0, 0, 0.9]} color="#1A140E" outline={0} />
      </group>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.95, 23.9, 2.35]}>
        <TSphere r={0.38} color="#FF2A10" emissive="#FF2A10" emissiveIntensity={3 * eyes} outline={0} />
        <Glow pos={[0, 0, 0.3]} size={1.4} color="#FF3A1A" opacity={0.6 * eyes} />
      </group>)}
    </group>
  );
};

const Yero: React.FC<{ x0: number; x1: number; face: 1 | -1 }> = ({ x0, x1, face }) => {
  const n = Math.round((x1 - x0) / 1.8), z = face * 0.61;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + (i + 0.5) * 1.8, c = RUST[(i * 7 + (face > 0 ? 1 : 3)) % 4];
        return <group key={i}>
          <TBox size={[1.84, 8.2, 0.06]} pos={[x, 11.6 + ((i % 3) - 1) * 0.12, z]} rot={[0, 0, ((i % 5) - 2) * 0.006]} color={c} outline={0} />
          {[-0.6, -0.2, 0.2, 0.6].map((dx) => <TBox key={dx} size={[0.05, 8.2, 0.09]} pos={[x + dx, 11.6, z]} color="#5A2E18" outline={0} />)}
          {i % 4 === 1 && <TBox size={[0.6, 1.6, 0.08]} pos={[x + 0.3, 10.2, z + face * 0.02]} color="#4A2414" outline={0} />}
        </group>;
      })}
    </>
  );
};

export const Bakod: React.FC<{ f: number; night?: boolean; focus?: V3; giant?: { pos: V3; rotY?: number; eyes?: number } | null;
  flying?: { pos: V3; rotY?: number; roll?: number; dark?: boolean }[]; crates?: { pos: V3; chute?: boolean; open?: boolean }[]; balloon?: V3 | null;
  parkedDoor?: number; rungs?: boolean }> = ({ f, night = false, focus = [0, 1, 4], giant, flying = [], crates = [], balloon, parkedDoor = 1, rungs = true }) => (
  <>
    {night
      ? <Lights keyColor="#9AB0E8" keyPos={[-4, 14, -10]} keyI={1.2} fill="#6A7AB0" fillI={0.9} amb={0.42} shadowBox={16} target={focus} rim="#C8D8FF" />
      : <Lights keyColor="#FFF0D8" keyPos={[8, 16, 10]} keyI={2.6} fill="#D8E4F0" fillI={1.4} amb={0.55} shadowBox={16} target={focus} rim="#FFE8C0" />}
    <SkyDome time={night ? 'night' : 'day'} f={f} />
    {night && <group position={MOON}><TSphere r={4.5} color="#F4F0DC" emissive="#F4F0DC" emissiveIntensity={1.4} outline={0} /><Glow pos={[0, 0, 2]} size={22} color="#DDE6FF" opacity={0.5} /></group>}
    {/* ── INSIDE */}
    <Floor kind="dirt" a="#A8906A" b="#968058" size={[90, 32]} repeat={[18, 7]} pos={[0, 0.001, 16]} />
    <Floor kind="stone" a="#B8B0A0" b="#A8A090" size={[12, 7]} repeat={[3, 2]} pos={[0, 0.004, 5.5]} />
    {[[-14, 13, 1, '#E8C8A0', '#A04A38'], [-8, 13.5, 2, '#B8D8C8', '#6A4A3A'], [-2, 14, 3, '#F0E0B0', '#3A6AA0'], [4, 13.5, 4, '#E8B8B0', '#8A3A2A'],
      [10, 13, 5, '#D0E0F0', '#A04A38'], [16, 13.5, 6, '#E8D8A0', '#5A7A3A'], [-11, 20, 7, '#E0C0A0', '#6A4A3A'], [7, 20, 8, '#C8D8B0', '#A04A38']].map(([x, z, s, c, r]) =>
      <NeighborHouse key={s as number} pos={[x as number, 0, z as number]} rotY={Math.PI} color={c as string} roof={r as string} night={night} seed={s as number} f={f} />)}
    <Tree pos={[-6, 0, 8]} f={f} s={1.2} /><Tree pos={[7.5, 0, 9]} f={f} s={1.0} seed={5} /><Tree pos={[-18, 0, 8]} f={f} s={1.3} seed={7} /><Tree pos={[18, 0, 9]} f={f} s={1.1} seed={9} />
    <PowerPost pos={[-9, 0, 10]} span={9} /><PowerPost pos={[0, 0, 10.5]} span={9} /><PowerPost pos={[9, 0, 10]} span={9} />
    {/* barangay hall sign and a basketball ring */}
    <group position={[-4.5, 0, 1.8]}>
      {[-1, 1].map((s) => <TBox key={s} size={[0.15, 3.2, 0.15]} pos={[s * 1.6, 1.6, 0]} color="#3A5A8A" />)}
      <Sign text="BARANGAY SAN ROQUE" sub="BAWAL LUMABAS" pos={[0, 3.0, 0]} w={3.6} h={0.9} bg="#2A4A8A" fg="#FFFFFF" border="#F2C230" size={0.34} />
    </group>
    <group position={[5.5, 0, 6]} rotation={[0, -0.4, 0]}>
      <TCyl r={0.08} h={3.2} pos={[0, 1.6, 0]} color="#3A3A3A" />
      <TBox size={[1.2, 0.8, 0.06]} pos={[0, 3.2, -0.3]} color="#F4F0E8" />
      <TCyl r={0.23} h={0.03} pos={[0, 2.85, -0.55]} color="#E8603A" outline={0} />
    </group>
    {/* water drums, a bench, a sari-sari sign: life inside */}
    {[[-2.5, 2.2], [-1.8, 2.3]].map(([x, z], i) => <TCyl key={i} r={0.3} h={0.9} pos={[x, 0.45, z]} color={i ? '#2E6FB8' : '#3A8A4A'} />)}
    <TBox size={[1.6, 0.08, 0.4]} pos={[3.2, 0.45, 2.6]} color="#7A4E32" /><TBox size={[0.08, 0.45, 0.35]} pos={[2.5, 0.22, 2.6]} color="#5A3A22" /><TBox size={[0.08, 0.45, 0.35]} pos={[3.9, 0.22, 2.6]} color="#5A3A22" />
    {night && <><pointLight position={[0, 4, 6]} color="#FFC880" intensity={6} distance={14} /><Glow pos={[0, 4, 6]} size={2} color="#FFC880" opacity={0.6} /></>}
    {/* ── THE WALL */}
    <group>
      {[1, -1].map((s) => <Wall key={s} kind="stone" a="#8A8478" b="#76705F" size={[90, 7.6]} pos={[0, 3.8, s * 0.6]} rotY={s > 0 ? 0 : Math.PI} repeat={[40, 4]} />)}
      <Yero x0={-45} x1={45} face={1} />
      <Yero x0={-45} x1={45} face={-1} />
      <TBox size={[90, 0.3, 1.3]} pos={[0, WALL_H - 0.15, 0]} color="#5A5248" outline={0} />
      {[-30, -15, 0, 15, 30].map((x) => <TBox key={x} size={[1.5, WALL_H, 1.5]} pos={[x + 7, WALL_H / 2, 0]} color="#6E685C" />)}
      {/* moss and stains at the foot */}
      {[-12, -5, 3, 9, 14].map((x, i) => <TBox key={x} size={[2 + (i % 2), 0.9, 0.04]} pos={[x, 0.45, 0.62]} color="#4A6A3A" outline={0} />)}
      {rungs && Array.from({ length: 31 }, (_, k) => <TBox key={k} size={[0.6, 0.05, 0.05]} pos={[2.0, 0.5 + k * 0.5, 0.67]} color="#3A3A3A" outline={0} />)}
      {rungs && [-1, 1].map((s) => <TBox key={s} size={[0.05, WALL_H, 0.05]} pos={[2.0 + s * 0.3, WALL_H / 2, 0.7]} color="#2A2A2A" outline={0} />)}
    </group>
    {/* ── OUTSIDE: paddies, the airstrip, the plane, a highway, the next town */}
    <Floor kind="grass" a="#5A8A3A" b="#4E7A32" size={[200, 140]} repeat={[30, 20]} pos={[0, -0.02, -72]} />
    {Array.from({ length: 14 }, (_, i) => <TBox key={i} size={[90, 0.06, 0.25]} pos={[0, 0.03, -18 - i * 1.0 - (i > 7 ? 8 : 0)]} color="#6A9A42" outline={0} />)}
    {[-40, -20, 0, 20, 40].map((x) => <TBox key={x} size={[0.3, 0.08, 40]} pos={[x, 0.04, -40]} color="#7A6A4A" outline={0} />)}
    <Floor kind="stone" a="#8A8A86" b="#7A7A76" size={[90, 5]} repeat={[30, 2]} pos={[0, 0.02, -12]} />
    {Array.from({ length: 18 }, (_, i) => <TBox key={i} size={[2.2, 0.01, 0.18]} pos={[-40 + i * 5, 0.04, -12]} color="#F4F0E0" outline={0} />)}
    {Array.from({ length: 10 }, (_, i) => <group key={i} position={[-40 + i * 9, 0, -9.3]}><TCyl r={0.06} h={0.3} pos={[0, 0.15, 0]} color="#E8C83A" /><Glow pos={[0, 0.35, 0]} size={0.8} color="#FFC840" opacity={night ? 0.9 : 0.2} /></group>)}
    <OldPlane f={f} pos={PARKED} rotY={0.25} door={parkedDoor} lights={night} />
    <group position={[-10, 0, -15]}><TBox size={[5, 3.2, 4]} pos={[0, 1.6, 0]} color="#8A8070" /><TBox size={[5.4, 0.2, 4.4]} pos={[0, 3.3, 0]} color="#5A5A5A" />
      <Sign text="SAN ROQUE AIRSTRIP" pos={[0, 2.6, 2.02]} w={3.4} h={0.5} bg="#2A3A4A" fg="#F2C230" size={0.26} /></group>
    <TBox size={[200, 0.05, 4]} pos={[0, 0.03, -32]} color="#3A3A3E" outline={0} />
    {Array.from({ length: 30 }, (_, i) => <TBox key={i} size={[2, 0.01, 0.12]} pos={[-90 + i * 6, 0.06, -32]} color="#E8E0C0" outline={0} />)}
    {Array.from({ length: 10 }, (_, i) => {
      const dir = i % 2 ? 1 : -1, x = (((i * 23 + f * 0.25 * dir) % 160) + 160) % 160 - 80, z = -32 + (dir > 0 ? -1 : 1);
      return <group key={i} position={[x, 0, z]}>
        <TBox size={[2.2, 0.8, 1.1]} pos={[0, 0.5, 0]} color={['#E8302A', '#F4F0E8', '#2E6FB8', '#F2C230', '#3A3A3A'][i % 5]} outline={0} />
        <TBox size={[1.2, 0.5, 1.0]} pos={[-0.2, 1.1, 0]} color="#BFD8E8" outline={0} />
        {night && <Glow pos={[dir * 1.2, 0.6, 0]} size={2.4} color="#FFF4D0" opacity={0.9} />}
      </group>;
    })}
    {Array.from({ length: 40 }, (_, i) => {
      const x = -90 + (i * 4.6) % 180, z = -75 - (i % 5) * 4, h = 2 + (i * 7) % 6;
      return <group key={i}><TBox size={[3, h, 3]} pos={[x, h / 2, z]} color={['#C8C0B0', '#B0B8C0', '#D0B8A0'][i % 3]} outline={0} />
        {night && <Glow pos={[x, h * 0.6, z + 1.6]} size={3} color="#FFD890" opacity={0.85} />}</group>;
    })}
    {[-60, -20, 25, 65].map((x, i) => <TSphere key={x} r={22} pos={[x, -10, -110 - i * 5]} scale={[1.6, 1, 1]} color={night ? '#1E2A3A' : '#5A8A6A'} outline={0} />)}
    {/* ── EXTRAS */}
    {giant && <Giant pos={giant.pos} rotY={giant.rotY} f={f} eyes={giant.eyes} />}
    {flying.map((p, i) => <OldPlane key={i} f={f} pos={p.pos} rotY={p.rotY ?? 0} roll={p.roll} dark={p.dark} lights={night && !p.dark} />)}
    {crates.map((c, i) => <Crate key={i} pos={c.pos} chute={c.chute} open={c.open} seed={i} />)}
    {balloon && <Balloon pos={balloon} f={f} />}
  </>
);
