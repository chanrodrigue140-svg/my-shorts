/** Office — a modern corporate office floor by day (phone kit, vanessa 2026-12-21). Floor 10 × 10 m, origin = middle, ceiling 3.2.
 *  Back wall z -5 (faces +z): the ELEVATOR LOBBY on the left (two steel lift doors at x -3.4 and -1.8, call buttons, floor
 *  numbers), the company wall on the right (wood slats + the gold sign `name`, reception desk at (2.2, 0, -4.0)).
 *  Left wall x -5: tall windows with the city skyline; the PANTRY in the front-left corner (counter + coffee machine, fridge,
 *  water dispenser along x -4.7, z 1..4; small table at (-3.95, 0, 2.0), its chair at (-3.2, 0, 2.0); trash bin `BIN` at (-2.3, 0, 3.0)).
 *  Work area: two rows of desks with monitors, rows at z -2.2 and z -0.6, desks x 1.4..4.2 (people stand behind them at z -2.75 / -1.15).
 *  Right wall x 5: the big wall TV (`cctv` turns on the CCTV playback) centred at z 0.9, y 1.7, facing -x.
 *  Open floor for the action: x -3..1, z -3.5..1.5. Lift doors open with `lift` 0..1 (left car). Brings its own light. */
import React from 'react';
import { Lights, Sign, Glow } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere, useCanvasTex } from '../style/toon';
import { WallClock, Calendar, PottedPlant } from '../style/decor';

type V3 = [number, number, number];
export const BIN: V3 = [-3.3, 0, 3.4];
export const PANTRY_TABLE: V3 = [-3.95, 0, 2.0];
export const PANTRY_SEAT: V3 = [-3.2, 0, 2.0];
export const LIFT: V3 = [-3.4, 0, -4.95];

