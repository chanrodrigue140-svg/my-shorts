/** SpotStage — a small theatre stage for explaining ideas (phone kit, jomar 2026-12-24). Stage boards at y 0, curtain at z -2.4, front edge z 2.
 *  `spots`: lights falling on floor points [x, z, strength 0..1, colour?], each with a lamp, a beam and a floor pool. `title` hangs above. Seats with audience heads at z 3..4 (low). */
import React from 'react';
import { Lights, Glow, Sign, LightShaft } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';

export type Spot = [number, number, number, string?];
export const SpotStage: React.FC<{ f: number; spots: Spot[]; title?: string; sub?: string; bright?: number }> = ({ f, spots, title, sub, bright = 0.5 }) => (
  <>
    <color attach="background" args={['#1A1026']} />
    <Lights keyColor="#FFE8C8" keyPos={[1.5, 6, 5]} keyI={0.7 + bright * 1.6} fill="#8A78C0" fillI={0.7 + bright * 0.4} amb={0.35} shadowBox={5} target={[0, 0.8, 0]} rim="#B8A0F0" />
    <Floor kind="planks" a="#9A6440" b="#885636" size={[10, 5]} repeat={[6, 5]} pos={[0, 0, -0.4]} /><TBox size={[10, 0.5, 0.2]} pos={[0, -0.25, 2.1]} color="#5A3420" /><Floor kind="carpet" a="#4A2238" b="#3E1C30" size={[14, 6]} repeat={[8, 4]} pos={[0, -0.5, 5]} />
    {/* the curtain in folds, valance, side drapes, proscenium */}
    <Wall kind="fabric" a="#8E1E32" b="#7A182A" size={[10, 5]} pos={[0, 2.5, -2.5]} repeat={[6, 3]} />{Array.from({ length: 24 }, (_, i) => <TCyl key={i} r={0.2} h={4.8} pos={[-4.7 + i * 0.41, 2.4, -2.36]} color={i % 2 ? '#A8243A' : '#961E34'} outline={0} />)}
    <TBox size={[10, 0.12, 0.3]} pos={[0, 0.06, -2.2]} color="#D8A83C" outline={0} />
    {[-1, 1].map((s) => <group key={s}>{[0, 1, 2].map((i) => <TCyl key={i} r={0.24} h={4.8} pos={[s * (3.3 + i * 0.36), 2.4, -0.4 + i * 0.3 + Math.sin(f * 0.03 + i) * 0.01]} color="#B02840" />)}<TBox size={[0.5, 5, 0.5]} pos={[s * 4.6, 2.5, 1.2]} color="#D8A83C" /></group>)}
    {Array.from({ length: 11 }, (_, i) => <TSphere key={i} r={0.44} pos={[-4 + i * 0.8, 4.55, 0.7]} scale={[1, 0.8, 0.4]} color={i % 2 ? '#B02840' : '#98203A'} />)}<TBox size={[10, 0.4, 0.4]} pos={[0, 4.95, 0.8]} color="#D8A83C" /><TCyl r={0.04} h={9} pos={[0, 4.15, -0.2]} rot={[0, 0, Math.PI / 2]} color="#3A3A44" />
    {Array.from({ length: 12 }, (_, i) => <group key={i}><TCyl r={0.08} h={0.1} pos={[-3.6 + i * 0.65, 0.04, 1.9]} color="#D8A83C" /><TSphere r={0.05} pos={[-3.6 + i * 0.65, 0.11, 1.9]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={1.4 + Math.sin(f * 0.12 + i) * 0.4} outline={0} /></group>)}
    {title && <group position={[0, 2.72, -1.7]}>{[-1.3, 1.3].map((x) => <TCyl key={x} r={0.012} h={2.0} pos={[x, 1.2, 0]} color="#888" outline={0} />)}<Sign text={title} sub={sub} pos={[0, 0, 0]} w={3.3} h={0.8} bg="#FFF6DC" fg="#8E1E32" border="#D8A83C" size={sub ? 0.46 : 0.56} /></group>}
    {spots.map(([x, z, k, c = '#FFF0C0'], i) => k <= 0 ? null : <group key={i}>
      <TCyl r={0.13} r2={0.17} h={0.3} pos={[x * 0.92, 3.98, z - 0.25]} color="#2A2A34" /><LightShaft pos={[x, 1.98, z]} h={3.96} r={0.78} color={c} opacity={0.075 * k} />
      <mesh position={[x, 0.012 + i * 0.001, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.8, 36]} /><meshBasicMaterial color={c} transparent opacity={0.42 * k} depthWrite={false} /></mesh><Glow pos={[x * 0.92, 3.8, z - 0.2]} size={0.9} color={c} opacity={0.7 * k} /></group>)}
    {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-2.4 + i * 0.8, -0.5, 4.1]}><TBox size={[0.64, 0.75, 0.16]} pos={[0, 0.2, 0]} color="#5A1828" round={0.08} /></group>)}
  </>
);
