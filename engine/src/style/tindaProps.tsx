/** tindaProps — sari-sari store props (phone kit): coins that fall and bounce, an egg tray + a falling egg, the pink notebook
 *  (closed or open with its list of suki and a tally), a cash box (kaha), peso bills, candy jars, a coffee cup, a bowl of lugaw,
 *  a pandesal bag, a cardboard sign. All in metres, origin at the bottom centre unless said otherwise. */
import React from 'react';
import * as THREE from 'three';
import { TBox, TCyl, TSphere, useCanvasTex } from './toon';
import { clamp01 } from './kit';

type V3 = [number, number, number];

/** coins thrown from `from` at frame `at`: each flies on its own arc, bounces twice, rolls and lies flat (gravity, no pops) */
export const Coins: React.FC<{ f: number; at: number; from: V3; n?: number; floorY?: number; spread?: number; dir?: number; gone?: (i: number) => number }> = ({ f, at, from, n = 7, floorY = 0, spread = 1.1, dir = 1, gone }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t = (f - at) / 30; if (t < 0) return null;
      if (gone && f >= gone(i)) return null;   // picked up
      const a = (i * 2.399) % (Math.PI * 2), sp = spread * (0.45 + ((i * 37) % 10) / 18);
      const vx = Math.sin(a) * sp * 0.8, vz = (0.6 + Math.abs(Math.cos(a)) * 0.6) * sp * dir, vy = 1.6 + (i % 3) * 0.4;
      // flight + two bounces (energy 40 %), then rest
      let y = 0, tt = t, v = vy, h0 = from[1] - floorY, dx = 0, k = 1, settled = false;
      const g = 9.8;
      const tLand = (v + Math.sqrt(v * v + 2 * g * h0)) / g;
      if (tt < tLand) { y = h0 + v * tt - 0.5 * g * tt * tt; dx = tt; }
      else {
        tt -= tLand; dx = tLand; v = Math.sqrt(v * v + 2 * g * h0) * 0.35;
        for (let b = 0; b < 2; b++) { const tb = 2 * v / g; if (tt < tb) { y = v * tt - 0.5 * g * tt * tt; dx += tt * 0.5 * k; break; } tt -= tb; dx += tb * 0.5 * k; v *= 0.35; k *= 0.5; if (b === 1) settled = true; }
        if (settled) dx += Math.min(tt, 0.4) * 0.3;
      }
      const spin = settled ? Math.PI / 2 : t * (9 + i);
      return (
        <group key={i} position={[from[0] + vx * dx, floorY + 0.012 + Math.max(0, y), from[2] + vz * dx]} rotation={[spin, i, 0]}>
          <TCyl r={0.045} h={0.012} color={i % 3 === 0 ? '#C9CCD2' : '#E8C25A'} />
        </group>
      );
    })}
  </>
);

/** a tray of eggs (5 × 3); `drop` = frame the front-left egg rolls off and falls to `floorY` and splats */
export const EggTray: React.FC<{ pos: V3; f?: number; drop?: number; floorY?: number; rotY?: number }> = ({ pos, f = 0, drop, floorY = 0, rotY = 0 }) => {
  const t = drop === undefined ? -1 : (f - drop) / 30;
  const fallH = pos[1] - floorY, tFall = Math.sqrt((2 * fallH) / 9.8);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <TBox size={[0.42, 0.035, 0.27]} pos={[0, 0.018, 0]} color="#C9B48A" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = -0.16 + (i % 5) * 0.08, z = -0.08 + Math.floor(i / 5) * 0.08;
        if (i === 10 && t >= 0) {
          const roll = Math.min(t, 0.25), tf = Math.max(0, t - 0.25);
          if (tf < tFall) return <TSphere key={i} r={0.032} pos={[x - roll * 0.3, 0.06 - 0.5 * 9.8 * tf * tf, z + 0.22 + tf * 0.5]} scale={[0.85, 1.1, 0.85]} color="#F4E6CE" />;
          const sp = clamp01((tf - tFall) * 8);   // the splat: white spreads, yolk sits in the middle
          return (
            <group key={i} position={[x - 0.08, -fallH + 0.004, z + 0.22 + tFall * 0.5]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.03 + 0.07 * sp, 20]} /><meshStandardMaterial color="#F6F2E6" roughness={0.2} /></mesh>
              <TSphere r={0.028} pos={[0, 0.008, 0]} scale={[1, 0.45, 1]} color="#F2A818" />
              {[0, 1, 2].map((s) => <TBox key={s} size={[0.04, 0.008, 0.03]} pos={[Math.cos(s * 2.1) * 0.08 * sp, 0.005, Math.sin(s * 2.1) * 0.08 * sp]} rot={[0, s, 0]} color="#EDE0C6" />)}
            </group>
          );
        }
        return <TSphere key={i} r={0.032} pos={[x, 0.06, z]} scale={[0.85, 1.1, 0.85]} color={i % 4 === 0 ? '#E8C9A0' : '#F4E6CE'} />;
      })}
    </group>
  );
};

