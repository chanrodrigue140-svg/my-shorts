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

export const Tricycle: React.FC<{ pos: V3; rotY?: number; f: number; color?: string; accent?: string; name?: string; plate?: string; spin?: number; smoke?: number; running?: boolean; night?: boolean; ribbon?: boolean; /** a plain motorcycle with a delivery box, no sidecar or roof */ solo?: boolean; children?: React.ReactNode }> =
  ({ pos, rotY = 0, f, color = '#2E6FD0', accent = '#F2C230', name = 'TONYO', plate = '014', spin = 0, smoke = 0, running, night, ribbon, solo, children }) => {
    const a = spin / 0.27, y = running ? Math.sin(f * 1.9) * 0.008 + Math.sin(spin * 1.7) * 0.012 : 0;
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        <Wheel pos={[0, 0.32, 0.72]} a={a} /><Wheel pos={[0, 0.32, -0.72]} a={a} />{!solo && <Wheel pos={[-1.5, 0.3, -0.3]} r={0.25} a={a} />}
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
          {solo && <group position={[0, 1.08, -0.82]}><TBox size={[0.6, 0.56, 0.52]} color="#E8453A" /><TBox size={[0.63, 0.07, 0.55]} pos={[0, 0.29, 0]} color="#B8302A" /><Sign text="DELIVERY" pos={[0, 0, -0.27]} rot={[0, Math.PI, 0]} w={0.5} h={0.2} bg="#FFF6DC" fg="#C0302A" border="#C0302A" size={0.6} />{[-1, 1].map((s) => <Sign key={s} text="DELIVERY" pos={[s * 0.3, 0, 0]} rot={[0, s * Math.PI / 2, 0]} w={0.44} h={0.2} bg="#FFF6DC" fg="#C0302A" border="#C0302A" size={0.6} />)}</group>}
          {!solo && <>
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
          </>}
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

/** a parked or moving passenger jeepney from outside: front +z, 4.6 m long, floor y 0.55; the open back at z -2.3 */
export const JeepOutside: React.FC<{ pos: V3; rotY?: number; f: number; color?: string; route?: string; night?: boolean; spin?: number }> = ({ pos, rotY = 0, f, color = '#D8382E', route = 'CUBAO', night, spin = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[[-0.75, 1.45], [0.75, 1.45], [-0.75, -1.4], [0.75, -1.4]].map(([x, z], i) => <Wheel key={i} pos={[x, 0.36, z]} r={0.3} a={spin / 0.3} />)}
    <group position={[0, Math.sin(f * 1.3) * 0.006, 0]}>
      <TBox size={[1.5, 0.12, 4.4]} pos={[0, 0.58, 0]} color="#5A6068" />
      {[-1, 1].map((s) => <group key={s}>
        <TBox size={[0.08, 0.62, 3.0]} pos={[s * 0.78, 0.92, -0.7]} color={color} /><TBox size={[0.09, 0.1, 3.02]} pos={[s * 0.785, 0.78, -0.7]} color="#F2C230" outline={0} /><TBox size={[0.09, 0.06, 3.02]} pos={[s * 0.785, 1.08, -0.7]} color="#2E6FD0" outline={0} />
        {[-2.15, -1.4, -0.65, 0.1, 0.8].map((z) => <TBox key={z} size={[0.07, 0.75, 0.07]} pos={[s * 0.78, 1.58, z]} color="#C9CED6" />)}
        <Sign text={route} pos={[s * 0.85, 0.92, -0.5]} rot={[0, s * Math.PI / 2, 0]} w={1.3} h={0.26} bg="#FFF6DC" fg="#C0302A" border="#2E6FD0" size={0.72} />
        <TBox size={[0.4, 0.09, 2.7]} pos={[s * 0.5, 0.98, -0.75]} color="#8A2A30" /><TBox size={[0.34, 0.4, 1.0]} pos={[s * 0.66, 0.72, 1.55]} color="#C9CED6" round={0.12} />
        <TCyl r={0.13} h={0.1} pos={[s * 0.5, 0.95, 2.18]} rot={[Math.PI / 2, 0, 0]} color="#FFF4C8" emissive="#FFE9A0" emissiveIntensity={night ? 2 : 0.4} />
        {night && <Glow pos={[s * 0.5, 0.95, 2.3]} size={0.9} color="#FFE8A8" opacity={0.6} />}
      </group>)}
      <TBox size={[1.0, 0.6, 1.2]} pos={[0, 0.92, 1.5]} color="#D8DDE4" round={0.08} />{[0, 1, 2, 3, 4, 5].map((i) => <TBox key={i} size={[0.05, 0.46, 0.03]} pos={[-0.35 + i * 0.14, 0.88, 2.12]} color="#6A7078" outline={0} />)}
      <TBox size={[1.6, 0.12, 0.16]} pos={[0, 0.5, 2.25]} color="#C9CED6" />
      <TBox size={[1.75, 0.1, 3.9]} pos={[0, 2.0, -0.55]} color={color} round={0.04} /><TBox size={[1.5, 0.06, 3.5]} pos={[0, 2.07, -0.55]} color="#F2C230" round={0.03} />
      <Sign text={route} pos={[0, 2.08, 1.42]} w={1.4} h={0.3} bg="#1E5AA8" fg="#FFF6DC" border="#F2C230" size={0.75} />
      {night && <><Glow pos={[0, 1.8, -0.6]} size={1.6} color="#C8A0FF" opacity={0.5} /><pointLight position={[0, 1.75, -0.6]} color="#D8B8FF" intensity={3} distance={3.5} /></>}
    </group>
  </group>
);
