/** dress — ready-made detail that makes a place look lived in (phone kit, 2026-12-24, user: improve my places). Drop them into any set.
 *  Rug, PhotoWall, FoodSpread (a Filipino handaan), Sideboard (TV, thermos, plants), KitchenRack, FishballCart, StreetClutter, Escalator, Sconce, Confetti. */
import React from 'react';
import { TBox, TCyl, TSphere, TTorus, useCanvasTex } from './toon';
import { Glow, Sign } from './kit';

type V3 = [number, number, number];
const PI = Math.PI;

/** a woven mat: border, diamonds, fringe */
export const Rug: React.FC<{ pos: V3; w: number; d: number; a?: string; b?: string; c?: string }> = ({ pos, w, d, a = '#A8303A', b = '#F2C878', c = '#2E5A7A' }) => {
  const tex = useCanvasTex(1024, Math.round((1024 * d) / w), (g) => { const W = 1024, H = Math.round((1024 * d) / w);
    g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 16; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 6; g.strokeRect(62, 62, W - 124, H - 124);
    const n = 7, m = Math.max(2, Math.round((n * H) / W)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = 90 + ((i + 0.5) * (W - 180)) / n, y = 90 + ((j + 0.5) * (H - 180)) / m, r = Math.min((W - 180) / n, (H - 180) / m) * 0.44;
      [[1, b], [0.68, c], [0.34, '#F6EAD0']].forEach(([k, col]) => { g.fillStyle = col as string; g.beginPath(); g.moveTo(x, y - r * (k as number)); g.lineTo(x + r * (k as number), y); g.lineTo(x, y + r * (k as number)); g.lineTo(x - r * (k as number), y); g.closePath(); g.fill(); }); }
    g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 2; for (let y = 0; y < H; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }, [w, d, a, b, c]);
  return <group position={pos}><mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.014, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {[-1, 1].map((s) => Array.from({ length: Math.round(d / 0.09) }, (_, i) => <TBox key={`${s}${i}`} size={[0.09, 0.008, 0.02]} pos={[s * (w / 2 + 0.04), 0.008, -d / 2 + 0.05 + i * 0.09]} color="#F2E2C0" outline={0} round={0} />))}</group>;
};

/** a wall of small framed class and family pictures; faces +z */
export const PhotoWall: React.FC<{ pos: V3; n?: number; cols?: number; s?: number }> = ({ pos, n = 6, cols = 3, s = 1 }) => {
  const tex = useCanvasTex(600, 200, (g) => [0, 1, 2].forEach((k) => { g.fillStyle = ['#BFD8E8', '#F0D8A8', '#D0E0B8'][k]; g.fillRect(k * 200, 0, 200, 200); g.fillStyle = ['#8AB478', '#B88A5A', '#6A9A8A'][k]; g.fillRect(k * 200, 140, 200, 60);
    for (let i = 0; i < 2 + k; i++) { const x = k * 200 + 100 + (i - (1 + k) / 2) * 44, y = 100 + (i % 2) * 8; g.fillStyle = ['#D8402E', '#2E6FD0', '#F2C230', '#22A67A'][(i + k) % 4]; g.beginPath(); g.ellipse(x, y + 62, 23, 42, 0, 0, 7); g.fill(); g.fillStyle = '#1F1A17'; g.beginPath(); g.arc(x, y - 3, 23, 0, 7); g.fill(); g.fillStyle = ['#E8B48A', '#B8804E'][i % 2]; g.beginPath(); g.arc(x, y + 3, 18, 0, 7); g.fill(); g.strokeStyle = '#2A1A14'; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 5, 8, 0.2, PI - 0.2); g.stroke(); } }), []);
  return <group position={pos} scale={s}>{Array.from({ length: n }, (_, i) => { const x = ((i % cols) - (cols - 1) / 2) * 0.42, y = -Math.floor(i / cols) * 0.4 + ((i * 7) % 3) * 0.02, t = tex.clone(); t.repeat.set(1 / 3, 1); t.offset.set((i % 3) / 3, 0); t.needsUpdate = true;
    return <group key={i} position={[x, y, 0]} rotation={[0, 0, ((i * 5) % 3 - 1) * 0.025]}><TBox size={[0.36, 0.33, 0.03]} color={['#6A3E24', '#D8A83C', '#F6EEDC'][i % 3]} round={0.01} /><mesh position={[0, 0, 0.018]}><planeGeometry args={[0.29, 0.26]} /><meshStandardMaterial map={t} roughness={0.6} /></mesh></group>; })}</group>;
};

