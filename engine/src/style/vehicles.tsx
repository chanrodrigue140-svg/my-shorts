/** vehicles — a Filipino tricycle (motorcycle + covered sidecar) for any street (phone kit, tonyo 2026-12-23).
 *  Local space: origin = ground under the motorcycle, front = +z, sidecar on the driver's right (x -0.95).
 *  Seats: put a seated person (a: 'sit') at DRIVER / PASSENGER in this group (children), rotY 0 = facing forward.
 *  `spin` = metres travelled (turns the wheels) · `smoke` 0..1 = engine trouble · `shake` = engine running · `hood` the name on the roof board. */
import React from 'react';
import { TBox, TCyl, TSphere, TTorus } from './toon';
import { Sign, Glow } from './kit';

type V3 = [number, number, number];
export const DRIVER: V3 = [0, 0.3, -0.28];
export const PASSENGER: V3 = [-1.0, 0.12, -0.2];
const CHROME = '#C9CED6', TYRE = '#26262A';

const Wheel: React.FC<{ pos: V3; r?: number; a: number }> = ({ pos, r = 0.27, a }) => (
  <group position={pos} rotation={[a, 0, 0]}>
    <TTorus R={r} r={0.055} rot={[0, Math.PI / 2, 0]} color={TYRE} />
    <TCyl r={0.06} h={0.12} rot={[0, 0, Math.PI / 2]} color={CHROME} />
    {[0, 1, 2, 3].map((i) => <TBox key={i} size={[0.02, r * 2, 0.02]} rot={[(i * Math.PI) / 4, 0, 0]} color={CHROME} outline={0} round={0} />)}
  </group>
);

export const Smoke: React.FC<{ pos: V3; f: number; k: number }> = ({ pos, f, k }) => (
  <group position={pos}>
    {k > 0 && Array.from({ length: 9 }, (_, i) => {
      const u = ((f + i * 7) % 63) / 63;
      return <TSphere key={i} r={0.07 + u * 0.2} pos={[Math.sin(i * 2.3 + u * 3) * 0.16 * (0.4 + u), u * 1.5, Math.cos(i * 1.7) * 0.12]} color="#8E8E94" outline={0} cast={false} opacity={0.62 * (1 - u) * k} />;
    })}
  </group>
);