/** the pink notebook. open = 0 closed … 1 lying open; `names` on the left page, `tally` ticks + the number on the right page.
 *  Origin = the spine's middle; the closed book lies in the XZ plane (cover up). Size w × h (one page). */
export const PinkNotebook: React.FC<{ pos?: V3; rot?: V3; open?: number; w?: number; h?: number; names?: string[]; tally?: number; scale?: number }> = ({ pos = [0, 0, 0], rot, open = 0, w = 0.16, h = 0.22, names = [], tally = 0, scale = 1 }) => {
  const page = useCanvasTex(256, 352, (g) => {
    g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, 256, 352);
    g.strokeStyle = '#9CC4E8'; g.lineWidth = 2; for (let y = 40; y < 352; y += 26) { g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke(); }
    g.strokeStyle = '#E88A9A'; g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 352); g.stroke();
    g.fillStyle = '#28305A'; g.font = '700 19px Nunito, sans-serif';
    names.forEach((n, i) => g.fillText(n, 36, 34 + i * 26));
  }, [names.join('|')]);
  const right = useCanvasTex(256, 352, (g) => {
    g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, 256, 352);
    g.strokeStyle = '#9CC4E8'; g.lineWidth = 2; for (let y = 40; y < 352; y += 26) { g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke(); }
    g.strokeStyle = '#2A3A8A'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < tally; i++) {   // tally marks in groups of five (the fifth crosses the four)
      const grp = Math.floor(i / 5), j = i % 5, gx = 22 + (grp % 5) * 46, gy = 30 + Math.floor(grp / 5) * 44;
      g.beginPath();
      if (j < 4) { g.moveTo(gx + j * 9, gy); g.lineTo(gx + j * 9, gy + 30); } else { g.moveTo(gx - 4, gy + 26); g.lineTo(gx + 32, gy + 4); }
      g.stroke();
    }
    if (tally > 0) { g.fillStyle = '#D8304A'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText(String(tally), 128, 330); }
  }, [tally]);
  const a = open * Math.PI;   // the cover swings round the spine (z axis)
  return (
    <group position={pos} rotation={rot} scale={scale}>
      {/* back cover + pages block (right half, stays down) */}
      <TBox size={[w, 0.012, h]} pos={[w / 2, 0.006, 0]} color="#E85A9A" />
      <TBox size={[w * 0.96, 0.014, h * 0.96]} pos={[w / 2, 0.016, 0]} color="#FFFBEE" outline={0} />
      {open > 0.02 && <mesh position={[w / 2, 0.0235, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w * 0.94, h * 0.94]} /><meshStandardMaterial map={right} roughness={0.9} /></mesh>}
      {/* front cover + left page, hinged at the spine */}
      <group rotation={[0, 0, a]} position={[0, 0.024, 0]}>
        <TBox size={[w, 0.012, h]} pos={[w / 2, 0.006, 0]} color="#F06AA8" />
        <TBox size={[0.03, 0.002, h * 0.5]} pos={[w * 0.55, 0.013, 0]} color="#FFFFFF" outline={0} />
        {open > 0.5 && <mesh position={[w / 2, -0.001, 0]} rotation={[Math.PI / 2, 0, Math.PI]}><planeGeometry args={[w * 0.94, h * 0.94]} /><meshStandardMaterial map={page} roughness={0.9} side={THREE.DoubleSide} /></mesh>}
      </group>
      <TCyl r={0.008} h={h} pos={[0, 0.016, 0]} rot={[Math.PI / 2, 0, 0]} color="#C83A7A" />
    </group>
  );
};