/** a full Filipino party table: lumpia tower, pancit, rice mound, lechon manok, leche flan, fruit, cake. Lay it on a table top (y = the top). keep = clear half-width in the middle */
export const FoodSpread: React.FC<{ pos: V3; cake?: boolean }> = ({ pos, cake = true }) => {
  const Tray: React.FC<{ p: V3; c?: string; children: React.ReactNode; w?: number }> = ({ p, c = '#6AA84A', children, w = 0.2 }) => <group position={p}><TCyl r={w} h={0.018} pos={[0, 0.01, 0]} color="#D8DCE2" /><TCyl r={w * 0.9} h={0.012} pos={[0, 0.022, 0]} color={c} outline={0} />{children}</group>;
  return <group position={pos}>
    <Tray p={[-1.18, 0, 0.18]}>{[0, 1, 2, 3].map((l) => Array.from({ length: 5 - l }, (_, i) => <TCyl key={`${l}${i}`} r={0.026} h={0.2} pos={[(i - (4 - l) / 2) * 0.054, 0.05 + l * 0.046, 0]} rot={[PI / 2, 0, 0]} color={(i + l) % 2 ? '#C8823C' : '#D8954A'} />))}</Tray>
    <Tray p={[1.18, 0, 0.18]}>{Array.from({ length: 26 }, (_, i) => <TTorus key={i} R={0.05 + (i % 4) * 0.022} r={0.007} pos={[Math.sin(i * 2.3) * 0.05, 0.035 + i * 0.0035, Math.cos(i * 1.7) * 0.05]} rot={[PI / 2 + Math.sin(i) * 0.3, Math.cos(i * 2) * 0.3, 0]} color={i % 2 ? '#E8BC62' : '#D8A84A'} outline={0} />)}{[0, 1, 2, 3, 4, 5, 6].map((i) => <TBox key={i} size={[0.045, 0.02, 0.03]} pos={[Math.sin(i * 1.9) * 0.09, 0.125, Math.cos(i * 2.6) * 0.08]} rot={[0, i, 0]} color={['#E8622E', '#5AA84A', '#F6E8D0'][i % 3]} outline={0} />)}</Tray>
    <Tray p={[-0.7, 0, -0.22]} w={0.17} c="#F6F2E8"><TSphere r={0.13} pos={[0, 0.02, 0]} scale={[1, 0.75, 1]} color="#FFFDF6" /></Tray>
    <Tray p={[0.74, 0, -0.22]} w={0.2}><TSphere r={0.12} pos={[0, 0.1, 0]} scale={[1.3, 0.85, 0.95]} color="#B8642A" />{[-1, 1].map((k) => <group key={k}><TSphere r={0.05} pos={[k * 0.12, 0.08, 0.08]} scale={[1.2, 1, 1]} color="#A85624" /><TCyl r={0.014} h={0.08} pos={[k * 0.19, 0.08, 0.1]} rot={[0, 0, PI / 2]} color="#F6EEDC" /></group>)}</Tray>
    <group position={[1.36, 0, -0.26]}><TCyl r={0.1} r2={0.07} h={0.07} pos={[0, 0.035, 0]} color="#8A5A3A" />{[['#E8402E', -0.04, 0.09, 0], ['#F2A030', 0.045, 0.09, 0.02], ['#6AB04A', 0, 0.09, -0.05], ['#8A3A8A', 0, 0.15, 0.0]].map(([c, x, y, z], i) => <TSphere key={i} r={0.048} pos={[x as number, y as number, z as number]} color={c as string} />)}</group>
    {cake && <group position={[-1.36, 0, -0.27]}><TCyl r={0.13} h={0.11} pos={[0, 0.06, 0]} color="#FFF2E0" /><TCyl r={0.133} h={0.025} pos={[0, 0.112, 0]} color="#E87A9A" />{[0, 1, 2, 3, 4, 5].map((i) => <TSphere key={i} r={0.02} pos={[Math.cos(i * 1.05) * 0.1, 0.135, Math.sin(i * 1.05) * 0.1]} color="#D8202E" outline={0} />)}</group>}
  </group>;
};