const Skyline: React.FC = () => {
  const tex = useCanvasTex(1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#6FB2EE'); g.addColorStop(0.7, '#BFE0F6'); g.addColorStop(1, '#E6F2F8');
    c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = 'rgba(255,255,255,0.9)'; [[150, 80], [520, 60], [820, 110]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 70, 22, 0, 0, 7); c.ellipse(x + 40, y - 12, 50, 20, 0, 0, 7); c.fill(); });
    const tower = (x: number, w: number, h: number, col: string, win: string) => {
      c.fillStyle = col; c.fillRect(x, 512 - h, w, h);
      c.fillStyle = win; for (let yy = 512 - h + 10; yy < 500; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12) c.fillRect(xx, yy, 7, 9);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x, 512 - h, w * 0.18, h);
    };
    [[0, 90, 220, '#8AA8C4', '#C8E0F4'], [80, 70, 300, '#5E7C9C', '#A8C8E8'], [160, 110, 180, '#A6B8C8', '#E0ECF6'], [280, 80, 360, '#4E6A8A', '#9CC0E4'],
      [370, 120, 240, '#7C96B2', '#CFE2F2'], [500, 70, 400, '#3E5A7A', '#8EB4DC'], [580, 100, 260, '#90A8C0', '#D8E8F4'], [690, 90, 330, '#56728E', '#A0C4E6'],
      [790, 120, 200, '#A0B4C6', '#E2EEF8'], [920, 100, 290, '#68849E', '#B4D2EE']].forEach((t) => tower(...(t as [number, number, number, string, string])));
  }, []);
  return <mesh position={[-5.6, 1.7, -0.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[12, 6]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>;
};

const Desk: React.FC<{ pos: V3; f: number; seed: number }> = ({ pos, f, seed }) => {
  const scr = useCanvasTex(256, 160, (c) => {
    c.fillStyle = '#F4F6FA'; c.fillRect(0, 0, 256, 160); c.fillStyle = ['#2E6FD8', '#2E9C8E', '#D8463C'][seed % 3]; c.fillRect(0, 0, 256, 18);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#C8D2E0' : '#DCE4EE'; c.fillRect(12, 28 + i * 20, 140 + ((i * 37 + seed * 11) % 90), 10); }
    c.fillStyle = '#5AB8F0'; for (let i = 0; i < 5; i++) c.fillRect(170 + i * 16, 140 - ((i * 23 + seed * 7) % 70), 10, (i * 23 + seed * 7) % 70);
  }, [seed]);
  return (
    <group position={pos}>
      <TBox size={[1.3, 0.05, 0.7]} pos={[0, 0.74, 0]} color="#F2EEE6" />
      <TBox size={[1.3, 0.55, 0.03]} pos={[0, 0.45, -0.33]} color="#7A8494" />
      {[-0.6, 0.6].map((x) => <TBox key={x} size={[0.05, 0.72, 0.6]} pos={[x, 0.36, 0]} color="#C8CCD2" />)}
      <TBox size={[0.03, 0.45, 0.7]} pos={[0.66, 1.0, 0]} color="#7FA6C8" outline={0} />
      <group position={[0, 0.77, -0.15]} rotation={[0, Math.PI, 0]}>
        <TBox size={[0.56, 0.34, 0.03]} pos={[0, 0.3, 0]} color="#22252C" />
        <mesh position={[0, 0.3, -0.017]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.52, 0.3]} /><meshBasicMaterial map={scr} toneMapped={false} /></mesh>
        <TBox size={[0.05, 0.16, 0.05]} pos={[0, 0.08, 0]} color="#3A3E46" />
        <TBox size={[0.2, 0.02, 0.14]} pos={[0, 0.01, 0]} color="#3A3E46" />
      </group>
      <TBox size={[0.44, 0.02, 0.14]} pos={[0, 0.775, -0.42]} color="#3A3E46" />
      <TCyl r={0.04} h={0.1} pos={[0.45, 0.82, -0.4]} color={['#D8463C', '#F2C230', '#2E9C8E'][seed % 3]} />
      <TBox size={[0.22, 0.03, 0.3]} pos={[-0.42, 0.78, -0.4]} rot={[0, 0.2, 0]} color="#FFFFFF" />
      <TBox size={[0.2, 0.02, 0.28]} pos={[-0.42, 0.8, -0.38]} rot={[0, 0.35, 0]} color="#F6F2E0" outline={0} />
      {seed % 2 === 0 && <PottedPlant pos={[0.5, 0.77, 0.15]} s={0.35} f={f} />}
      {/* office chair behind the desk (the far side, where people stand / sit) */}
      <group position={[0, 0, -0.95]}>
        <TCyl r={0.26} h={0.08} pos={[0, 0.48, 0]} color="#2E3440" />
        <TBox size={[0.46, 0.5, 0.07]} pos={[0, 0.8, -0.24]} rot={[-0.1, 0, 0]} color="#2E3440" />
        <TCyl r={0.03} h={0.42} pos={[0, 0.24, 0]} color="#9AA0A8" />
        {[0, 1, 2, 3, 4].map((i) => <TBox key={i} size={[0.3, 0.03, 0.04]} pos={[Math.sin(i * 1.26) * 0.15, 0.04, Math.cos(i * 1.26) * 0.15]} rot={[0, i * 1.26 + Math.PI / 2, 0]} color="#3A3E46" outline={0} />)}
      </group>
    </group>
  );
};

