/** Pasko — a Christmas living room at night (phone kit, roleta 2026-12-24). Back wall z -1.8 (faces +z), floor 8 m, ceiling open above y 5.
 *  Tree at (-1.7, 0, -0.9), parols hang at y 3.2..3.9, a round red stage at (0, 0, 0) top y STAGE_Y for the person, gifts around it. Blinking bulbs, snow glitter. */
import React from 'react';
import { Lights, Glow } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere, Shadow } from '../style/toon';
import { SkyDome, NeighborHouse } from '../style/exterior';

type V3 = [number, number, number];
export const STAGE_Y = 0.34;
const BC = ['#FF4A4A', '#FFD24A', '#4AD87A', '#4AA8FF', '#E87AF0'];
const blink = (f: number, i: number) => 0.6 + 1.6 * Math.max(0, Math.sin(f * 0.16 + i * 2.1));
/** the Filipino star lantern: five points in two colours, a ring, two tails */
export const Parol: React.FC<{ pos: V3; s?: number; a?: string; b?: string; f: number }> = ({ pos, s = 1, a = '#FF5A3C', b = '#FFD24A', f }) => (
  <group position={pos} rotation={[0, 0, Math.sin(f * 0.04 + pos[0]) * 0.05]} scale={s}>
    <TCyl r={0.01} h={1.6} pos={[0, 1.2, -0.02]} color="#6A5A4A" outline={0} />
    {Array.from({ length: 5 }, (_, i) => <group key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]}><mesh position={[0, 0.27, 0]}><coneGeometry args={[0.15, 0.36, 4]} /><meshStandardMaterial color={i % 2 ? b : a} emissive={i % 2 ? b : a} emissiveIntensity={0.55 + 0.3 * Math.sin(f * 0.12 + i)} roughness={0.5} /></mesh></group>)}
    <TCyl r={0.17} h={0.1} rot={[Math.PI / 2, 0, 0]} color={b} emissive={b} emissiveIntensity={0.8} /><mesh><torusGeometry args={[0.46, 0.018, 10, 48]} /><meshStandardMaterial color="#F6F0E0" /></mesh>
    {[-1, 1].map((k) => <group key={k} position={[k * 0.28, -0.5, 0]} rotation={[0, 0, k * 0.12 + Math.sin(f * 0.07 + k) * 0.06]}>{[-0.03, 0, 0.03].map((x, i) => <TBox key={x} size={[0.022, 0.34 - i * 0.04, 0.008]} pos={[x, -0.1, 0]} color={[a, b, '#FFFFFF'][i]} outline={0} round={0} />)}</group>)}
    <Glow pos={[0, 0, 0.15]} size={1.2} color={b} opacity={0.35} />
  </group>
);
export const XmasTree: React.FC<{ pos: V3; s?: number; f: number }> = ({ pos, s = 1, f }) => (
  <group position={pos} scale={s}><Shadow pos={[0, 0.02, 0]} r={0.8} /><TCyl r={0.1} h={0.5} pos={[0, 0.25, 0]} color="#7A4A2A" />
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.85 + i * 0.5, 0]} castShadow><coneGeometry args={[0.85 - i * 0.18, 0.95, 26]} /><meshStandardMaterial color={['#1E7A3E', '#248A48', '#2A9A50', '#32A85A'][i]} roughness={0.8} /></mesh>)}
    {Array.from({ length: 34 }, (_, i) => { const u = i / 34, y = 0.6 + u * 1.9, seg = ((y - 0.38) % 0.5) / 0.95, r = (0.85 - Math.floor((y - 0.38) / 0.5) * 0.18) * (1 - seg) + 0.02, a = i * 2.4; return <TSphere key={i} r={i % 3 ? 0.05 : 0.085} pos={[Math.cos(a) * r, y, Math.sin(a) * r]} color={BC[i % 5]} emissive={BC[i % 5]} emissiveIntensity={i % 3 ? blink(f, i) : 0.15} outline={0} />; })}
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 2.95, 0]} rotation={[0, 0, (i / 5) * Math.PI * 2]}><coneGeometry args={[0.09, 0.42, 4]} /><meshStandardMaterial color="#FFD24A" emissive="#FFC030" emissiveIntensity={0.9} /></mesh>)}<Glow pos={[0, 2.95, 0.1]} size={1.1} color="#FFE080" opacity={0.5} />
  </group>
);
const Gift: React.FC<{ pos: V3; s?: V3; c: string; r: string; ry?: number }> = ({ pos, s = [0.4, 0.34, 0.4], c, r, ry = 0 }) => <group position={[pos[0], pos[1] + s[1] / 2, pos[2]]} rotation={[0, ry, 0]}><TBox size={s} color={c} /><TBox size={[0.07, s[1] + 0.012, s[2] + 0.012]} color={r} outline={0} /><TBox size={[s[0] + 0.012, s[1] + 0.012, 0.07]} color={r} outline={0} />{[-1, 1].map((k) => <TSphere key={k} r={0.075} pos={[k * 0.07, s[1] / 2 + 0.05, 0]} scale={[1.2, 0.7, 0.6]} color={r} />)}</group>;

