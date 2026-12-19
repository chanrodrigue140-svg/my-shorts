/** Jeepney — the inside of a passenger jeepney at night, moving (phone kit, inaapi 2026-12-19).
 *  Floor at y 0.45, aisle along z (front/driver at z -2.6, open back at z +2.0), benches along x ±0.62 (seat top y 0.88),
 *  open side windows above the benches (y 1.25..1.75) where street lights and lit houses slide past (the jeep drives toward -z).
 *  Roof y 2.05 with steel grab rails, a warm violet tube light, the driver's mirror with hanging rosary and a sign board.
 *  Seated passengers sit at x ±0.45 facing the aisle (rotY ±π/2), hip on the bench. Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome } from '../style/exterior';

const L = 4.6, Z0 = -2.6;
export const Jeepney: React.FC<{ f: number; speed?: number }> = ({ f, speed = 6 }) => {
  const bump = Math.sin(f * 0.9) * 0.006 + Math.sin(f * 0.37) * 0.008;   // the road under the wheels
  const run = (f / 30) * speed;
  return (
    <>
      <SkyDome time="night" f={f} />
      <fog attach="fog" args={['#141A30', 8, 34]} />
      <Lights keyColor="#7E95E8" keyPos={[3, 4, 2]} keyI={0.9} fill="#3A4C9A" fillI={0.8} amb={0.18} shadowBox={4} target={[0, 1, 0]} />
      {/* the world outside slides past: street lights (sodium orange), lit windows of houses, posts */}
      {Array.from({ length: 10 }, (_, i) => {
        const side = i % 2 ? 1 : -1, z = ((i * 5.3 + run) % 44) - 30;
        return (
          <group key={i} position={[side * (3.2 + (i % 3) * 0.4), 0, z]}>
            <TCyl r={0.06} h={4.5} pos={[0, 2.25, 0]} color="#3A3A44" outline={0} />
            <TSphere r={0.12} pos={[-side * 0.5, 4.4, 0]} color="#FFB050" emissive="#FFA040" emissiveIntensity={3} outline={0} />
            <Glow pos={[-side * 0.5, 4.4, 0]} size={1.4} color="#FFB060" opacity={0.6} />
            <TBox size={[0.1, 3.0, 2.4]} pos={[side * 1.6, 1.5, 1.6]} color={['#3A3046', '#2E3A4A', '#40342E'][i % 3]} outline={0} />
            <TBox size={[0.12, 0.6, 0.7]} pos={[side * 1.52, 1.8, 1.6]} color="#FFD890" emissive="#FFC870" emissiveIntensity={1.4} outline={0} />
          </group>
        );
      })}
      {/* street lights sweep through the windows: a warm light passing along the jeep */}
      {[0, 1].map((i) => { const z = ((i * 22 + run * 1.0) % 44) - 22; return <pointLight key={i} position={[i ? 2.4 : -2.4, 2.6, z * 0.3]} color="#FFA850" intensity={Math.max(0, 10 - Math.abs(z) * 1.6)} distance={5} />; })}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#2A2A30" roughness={0.9} /></mesh>

      <group position={[0, bump, 0]}>
        {/* body shell: floor, low side walls, pillars, roof */}
        <TBox size={[1.7, 0.08, L]} pos={[0, 0.41, Z0 + L / 2]} color="#4A3A30" />
        <mesh position={[0, 0.455, Z0 + L / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.0, L]} /><meshStandardMaterial color="#5A5048" roughness={0.6} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <TBox size={[0.06, 0.8, L]} pos={[s * 0.85, 0.85, Z0 + L / 2]} color="#C8302A" />
            <TBox size={[0.07, 0.1, L]} pos={[s * 0.86, 1.22, Z0 + L / 2]} color="#E8E0D0" />
            {Array.from({ length: 6 }, (_, i) => <TBox key={i} size={[0.06, 0.85, 0.07]} pos={[s * 0.85, 1.68, Z0 + 0.2 + i * 0.85]} color="#D8D8E0" />)}
            <TBox size={[0.07, 0.25, L]} pos={[s * 0.86, 1.92, Z0 + L / 2]} color="#2E6FB8" />
            {/* the bench: vinyl seat + backrest */}
            <TBox size={[0.4, 0.1, L - 0.4]} pos={[s * 0.62, 0.83, Z0 + L / 2 + 0.1]} color="#8A2A30" />
            <TBox size={[0.06, 0.38, L - 0.4]} pos={[s * 0.8, 1.1, Z0 + L / 2 + 0.1]} color="#9A3038" />
            <TBox size={[0.36, 0.36, L - 0.4]} pos={[s * 0.64, 0.63, Z0 + L / 2 + 0.1]} color="#5A3A30" outline={0} />
            {/* grab rail along the roof */}
            <TCyl r={0.018} h={L} pos={[s * 0.42, 1.95, Z0 + L / 2]} rot={[Math.PI / 2, 0, 0]} color="#C8CCD4" />
          </group>
        ))}
        <TBox size={[1.8, 0.08, L + 0.2]} pos={[0, 2.08, Z0 + L / 2]} color="#E8E2D6" />
        {/* the tube light, a violet glow (jeepney style) */}
        <TBox size={[0.06, 0.04, 1.6]} pos={[0, 2.02, Z0 + 2.0]} color="#E8D0FF" emissive="#C890FF" emissiveIntensity={2} outline={0} />
        <pointLight position={[0, 1.9, Z0 + 2.0]} color="#D8B0FF" intensity={3.2} distance={4} />
        <pointLight position={[0, 1.6, Z0 + 3.8]} color="#FFD0A0" intensity={1.4} distance={3} />
        {/* the driver's front: partition, windshield glow, mirror, rosary, route board */}
        <TBox size={[1.7, 0.5, 0.06]} pos={[0, 1.15, Z0]} color="#C8302A" />
        <TBox size={[1.6, 0.55, 0.04]} pos={[0, 1.65, Z0 - 0.4]} color="#1A2238" emissive="#283A6A" emissiveIntensity={0.5} outline={0} />
        <TBox size={[0.3, 0.08, 0.03]} pos={[0, 1.88, Z0 - 0.3]} color="#2A2A2A" />
        {[0, 1, 2, 3, 4, 5].map((i) => <TSphere key={i} r={0.012} pos={[Math.sin(f / 18) * 0.02 * i / 5, 1.82 - i * 0.03, Z0 - 0.3]} color="#E8E0D0" outline={0} />)}
        <Sign text="QUIAPO - CUBAO" pos={[0, 1.88, Z0 + 0.05]} w={0.9} h={0.16} bg="#F2C230" fg="#1A1A1A" border="#1A1A1A" size={0.6} />
        {/* coin box and a plastic bag on the floor, a fare sign */}
        <Sign text="BAYAD PO" pos={[-0.86, 1.4, Z0 + 0.6]} rot={[0, Math.PI / 2, 0]} w={0.3} h={0.12} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.5} />
        <TBox size={[0.18, 0.2, 0.14]} pos={[0.2, 0.56, Z0 + 1.6]} color="#E8E8F0" />
      </group>
    </>
  );
};