export const Tricycle: React.FC<{ pos: V3; rotY?: number; f: number; color?: string; accent?: string; name?: string; plate?: string; spin?: number; smoke?: number; running?: boolean; night?: boolean; ribbon?: boolean; children?: React.ReactNode }> =
  ({ pos, rotY = 0, f, color = '#2E6FD0', accent = '#F2C230', name = 'TONYO', plate = '014', spin = 0, smoke = 0, running, night, ribbon, children }) => {
    const a = spin / 0.27, y = running ? Math.sin(f * 1.9) * 0.008 + Math.sin(spin * 1.7) * 0.012 : 0;
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        <Wheel pos={[0, 0.32, 0.72]} a={a} /><Wheel pos={[0, 0.32, -0.72]} a={a} /><Wheel pos={[-1.5, 0.3, -0.3]} r={0.25} a={a} />
        <group position={[0, y, 0]}>
          {/* ── motorcycle ── */}
          <TBox size={[0.2, 0.2, 0.6]} pos={[0, 0.78, 0.2]} rot={[-0.12, 0, 0]} color={color} round={0.09} />
          <TBox size={[0.26, 0.1, 0.72]} pos={[0, 0.72, -0.42]} color="#2A2226" round={0.05} />
          <TBox size={[0.24, 0.3, 0.36]} pos={[0, 0.42, 0.1]} color="#7C828C" round={0.05} />
          {[0, 1, 2].map((i) => <TBox key={i} size={[0.3, 0.025, 0.3]} pos={[0, 0.36 + i * 0.07, 0.1]} color="#5A6068" outline={0} />)}
          <TBox size={[0.06, 0.06, 1.3]} pos={[0, 0.34, 0]} color="#3A3E46" />
          <TCyl r={0.045} h={0.8} pos={[0.17, 0.3, -0.5]} rot={[Math.PI / 2, 0, 0]} color={CHROME} />
          {[-0.09, 0.09].map((x) => <TCyl key={x} r={0.024} h={0.85} pos={[x, 0.68, 0.62]} rot={[-0.28, 0, 0]} color={CHROME} />)}
          <TBox size={[0.17, 0.04, 0.42]} pos={[0, 0.64, 0.74]} color={color} round={0.02} />
          <TCyl r={0.022} h={0.66} pos={[0, 1.04, 0.46]} rot={[0, 0, Math.PI / 2]} color={CHROME} />
          {[-0.3, 0.3].map((x) => <TCyl key={x} r={0.034} h={0.13} pos={[x, 1.04, 0.46]} rot={[0, 0, Math.PI / 2]} color="#1E1E22" />)}
          {[-0.3, 0.3].map((x) => <group key={x} position={[x * 1.1, 1.18, 0.48]}><TCyl r={0.06} h={0.02} rot={[Math.PI / 2, 0, 0]} color="#A8C4D8" /></group>)}
          <TCyl r={0.12} h={0.12} pos={[0, 0.92, 0.6]} rot={[Math.PI / 2, 0, 0]} color={CHROME} />
          <TCyl r={0.095} h={0.02} pos={[0, 0.92, 0.67]} rot={[Math.PI / 2, 0, 0]} color="#FFF4C8" emissive="#FFE9A0" emissiveIntensity={night ? 2 : 0.4} outline={0} />
          {night && <Glow pos={[0, 0.92, 0.75]} size={0.9} color="#FFE8A8" opacity={0.7} />}
          {/* ── sidecar ── */}
          <group position={[-0.98, 0, 0]}>
            <TBox size={[0.92, 0.07, 1.5]} pos={[0, 0.3, 0]} color="#4A4E56" />
            <TBox size={[0.96, 0.62, 0.06]} pos={[0, 0.62, 0.74]} color={color} />
            <TBox size={[0.98, 0.07, 0.08]} pos={[0, 0.95, 0.74]} color={CHROME} />
            <TBox size={[0.6, 0.06, 0.02]} pos={[0, 0.78, 0.78]} color={accent} outline={0} />
            <Sign text={plate} pos={[0, 0.56, 0.75]} w={0.46} h={0.24} bg="#F6F2E4" fg="#1E2A4A" border={accent} size={0.72} />
            {[-0.36, 0.36].map((x) => <TSphere key={x} r={0.05} pos={[x, 0.5, 0.78]} color="#FF9A3C" emissive="#FF8020" emissiveIntensity={0.5} />)}
            <TBox size={[0.06, 0.6, 0.62]} pos={[-0.46, 0.6, 0.42]} color={color} />
            <TBox size={[0.06, 0.6, 0.6]} pos={[-0.46, 0.6, -0.46]} color={color} />
            <TBox size={[0.03, 0.08, 1.4]} pos={[-0.5, 0.72, 0]} color={accent} outline={0} />
            <TBox size={[0.94, 1.25, 0.06]} pos={[0, 0.95, -0.74]} color={color} />
            <TBox size={[0.8, 0.12, 0.42]} pos={[0, 0.5, -0.44]} color="#8A2A30" round={0.05} />
            <TBox size={[0.8, 0.5, 0.1]} pos={[0, 0.82, -0.66]} color="#8A2A30" round={0.05} />
            <TBox size={[0.3, 0.05, 0.5]} pos={[-0.42, 0.24, 0]} color={CHROME} />
          </group>
          {/* ── the roof over both, on chrome posts ── */}
          {[[-1.42, 0.72], [-0.54, 0.72], [-1.42, -0.72], [-0.54, -0.72], [0.36, -0.7]].map(([x, z], i) => <TCyl key={i} r={0.024} h={1.25} pos={[x, 1.42, z]} color={CHROME} />)}
          <TBox size={[2.0, 0.09, 1.72]} pos={[-0.55, 2.08, 0]} color={color} round={0.04} />
          <TBox size={[1.7, 0.06, 1.45]} pos={[-0.55, 2.14, 0]} color={accent} round={0.03} />
          <Sign text={name} pos={[-0.55, 2.06, 0.86]} w={1.5} h={0.26} bg={accent} fg="#1E1A2A" border={color} size={0.75} />
          {Array.from({ length: 9 }, (_, i) => <TBox key={i} size={[0.05, 0.13, 0.01]} pos={[-1.4 + i * 0.21, 1.94, 0.84]} rot={[Math.sin(f * 0.2 + i) * 0.25, 0, 0]} color={i % 2 ? accent : '#F4F0E6'} outline={0} round={0} />)}
          {ribbon && <group position={[-0.98, 1.05, 0.82]}>
            <TBox size={[0.1, 0.62, 0.03]} pos={[0, -0.35, 0]} color="#E8304A" />
            {[-1, 1].map((s) => <TSphere key={s} r={0.13} pos={[s * 0.13, 0.02, 0]} scale={[1, 0.7, 0.4]} color="#E8304A" />)}<TSphere r={0.06} color="#C01E38" />
          </group>}
          {children}
        </group>
        <Smoke pos={[0.05, 0.55, 0.15]} f={f} k={smoke} />
      </group>
    );
  };