/** the CCTV playback on the big wall TV: grainy top view of the office, the red-blazer manager pouring coffee, the cleaner kneeling */
const CctvScreen: React.FC<{ f: number; on: boolean }> = ({ f, on }) => {
  const step = Math.floor(f / 3);
  const tex = useCanvasTex(640, 360, (c) => {
    if (!on) { c.fillStyle = '#0C0E14'; c.fillRect(0, 0, 640, 360); c.fillStyle = '#1A2030'; c.fillRect(0, 0, 640, 60); return; }
    c.fillStyle = '#3A4248'; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#4A545A'; for (let i = 0; i < 9; i++) c.fillRect(i * 80, 0, 2, 360); for (let i = 0; i < 6; i++) c.fillRect(0, i * 70, 640, 2);
    c.fillStyle = '#5A6266'; c.fillRect(420, 40, 180, 60); c.fillRect(420, 160, 180, 60);   // desks
    const ph = (step % 40) / 40;
    // the cleaner kneeling with the mop
    c.fillStyle = '#4E7E98'; c.beginPath(); c.ellipse(250, 220, 26, 34, 0, 0, 7); c.fill(); c.fillStyle = '#D8D0C8'; c.beginPath(); c.arc(250, 176, 18, 0, 7); c.fill();
    c.strokeStyle = '#C8C0B0'; c.lineWidth = 5; c.beginPath(); c.moveTo(270, 200); c.lineTo(310, 270); c.stroke();
    // the manager in red, cup tipping, coffee spilling
    c.fillStyle = '#B8283A'; c.beginPath(); c.ellipse(340, 150, 26, 40, 0, 0, 7); c.fill(); c.fillStyle = '#2A1E1A'; c.beginPath(); c.arc(340, 100, 20, 0, 7); c.fill();
    c.fillStyle = '#F2F2EE'; c.fillRect(362, 150, 14, 18);
    c.fillStyle = '#5A3418'; c.beginPath(); c.ellipse(330, 250, 40 + ph * 30, 16 + ph * 10, 0, 0, 7); c.fill();
    c.fillRect(366, 168, 5, 60 * (0.5 + ph * 0.5));
    // grain + scan lines
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${((i * 7919 + step * 131) % 100) / 900})`; c.fillRect((i * 97 + step * 53) % 640, (i * 61 + step * 29) % 360, 2, 2); }
    c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < 360; y += 4) c.fillRect(0, y, 640, 2);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 22px monospace'; c.fillText('CAM 03  OPISINA', 16, 30); c.fillText('12/20/2026  10:4' + (step % 10) + ':' + String(step % 60).padStart(2, '0'), 360, 30);
    if (step % 2) { c.fillStyle = '#FF2A2A'; c.beginPath(); c.arc(28, 340, 10, 0, 7); c.fill(); } c.fillStyle = '#FFFFFF'; c.fillText('REC', 46, 348);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(140, 336, 460, 6); c.fillStyle = '#FF2A2A'; c.fillRect(140, 336, 460 * ph, 6);
  }, [on, step]);
  return (
    <group position={[4.95, 1.7, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
      <TBox size={[2.3, 1.36, 0.08]} color="#15171C" />
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[2.2, 1.24]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {on && <Glow pos={[0, 0, 0.3]} size={3.2} color="#9CC8F0" opacity={0.25} />}
    </group>
  );
};

const LiftDoor: React.FC<{ x: number; open: number; floor: string }> = ({ x, open, floor }) => (
  <group position={[x, 0, -4.97]}>
    <TBox size={[1.4, 2.5, 0.12]} pos={[0, 1.25, 0]} color="#B8BEC6" />
    <TBox size={[1.1, 2.2, 0.02]} pos={[0, 1.1, 0.06]} color="#2A2E36" outline={0} />
    {/* the inside of the car: warm light, a mirror wall */}
    <TBox size={[1.0, 2.15, 0.02]} pos={[0, 1.1, 0.065]} color="#E8D6B0" emissive="#E8D2A0" emissiveIntensity={open * 0.6} outline={0} />
    {[-1, 1].map((s) => <TBox key={s} size={[0.54, 2.18, 0.04]} pos={[s * (0.275 + open * 0.5), 1.1, 0.09]} color="#CFD5DC" />)}
    <TBox size={[0.6, 0.18, 0.04]} pos={[0, 2.38, 0.08]} color="#15171C" />
    <Sign text={floor} pos={[0, 2.38, 0.11]} w={0.5} h={0.13} bg="#15171C" fg="#FF5A2A" border="#15171C" size={0.8} emissive />
    <group position={[0.92, 1.15, 0.08]}>
      <TBox size={[0.14, 0.3, 0.03]} color="#9AA0A8" />
      <TSphere r={0.03} pos={[0, 0.06, 0.02]} color="#FFE7A0" emissive="#FFD050" emissiveIntensity={0.8} outline={0} />
      <TSphere r={0.03} pos={[0, -0.06, 0.02]} color="#E8ECF0" outline={0} />
    </group>
  </group>
);

/** `name` the company sign; `lift` 0..1 opens the left lift; `cctv` plays the CCTV on the wall TV; `spill` 0..1 grows the coffee puddle at `spillAt`;
 *  `papers` scatters crumpled papers on the clean floor; `policy` hangs the new-policy poster by the lifts. */
export const Office: React.FC<{ f: number; name?: string; lift?: number; cctv?: boolean; spill?: number; spillAt?: V3; papers?: boolean; policy?: boolean }> = ({
  f, name = 'GOLDCREST HOLDINGS', lift = 0, cctv = false, spill = 0, spillAt = [0.1, 0, -0.2], papers = false, policy = false,
}) => (
  <>
    <Lights keyColor="#FFF4E2" keyPos={[-6, 6, 2]} keyI={2.4} fill="#DCEAF6" fillI={1.4} amb={0.55} shadowBox={8} target={[0, 0.8, -1]} rim="#FFE6C0" />
    <Skyline />
    {/* floor: polished light marble; ceiling with light panels */}
    <Floor kind="marble" a="#ECE8E2" b="#D8D2CA" size={[10, 10]} repeat={[6, 6]} pos={[0, 0.002, 0]} />
    <TBox size={[10, 0.06, 10]} pos={[0, 3.2, 0]} color="#F4F4F2" outline={0} />
    {[-3, 0, 3].map((x) => [-3, 0, 3].map((z) => <TBox key={`${x}${z}`} size={[1.2, 0.02, 0.6]} pos={[x, 3.16, z]} color="#FFFFFF" emissive="#FFFCF0" emissiveIntensity={1.2} outline={0} />))}
    {/* back wall: lobby part (grey stone) + company part (wood slats) */}
    <Wall kind="stone" a="#D6D8DC" b="#C8CCD2" size={[5, 3.2]} pos={[-2.5, 1.6, -5]} repeat={[3, 2]} />
    <Wall kind="planks" a="#B07A4E" b="#9A6640" size={[5, 3.2]} pos={[2.5, 1.6, -5]} repeat={[6, 2]} />
    {[0.3, 0.7, 1.1, 1.5, 1.9, 2.3, 2.7, 3.1, 3.5, 3.9, 4.3, 4.7].map((x) => <TBox key={x} size={[0.06, 3.2, 0.05]} pos={[x, 1.6, -4.96]} color="#8A5A36" outline={0} />)}
    <LiftDoor x={-3.4} open={lift} floor="12" />
    <LiftDoor x={-1.8} open={0} floor="7" />
    <Sign text="ELEVATOR" pos={[-2.6, 2.8, -4.93]} w={1.3} h={0.26} bg="#2A2E36" fg="#F4F4F2" border="#2A2E36" size={0.6} />
    <Sign text={name} pos={[2.5, 2.3, -4.9]} w={3.2} h={0.6} bg="#1E2228" fg="#E8C46A" border="#B8943A" size={0.55} sub="Est. 1988" />
    <Glow pos={[2.5, 2.3, -4.7]} size={3.6} color="#FFE2A0" opacity={0.25} />
    {/* reception desk */}
    <group position={[2.2, 0, -4.0]}>
      <TBox size={[2.2, 1.05, 0.6]} pos={[0, 0.52, 0]} color="#F2EEE6" />
      <TBox size={[2.3, 0.05, 0.7]} pos={[0, 1.07, 0]} color="#3A3E46" />
      <TBox size={[2.2, 0.12, 0.02]} pos={[0, 0.85, 0.31]} color="#E8C46A" emissive="#E8C46A" emissiveIntensity={0.3} outline={0} />
      <PottedPlant pos={[-0.9, 1.1, 0]} s={0.5} f={f} leaf="#5AA84E" />
      <TBox size={[0.4, 0.28, 0.03]} pos={[0.5, 1.25, -0.1]} color="#22252C" />
    </group>
    {/* left wall with the tall windows (mullions) */}
    <TBox size={[0.1, 0.5, 10]} pos={[-5, 0.25, 0]} color="#D6D8DC" />
    <TBox size={[0.1, 0.4, 10]} pos={[-5, 3.0, 0]} color="#D6D8DC" />
    {[-5, -3.4, -1.8, -0.2, 1.4, 3.0, 4.6].map((z) => <TBox key={z} size={[0.12, 2.4, 0.1]} pos={[-5, 1.7, z]} color="#3A3E46" />)}
    <TBox size={[0.12, 0.06, 10]} pos={[-5, 1.7, 0]} color="#3A3E46" outline={0} />
    {/* right wall: plaster with the TV, a whiteboard and the clock */}
    <Wall kind="stone" a="#ECEAE4" b="#E0DCD4" size={[10, 3.2]} pos={[5, 1.6, 0]} rotY={-Math.PI / 2} repeat={[5, 2]} />
    <CctvScreen f={f} on={cctv} />
    <group position={[4.95, 1.5, -2.6]} rotation={[0, -Math.PI / 2, 0]}>
      <TBox size={[1.6, 1.0, 0.04]} color="#FAFAFA" />
      <Sign text="Q4 SALES" pos={[0, 0.3, 0.03]} w={1.2} h={0.2} bg="#FAFAFA" fg="#2E6FD8" border="#FAFAFA" size={0.7} />
      {[0, 1, 2, 3].map((i) => <TBox key={i} size={[0.14, 0.12 + i * 0.1, 0.01]} pos={[-0.4 + i * 0.25, -0.35 + (0.12 + i * 0.1) / 2, 0.03]} color={['#D8463C', '#F2C230', '#2E9C8E', '#2E6FD8'][i]} outline={0} />)}
    </group>
    <WallClock pos={[4.94, 2.6, 2.8]} rotY={-Math.PI / 2} hour={10} minute={45} />
    <Calendar pos={[4.94, 1.6, 3.1]} rotY={-Math.PI / 2} />
    {/* the front wall (behind most cameras) */}
    <Wall kind="stone" a="#ECEAE4" b="#E0DCD4" size={[10, 3.2]} pos={[0, 1.6, 5]} rotY={Math.PI} repeat={[5, 2]} />
    {/* desks: two rows */}
    {[1.9, 3.5].map((x, i) => [-2.2, -0.6].map((z, j) => <Desk key={`${x}${z}`} pos={[x, 0, z]} f={f} seed={i * 2 + j} />))}
    {/* filing cabinets, printer, plants, water dispenser */}
    {[0, 1].map((i) => <group key={i} position={[4.6, 0, 3.65 + i * 0.55]}><TBox size={[0.5, 1.3, 0.5]} pos={[0, 0.65, 0]} color="#9AA2AC" />{[0, 1, 2].map((k) => <TBox key={k} size={[0.42, 0.03, 0.02]} pos={[-0.26, 0.35 + k * 0.4, 0]} rot={[0, Math.PI / 2, 0]} color="#5A6068" outline={0} />)}</group>)}
    <group position={[4.4, 0, -3.9]}><TBox size={[0.7, 0.8, 0.5]} pos={[0, 0.4, 0]} color="#E8E8EC" /><TBox size={[0.6, 0.2, 0.45]} pos={[0, 0.9, 0]} color="#C8CCD2" /><TBox size={[0.3, 0.02, 0.2]} pos={[0, 1.02, 0.1]} color="#FFFFFF" outline={0} /></group>
    <PottedPlant pos={[-4.5, 0, -4.4]} s={1.3} f={f} leaf="#3E8A3A" />
    <PottedPlant pos={[4.5, 0, -1.4]} s={1.1} f={f} leaf="#4FA246" />
    <PottedPlant pos={[0.4, 0, -4.5]} s={1.0} f={f} leaf="#5AA84E" />
    {/* stacked boxes by the lifts (the heavy boxes) */}
    {[[-0.9, 0.22, -4.4], [-0.5, 0.22, -4.45], [-0.7, 0.62, -4.42]].map((p, i) => <group key={i} position={p as V3}><TBox size={[0.42, 0.4, 0.4]} color="#C8955A" /><TBox size={[0.43, 0.06, 0.41]} pos={[0, 0.05, 0]} color="#E8D8A8" outline={0} /></group>)}
    {/* the pantry: counter, coffee machine, microwave, fridge, water dispenser */}
    <group position={[-4.65, 0, 2.6]}>
      <TBox size={[0.6, 0.9, 2.2]} pos={[0, 0.45, 0]} color="#F2EEE6" />
      <TBox size={[0.66, 0.05, 2.26]} pos={[0, 0.92, 0]} color="#3A3E46" />
      <TBox size={[0.32, 0.42, 0.3]} pos={[0.05, 1.16, -0.6]} color="#2A2A30" /><TBox size={[0.1, 0.08, 0.02]} pos={[0.22, 1.25, -0.6]} rot={[0, Math.PI / 2, 0]} color="#E8463C" emissive="#E8463C" emissiveIntensity={0.6} outline={0} />
      <TBox size={[0.36, 0.26, 0.48]} pos={[0.05, 1.08, 0.2]} color="#E0E2E6" /><TBox size={[0.02, 0.18, 0.3]} pos={[0.24, 1.08, 0.16]} color="#22252C" outline={0} />
      {[0, 1, 2].map((i) => <TCyl key={i} r={0.04} h={0.1} pos={[0.1, 0.99, 0.7 + i * 0.1]} color={['#FFFFFF', '#D8463C', '#2E6FD8'][i]} />)}
      <Sign text="PANTRY" pos={[0.06, 2.1, 0]} rot={[0, Math.PI / 2, 0]} w={1.0} h={0.26} bg="#2E9C8E" fg="#FFFFFF" border="#1E6C62" size={0.6} />
    </group>
    <group position={[-4.55, 0, 4.25]}><TBox size={[0.7, 1.8, 0.7]} pos={[0, 0.9, 0]} color="#DDE2E8" /><TBox size={[0.03, 0.5, 0.04]} pos={[0.37, 1.2, 0.2]} color="#8A9098" outline={0} /></group>
    <group position={[-4.6, 0, 0.9]}><TBox size={[0.36, 1.0, 0.36]} pos={[0, 0.5, 0]} color="#E8ECF0" /><TCyl r={0.15} h={0.42} pos={[0, 1.22, 0]} color="#9CC8F0" opacity={0.7} /></group>
    {/* pantry table + chair */}
    <group position={PANTRY_TABLE}><TCyl r={0.38} h={0.04} pos={[0, 0.74, 0]} color="#F2EEE6" /><TCyl r={0.04} h={0.72} pos={[0, 0.36, 0]} color="#8A9098" /><TCyl r={0.2} h={0.03} pos={[0, 0.015, 0]} color="#8A9098" />
      <TCyl r={0.05} h={0.09} pos={[0.12, 0.8, 0.05]} color="#FFFFFF" /><TCyl r={0.035} h={0.015} pos={[0.12, 0.85, 0.05]} color="#9CC8F0" outline={0} /></group>
    <group position={[PANTRY_SEAT[0], 0, PANTRY_SEAT[2] - 0.05]}><TBox size={[0.42, 0.05, 0.42]} pos={[0, 0.43, 0]} color="#E8C46A" />{[-1, 1].map((a) => [-1, 1].map((b) => <TCyl key={`${a}${b}`} r={0.02} h={0.43} pos={[a * 0.17, 0.215, b * 0.17]} color="#3A3E46" outline={0} />))}<TBox size={[0.42, 0.4, 0.05]} pos={[0, 0.68, -0.2]} color="#E8C46A" /></group>
    {/* the trash bin */}
    <group position={BIN}><TCyl r={0.2} r2={0.17} h={0.55} pos={[0, 0.275, 0]} color="#3E8A5A" /><TCyl r={0.21} h={0.04} pos={[0, 0.56, 0]} color="#2E6A44" />
      <Sign text="BASURAHAN" pos={[0, 0.3, 0.2]} w={0.3} h={0.08} bg="#F2F2EE" fg="#2E6A44" border="#2E6A44" size={0.6} /></group>
    {/* story marks on the floor */}
    {spill > 0 && <group position={spillAt}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[spill, spill, 1]}><circleGeometry args={[0.42, 28]} /><meshStandardMaterial color="#5A3418" /></mesh>
      {[[0.35, 0.2, 0.12], [-0.3, -0.25, 0.09], [0.1, -0.4, 0.07]].map(([x, z, r], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x * spill, 0.007, z * spill]}><circleGeometry args={[r * spill, 16]} /><meshStandardMaterial color="#5A3418" /></mesh>)}
    </group>}
    {papers && [[-0.4, 0.2], [0.3, -0.5], [0.8, 0.4], [-0.9, -0.6], [0.0, 0.9], [-1.4, 0.3]].map(([x, z], i) => <TSphere key={i} r={0.06} pos={[x, 0.05, z]} color="#F4F2EA" />)}
    {policy && <group position={[-0.8, 1.7, -4.93]}>
      <TBox size={[1.0, 1.3, 0.02]} color="#FFFFFF" />
      <Sign text="BAGONG PATAKARAN" pos={[0, 0.48, 0.02]} w={0.92} h={0.2} bg="#C8302A" fg="#FFFFFF" border="#C8302A" size={0.55} />
      <Sign text="BAWAL ANG" pos={[0, 0.08, 0.02]} w={0.86} h={0.22} bg="#FFFFFF" fg="#1E2228" border="#FFFFFF" size={0.7} sub="PANG-AAPI" />
      <Sign text="RESPETO SA LAHAT" pos={[0, -0.4, 0.02]} w={0.86} h={0.16} bg="#FFFFFF" fg="#2E9C8E" border="#FFFFFF" size={0.7} />
    </group>}
  </>
);