/** a low cabinet with an old TV, a thermos, a vase and a lace cloth; front +z, 1.5 m wide */
export const Sideboard: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => <group position={pos}>
  <TBox size={[1.5, 0.74, 0.42]} pos={[0, 0.41, 0]} color="#8A5230" />{[-0.5, 0, 0.5].map((x) => <group key={x}><TBox size={[0.44, 0.56, 0.02]} pos={[x, 0.4, 0.215]} color="#A8683E" /><TSphere r={0.022} pos={[x + 0.15, 0.42, 0.24]} color="#E8C25A" /></group>)}<TBox size={[1.56, 0.04, 0.46]} pos={[0, 0.79, 0]} color="#6A3E24" />
  <TBox size={[0.8, 0.008, 0.47]} pos={[-0.1, 0.814, 0.01]} color="#F8F2E4" outline={0} />{Array.from({ length: 9 }, (_, i) => <TSphere key={i} r={0.045} pos={[-0.46 + i * 0.09, 0.78, 0.237]} scale={[1, 1, 0.15]} color="#F8F2E4" outline={0} />)}
  <group position={[-0.1, 1.07, 0]}><TBox size={[0.62, 0.48, 0.34]} color="#3A3230" round={0.04} /><TBox size={[0.44, 0.35, 0.02]} pos={[-0.06, 0.02, 0.17]} color="#8AC8E0" emissive="#5AA8D0" emissiveIntensity={0.35 + 0.08 * Math.sin(f * 0.4)} />{[0.1, 0, -0.1].map((y) => <TCyl key={y} r={0.024} h={0.03} pos={[0.24, y, 0.18]} rot={[PI / 2, 0, 0]} color="#C9CED6" />)}{[-1, 1].map((k) => <TCyl key={k} r={0.006} h={0.34} pos={[k * 0.1, 0.38, -0.05]} rot={[0, 0, -k * 0.5]} color="#C9CED6" outline={0} />)}</group>
  <group position={[0.5, 0.81, 0.02]}><TCyl r={0.075} h={0.3} pos={[0, 0.15, 0]} color="#D8382E" /><TCyl r={0.05} h={0.07} pos={[0, 0.33, 0]} color="#F4EEDC" /><TCyl r={0.078} h={0.05} pos={[0, 0.16, 0]} color="#F4EEDC" outline={0} /></group>
  <group position={[-0.6, 0.81, 0.04]}><TCyl r={0.05} r2={0.07} h={0.16} pos={[0, 0.08, 0]} color="#3E8AA8" />{[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[Math.cos(i * 1.3) * 0.35, 0, Math.sin(i * 1.3) * 0.4 + Math.sin(f * 0.04 + i) * 0.02]}><TCyl r={0.007} h={0.28} pos={[0, 0.27, 0]} color="#3E8A4A" outline={0} /><TSphere r={0.045} pos={[0, 0.42, 0]} color={['#E8506A', '#F2C230', '#FFFFFF'][i % 3]} /></group>)}</group>
</group>;

/** hanging pots, plates and spice jars on a wooden wall rack, 1.1 m wide; faces +z */
export const KitchenRack: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => <group position={pos}>
  <TBox size={[1.1, 0.04, 0.2]} color="#8A5230" /><TBox size={[1.1, 0.04, 0.2]} pos={[0, 0.34, 0]} color="#8A5230" />{[-0.53, 0.53].map((x) => <TBox key={x} size={[0.035, 0.42, 0.2]} pos={[x, 0.17, 0]} color="#7A4628" />)}
  {[-0.42, -0.28, -0.14, 0, 0.14].map((x, i) => <group key={x}><TCyl r={0.05} h={0.13} pos={[x, 0.09, 0.02]} color={['#E8C878', '#C8643A', '#F4EEDC', '#8A3A22', '#6A9A4A'][i]} /><TCyl r={0.052} h={0.025} pos={[x, 0.165, 0.02]} color={i % 2 ? '#D8302A' : '#2E6FD0'} /></group>)}
  {[0.28, 0.38].map((x) => <TCyl key={x} r={0.12} h={0.02} pos={[x, 0.14, -0.02]} rot={[PI / 2 - 0.2, 0, 0.2]} color="#F6F4EE" />)}{[-0.35, 0.0, 0.36].map((x, i) => <TCyl key={x} r={0.09} r2={0.075} h={0.12} pos={[x, 0.42, 0]} color={['#C9CED6', '#D8302A', '#3E8AA8'][i]} />)}
  {[-0.36, -0.08, 0.22].map((x, i) => <group key={x} position={[x, -0.03, 0.07]} rotation={[0, 0, Math.sin(f * 0.035 + i) * 0.04]}><TCyl r={0.007} h={0.16} pos={[0, -0.09, 0]} color="#3A3A40" outline={0} /><TCyl r={0.1 - i * 0.012} h={0.035} pos={[0, -0.26, 0]} rot={[PI / 2, 0, 0]} color={['#4A4A52', '#C87A3A', '#4A4A52'][i]} /></group>)}