/** the cash box (kaha): metal box with a lid that flips open; `empty` shows bare trays */
export const CashBox: React.FC<{ pos: V3; open?: number; empty?: boolean; rotY?: number }> = ({ pos, open = 0, empty = true, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <TBox size={[0.34, 0.1, 0.24]} pos={[0, 0.05, 0]} color="#3C6E9A" />
    <TBox size={[0.3, 0.02, 0.2]} pos={[0, 0.09, 0]} color="#22303C" outline={0} />
    {[-0.1, 0, 0.1].map((x) => <TBox key={x} size={[0.008, 0.03, 0.2]} pos={[x, 0.09, 0]} color="#5A6A78" outline={0} />)}
    {!empty && [-0.05, 0.05].map((x) => <TBox key={x} size={[0.08, 0.015, 0.14]} pos={[x, 0.1, 0]} color="#3A78C8" />)}
    <group position={[0, 0.1, -0.12]} rotation={[-open * 1.9, 0, 0]}>
      <TBox size={[0.35, 0.025, 0.25]} pos={[0, 0.012, 0.125]} color="#4A82B0" />
      <TBox size={[0.08, 0.02, 0.03]} pos={[0, 0.03, 0.2]} color="#C8C8C8" />
    </group>
  </group>
);

/** a stack of n blue ₱1,000 bills (lying flat), or folded in an envelope when `envelope` */
export const Bills: React.FC<{ pos: V3; n?: number; rot?: V3; envelope?: boolean }> = ({ pos, n = 2, rot, envelope }) => {
  const tex = useCanvasTex(256, 112, (g) => {
    g.fillStyle = '#6FA6D8'; g.fillRect(0, 0, 256, 112); g.strokeStyle = '#2A5A8A'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 100);
    g.fillStyle = '#1E3E6A'; g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('1000', 160, 72);
    g.beginPath(); g.arc(60, 56, 30, 0, Math.PI * 2); g.fillStyle = '#A8CBEA'; g.fill();
  }, []);
  return (
    <group position={pos} rotation={rot}>
      {envelope && <TBox size={[0.24, 0.012, 0.13]} pos={[0, 0.006, 0]} color="#F2E8CC" />}
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[(i - (n - 1) / 2) * 0.03, 0.014 + i * 0.002, envelope ? -0.03 : i * 0.01]} rotation={[-Math.PI / 2, 0, i * 0.08]}>
          <planeGeometry args={[0.2, 0.088]} /><meshStandardMaterial map={tex} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

/** a glass candy jar with a red lid and coloured candies */
export const CandyJar: React.FC<{ pos: V3; candy?: string[] }> = ({ pos, candy = ['#E84A3C', '#F2C230', '#47B05A', '#D63C8C'] }) => (
  <group position={pos}>
    {Array.from({ length: 14 }, (_, i) => <TSphere key={i} r={0.025} pos={[Math.cos(i * 2.4) * 0.04, 0.03 + Math.floor(i / 5) * 0.04, Math.sin(i * 2.4) * 0.04]} color={candy[i % candy.length]} outline={0} />)}
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.075, 0.075, 0.2, 24, 1, true]} /><meshPhysicalMaterial color="#E8F4FF" transparent opacity={0.28} roughness={0.05} transmission={0} side={THREE.DoubleSide} /></mesh>
    <TCyl r={0.08} h={0.04} pos={[0, 0.215, 0]} color="#D8302A" />
  </group>
);

/** a coffee cup with steam (`f` animates the steam) */
export const CoffeeCup: React.FC<{ pos?: V3; f?: number; s?: number }> = ({ pos = [0, 0, 0], f = 0, s = 1 }) => (
  <group position={pos} scale={s}>
    <TCyl r={0.045} r2={0.036} h={0.09} pos={[0, 0.045, 0]} color="#FFFFFF" />
    <TCyl r={0.04} h={0.004} pos={[0, 0.088, 0]} color="#5A3220" outline={0} />
    <mesh position={[0.05, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.022, 0.007, 8, 16, Math.PI]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
    {[0, 1, 2].map((i) => { const u = ((f / 40 + i / 3) % 1); return <mesh key={i} position={[Math.sin(u * 6 + i) * 0.012, 0.11 + u * 0.14, 0]}><sphereGeometry args={[0.014 + u * 0.02, 8, 6]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.35 * (1 - u)} depthWrite={false} /></mesh>; })}
  </group>
);

/** a bowl of hot lugaw with an egg slice and green onions, steaming */
export const LugawBowl: React.FC<{ pos?: V3; f?: number }> = ({ pos = [0, 0, 0], f = 0 }) => (
  <group position={pos}>
    <TCyl r={0.09} r2={0.05} h={0.07} pos={[0, 0.035, 0]} color="#F2F2EE" />
    <TCyl r={0.083} h={0.004} pos={[0, 0.066, 0]} color="#F4E8C6" outline={0} />
    <TSphere r={0.022} pos={[0.02, 0.07, 0]} scale={[1, 0.4, 1]} color="#F2B018" outline={0} />
    {[0, 1, 2, 3, 4].map((i) => <TBox key={i} size={[0.012, 0.004, 0.012]} pos={[Math.cos(i * 1.3) * 0.05, 0.07, Math.sin(i * 1.3) * 0.05]} color="#4FA246" outline={0} />)}
    {[0, 1, 2, 3].map((i) => { const u = ((f / 45 + i / 4) % 1); return <mesh key={i} position={[Math.sin(u * 5 + i * 2) * 0.03, 0.09 + u * 0.18, Math.cos(i) * 0.02]}><sphereGeometry args={[0.02 + u * 0.03, 8, 6]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.3 * (1 - u)} depthWrite={false} /></mesh>; })}
  </group>
);

/** a brown paper bag of pandesal (open top, two rolls peeking out) */
export const PandesalBag: React.FC<{ pos?: V3 }> = ({ pos = [0, 0, 0] }) => (
  <group position={pos}>
    <TBox size={[0.12, 0.16, 0.08]} pos={[0, 0.08, 0]} color="#C8A070" />
    {[-0.025, 0.025].map((x) => <TSphere key={x} r={0.035} pos={[x, 0.165, 0]} scale={[1, 0.8, 0.9]} color="#D8984A" />)}
  </group>
);