export const Pasko: React.FC<{ f: number }> = ({ f }) => (
  <>
    <SkyDome time="night" f={f} /><NeighborHouse pos={[1.6, 0, -6]} w={3} h={3} color="#8A80B0" roof="#4A3A5A" seed={3} f={f} night />
    <Lights keyColor="#FFE4BC" keyPos={[2, 5.5, 6]} keyI={2.1} fill="#9AA0E0" fillI={1.0} amb={0.45} shadowBox={4} target={[0, 1.2, 0]} rim="#FFC890" />
    <Floor kind="planks" a="#A86C44" b="#925A38" size={[8, 7]} repeat={[6, 5]} pos={[0, 0, 1]} /><Wall kind="wallpaper" a="#2E7A64" b="#276C58" size={[8, 5.6]} pos={[0, 2.8, -1.8]} repeat={[7, 5]} /><Wall kind="planks" a="#F0E2C8" b="#E4D4B4" size={[8, 1.0]} pos={[0, 0.5, -1.79]} repeat={[9, 1]} /><TBox size={[8, 0.09, 0.1]} pos={[0, 1.03, -1.75]} color="#FFF6E4" />
    <group position={[1.15, 2.1, -1.74]}><TBox size={[1.15, 1.35, 0.08]} color="#FFF6E4" /><TBox size={[1.0, 1.2, 0.06]} pos={[0, 0, 0.02]} color="#1C2E62" emissive="#1A2E68" emissiveIntensity={0.6} outline={0} /><TBox size={[0.05, 1.2, 0.05]} pos={[0, 0, 0.05]} color="#FFF6E4" outline={0} /><TBox size={[1.0, 0.05, 0.05]} pos={[0, 0, 0.05]} color="#FFF6E4" outline={0} />{Array.from({ length: 12 }, (_, i) => <TSphere key={i} r={0.018} pos={[-0.42 + ((i * 37) % 84) / 100, 0.55 - ((i * 0.13 + f * 0.006) % 1.1), 0.08]} color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.8} outline={0} />)}</group>
    <XmasTree pos={[-1.35, 0, -1.0]} s={1.15} f={f} /><Parol pos={[-0.55, 3.55, -1.3]} s={0.9} f={f} /><Parol pos={[0.75, 3.75, -1.3]} s={1.05} a="#4AA8FF" b="#FFFFFF" f={f} /><Parol pos={[1.75, 3.35, -1.3]} s={0.8} a="#4AD87A" b="#FF5A5A" f={f} />
    {Array.from({ length: 30 }, (_, i) => { const x = -3 + i * 0.205, y = 4.35 - Math.abs(Math.sin(i * 0.42)) * 0.32; return <group key={i}><TSphere r={0.05} pos={[x, y, -1.5]} color={BC[i % 5]} emissive={BC[i % 5]} emissiveIntensity={blink(f, i)} outline={0} /><TSphere r={0.09} pos={[x, y + 0.07, -1.56]} color="#1E7A3E" outline={0} /></group>; })}
    <TCyl r={0.92} h={0.2} pos={[0, 0.1, 0]} color="#C8202E" /><TCyl r={0.76} h={0.14} pos={[0, 0.27, 0]} color="#F6F0E4" />{Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return <TSphere key={i} r={0.036} pos={[Math.cos(a) * 0.93, 0.12, Math.sin(a) * 0.93]} color="#FFE9A0" emissive="#FFD070" emissiveIntensity={blink(f, i % 2)} outline={0} />; })}
    <Gift pos={[-1.05, 0, 0.55]} c="#2E6FD0" r="#FFD24A" ry={0.3} /><Gift pos={[1.1, 0, 0.45]} c="#FFD24A" r="#C8202E" ry={-0.3} s={[0.46, 0.4, 0.4]} /><Gift pos={[1.05, 0.4, 0.45]} c="#22A67A" r="#FFFFFF" ry={0.2} s={[0.3, 0.24, 0.3]} /><Gift pos={[-1.35, 0, 0.0]} c="#E8304A" r="#FFFFFF" s={[0.44, 0.46, 0.4]} /><Gift pos={[1.55, 0, -0.5]} c="#B04AD8" r="#FFD24A" s={[0.5, 0.6, 0.4]} />
  </>
);