</group>;

/** the fishball cart: wok, sticks, sauces, a striped umbrella; front +z, 1.3 m wide */
export const FishballCart: React.FC<{ pos: V3; rotY?: number; f: number }> = ({ pos, rotY = 0, f }) => <group position={pos} rotation={[0, rotY, 0]}>
  <TBox size={[1.3, 0.62, 0.7]} pos={[0, 0.62, 0]} color="#2E8FD0" /><Sign text="FISHBALL" sub="KIKIAM  •  KWEK KWEK" pos={[0, 0.64, 0.37]} w={1.1} h={0.42} bg="#FFD24A" fg="#C8201A" border="#C8201A" size={0.48} /><TBox size={[1.4, 0.06, 0.8]} pos={[0, 0.95, 0]} color="#D8DCE2" />
  {[-0.5, 0.5].map((x) => <group key={x}><TTorus R={0.2} r={0.035} pos={[x, 0.24, 0.32]} color="#22242A" /><TCyl r={0.05} h={0.06} pos={[x, 0.24, 0.32]} rot={[PI / 2, 0, 0]} color="#C9CED6" /></group>)}
  <TCyl r={0.24} r2={0.14} h={0.1} pos={[-0.28, 1.03, 0]} color="#2E3036" /><TCyl r={0.21} h={0.01} pos={[-0.28, 1.075, 0]} color="#C88A2A" outline={0} />{Array.from({ length: 11 }, (_, i) => <TSphere key={i} r={0.036} pos={[-0.28 + Math.sin(i * 2.4) * 0.14, 1.09 + Math.sin(f * 0.3 + i) * 0.004, Math.cos(i * 2.4) * 0.13]} color={i % 3 ? '#F0DCA8' : '#E8843A'} />)}
  {[0.1, 0.26, 0.42].map((x, i) => <group key={x}><TCyl r={0.06} h={0.17} pos={[x, 1.07, 0.1]} color="#E8F0F4" opacity={0.7} /><TCyl r={0.052} h={0.11} pos={[x, 1.05, 0.1]} color={['#8A3A1A', '#D8602A', '#F2E8D0'][i]} outline={0} /></group>)}
  <TCyl r={0.06} h={0.14} pos={[0.52, 1.05, -0.16]} color="#D8302A" />{[0, 1, 2, 3, 4, 5].map((i) => <TCyl key={i} r={0.005} h={0.26} pos={[0.52 + Math.sin(i) * 0.025, 1.18, -0.16 + Math.cos(i) * 0.025]} rot={[Math.cos(i) * 0.12, 0, Math.sin(i) * 0.12]} color="#E8C88A" outline={0} />)}
  <TCyl r={0.022} h={1.35} pos={[0.55, 1.6, -0.25]} color="#C9CED6" /><group position={[0.25, 2.25, -0.05]} rotation={[0.05, f * 0.0006, 0.04]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation={[0, (i * PI) / 4, 0]} castShadow><coneGeometry args={[0.95, 0.36, 4, 1, true, 0, PI / 4]} /><meshStandardMaterial color={i % 2 ? '#F6F0E0' : '#E8304A'} side={2} roughness={0.8} /></mesh>)}</group>
  {[0, 1, 2].map((i) => <Glow key={i} pos={[-0.28 + Math.sin(i * 2 + f * 0.05) * 0.05, 1.2 + ((f * 0.01 + i * 0.16) % 0.5), 0]} size={0.24} color="#FFFFFF" opacity={0.18 * (1 - ((f * 0.01 + i * 0.16) % 0.5) * 2)} />)}
</group>;

/** plants, crates, a bin, a stray cat, drinks: small things for a sidewalk, spread over `w` metres of x */
export const StreetClutter: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => <group position={pos}>
  {[[-1.5, 0], [-1.15, 0.1], [1.5, 0.05]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><TCyl r={0.13} r2={0.1} h={0.22} pos={[0, 0.11, 0]} color={['#C8643A', '#F2C230', '#3E8AA8'][i]} />{[0, 1, 2, 3, 4, 5].map((k) => <TSphere key={k} r={0.1} pos={[Math.sin(k * 1.05) * 0.1, 0.33 + (k % 3) * 0.08, Math.cos(k * 1.05) * 0.09]} scale={[0.8, 1.1, 0.8]} color={k % 2 ? '#3E9A4A' : '#54B45A'} />)}{i !== 1 && <TSphere r={0.045} pos={[0.05, 0.52, 0.09]} color="#E8406A" />}</group>)}
  <group position={[1.05, 0, 0.05]}>{[0, 1].map((r) => <group key={r} position={[0, r * 0.24, 0]}><TBox size={[0.42, 0.22, 0.3]} pos={[0, 0.12, 0]} color={r ? '#D8302A' : '#F2C230'} />{[0, 1, 2, 3].map((i) => <TCyl key={i} r={0.032} h={0.16} pos={[-0.14 + i * 0.093, 0.27, 0.06]} color="#5A2A1A" />)}</group>)}</group>
  <group position={[0.35, 0, 0.35]} rotation={[0, -0.5, 0]}><TSphere r={0.11} pos={[0, 0.13, 0]} scale={[0.9, 1.1, 1.3]} color="#E89A4A" /><TSphere r={0.085} pos={[0, 0.28, 0.1]} color="#E89A4A" />{[-1, 1].map((k) => <group key={k}><TSphere r={0.03} pos={[k * 0.05, 0.37, 0.09]} scale={[0.8, 1.3, 0.6]} color="#D8843A" /><TSphere r={0.012} pos={[k * 0.034, 0.29, 0.18]} color="#1A1A1A" outline={0} /></group>)}<TCyl r={0.02} h={0.24} pos={[0.1, 0.16, -0.13]} rot={[0.3, 0, 0.7 + Math.sin(f * 0.09) * 0.3]} color="#D8843A" /></group>
</group>;

/** a mall escalator going up to the right, 3.4 m long; the steps move */
export const Escalator: React.FC<{ pos: V3; rotY?: number; f: number }> = ({ pos, rotY = 0, f }) => <group position={pos} rotation={[0, rotY, 0]}>
  <group rotation={[0, 0, 0.52]}><TBox size={[4.6, 0.3, 0.9]} pos={[2.2, 0, 0]} color="#5A6270" />{[-1, 1].map((k) => <group key={k}><TBox size={[4.6, 0.62, 0.04]} pos={[2.2, 0.42, k * 0.44]} color="#B8DCE8" opacity={0.45} /><TBox size={[4.7, 0.07, 0.1]} pos={[2.2, 0.76, k * 0.44]} color="#22242A" /></group>)}</group>
  {Array.from({ length: 13 }, (_, i) => { const u = ((i + f * 0.03) % 13) / 13; return <TBox key={i} size={[0.36, 0.14, 0.78]} pos={[u * 4.0, 0.16 + u * 2.3, 0]} color={i % 2 ? '#9AA2AE' : '#AEB6C0'} />; })}
</group>;

export const Sconce: React.FC<{ pos: V3; color?: string }> = ({ pos, color = '#FFD898' }) => <group position={pos}><TBox size={[0.09, 0.2, 0.05]} color="#B8863A" /><TCyl r={0.1} r2={0.06} h={0.17} pos={[0, 0.13, 0.1]} color="#FFF0CC" emissive={color} emissiveIntensity={1.1} /><Glow pos={[0, 0.18, 0.14]} size={0.9} color={color} opacity={0.42} /></group>;
export const Confetti: React.FC<{ pos: V3; w: number; d: number; n?: number }> = ({ pos, w, d, n = 60 }) => <group position={pos}>{Array.from({ length: n }, (_, i) => <mesh key={i} rotation={[-PI / 2, 0, i * 1.3]} position={[(((i * 73) % 101) / 101 - 0.5) * w, 0.018, (((i * 47) % 89) / 89 - 0.5) * d]}><planeGeometry args={[0.05, 0.03]} /><meshStandardMaterial color={['#E8304A', '#F2C230', '#2E6FD0', '#22A67A', '#FFFFFF'][i % 5]} side={2} /></mesh>)}</group>;
