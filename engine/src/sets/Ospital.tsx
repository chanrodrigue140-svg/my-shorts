/** Ospital — a small public-hospital ward room by day (phone kit, ethan 2026-12-20).
 *  Floor 5 × 6 m, origin = room middle. Back wall z -2.6 (faces +z) with the window (blinds, city outside) on the left half,
 *  left wall x -2.5 with the sink + the room door (z 1.6), right wall x 2.5 with the privacy-curtain rail and a 2nd bed behind it.
 *  THE BED: head at the back wall, at x 0.4, mattress top y 0.5, runs z -2.5..-0.45; the patient sits on its +x... edge or sits up in it.
 *  Bedside table at (-0.55, 0, -1.9): water jug, glass, fruit basket, and the OLD PHOTO (`OldPhoto`, standing, faces +z).
 *  IV stand at (1.25, 0, -1.9), heart monitor on the wall at (1.2, 1.7, -2.55). Visitors stand around z -0.2..0.6. Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere, useCanvasTex } from '../style/toon';
import { WallClock, Calendar, PottedPlant } from '../style/decor';
import { SkyDome, NeighborHouse } from '../style/exterior';
import { Bed } from '../style/props2';

type V3 = [number, number, number];

/** an old sepia family photo in a wooden frame: a young father, a mother and a baby (the lost lolo, years ago) */
export const OldPhoto: React.FC<{ pos?: V3; rot?: V3; s?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const tex = useCanvasTex(256, 320, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#D8C29A'); g.addColorStop(1, '#B89A6E'); c.fillStyle = g; c.fillRect(0, 0, 256, 320);
    const person = (x: number, y: number, r: number, body: string, hair: string) => {
      c.fillStyle = body; c.beginPath(); c.ellipse(x, y + r * 2.6, r * 1.3, r * 1.9, 0, 0, 7); c.fill();
      c.fillStyle = '#E8CFA6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.fillStyle = hair; c.beginPath(); c.arc(x, y - r * 0.25, r * 1.02, Math.PI, 0); c.fill();
      c.fillStyle = '#4A3420'; c.fillRect(x - r * 0.4, y - r * 0.05, r * 0.16, r * 0.16); c.fillRect(x + r * 0.24, y - r * 0.05, r * 0.16, r * 0.16);
      c.strokeStyle = '#4A3420'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + r * 0.35, r * 0.3, 0.2, Math.PI - 0.2); c.stroke();
    };
    person(85, 120, 30, '#7A6248', '#3A2A1C'); person(170, 128, 27, '#9A7E5E', '#3A2A1C');
    c.fillStyle = '#F2E2C2'; c.beginPath(); c.ellipse(128, 225, 26, 18, 0, 0, 7); c.fill(); c.fillStyle = '#E8CFA6'; c.beginPath(); c.arc(112, 222, 12, 0, 7); c.fill();
    c.fillStyle = 'rgba(90,60,30,0.25)'; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % 256, (i * 53) % 320, 3, 2);   // age spots
    c.strokeStyle = 'rgba(255,250,235,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 300); c.lineTo(110, 250); c.stroke();   // a crease
    c.fillStyle = '#4A3420'; c.font = 'bold 18px serif'; c.fillText('1985', 196, 304);
  }, []);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <TBox size={[0.2, 0.25, 0.02]} color="#6A4028" />
      <mesh position={[0, 0, 0.012]}><planeGeometry args={[0.16, 0.2]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      <TBox size={[0.02, 0.18, 0.02]} pos={[0, -0.04, -0.06]} rot={[0.5, 0, 0]} color="#6A4028" outline={0} />
    </group>
  );
};

const Monitor: React.FC<{ f: number }> = ({ f }) => {
  const tex = useCanvasTex(256, 160, (c) => {
    c.fillStyle = '#0A1A14'; c.fillRect(0, 0, 256, 160);
    c.strokeStyle = '#3CF08A'; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x < 256; x++) { const u = ((x + f * 4) % 64) / 64; const y = 70 - (u > 0.45 && u < 0.5 ? 40 : u > 0.5 && u < 0.55 ? -18 : Math.sin(u * 20) * 2); x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.fillStyle = '#3CF08A'; c.font = 'bold 30px monospace'; c.fillText('72', 190, 140); c.fillStyle = '#5AB8F0'; c.fillText('98%', 20, 140);
  }, [Math.floor(f / 2)]);
  return (
    <group position={[1.2, 1.75, -2.52]}>
      <TBox size={[0.55, 0.38, 0.08]} color="#D8DCDC" />
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[0.46, 0.3]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <TBox size={[0.08, 0.3, 0.06]} pos={[0, -0.32, -0.02]} color="#B8BCBC" />
    </group>
  );
};

/** `furnish={false}`: no beds, IV, bedside table or curtain (the film brings its own, e.g. beds that move). `night`: moonlit window, tube lights off, a warm wall lamp. */
export const Ospital: React.FC<{ f: number; photoOnTable?: boolean; furnish?: boolean; night?: boolean }> = ({ f, photoOnTable = true, furnish = true, night = false }) => (
  <>
    <SkyDome time={night ? 'night' : 'day'} f={f} />
    {night
      ? <Lights keyColor="#C8D8FF" keyPos={[-3, 5, 4]} keyI={1.5} fill="#8AA0D8" fillI={0.9} amb={0.32} shadowBox={5} target={[0, 0.8, -0.8]} rim="#FFD8A0" />
      : <Lights keyColor="#FFF4E0" keyPos={[-3, 5, 4]} keyI={2.6} fill="#CFE4F4" fillI={1.3} amb={0.45} shadowBox={5} target={[0, 0.8, -0.8]} rim="#FFE6C0" />}
    {night && <><TBox size={[0.3, 0.12, 0.1]} pos={[0.2, 2.1, -2.52]} color="#F6E2B4" emissive="#FFD890" emissiveIntensity={1.4} outline={0} /><Glow pos={[0.2, 2.05, -2.4]} size={1.4} color="#FFD890" opacity={0.45} /><pointLight position={[0.2, 1.9, -1.9]} color="#FFD8A0" intensity={4} distance={5} /></>}
    {/* floor: speckled vinyl tiles; walls: mint upper, pale green tiled lower, white ceiling */}
    <Floor kind="tiles" a="#E2E6E0" b="#CFD6CE" size={[5, 6]} repeat={[7, 8]} pos={[0, 0.002, 0.3]} />
    <Wall kind="stone" a="#D8EDE4" b="#CCE2D8" size={[5, 3]} pos={[1.25, 1.5, -2.6]} repeat={[2, 2]} />
    <Wall kind="stone" a="#D8EDE4" b="#CCE2D8" size={[5, 3]} pos={[-2.5, 1.5, 0.3]} rotY={Math.PI / 2} repeat={[3, 2]} />
    <Wall kind="stone" a="#D8EDE4" b="#CCE2D8" size={[6, 3]} pos={[2.5, 1.5, 0.3]} rotY={-Math.PI / 2} repeat={[3, 2]} />
    <Wall kind="stone" a="#D8EDE4" b="#CCE2D8" size={[5, 3]} pos={[0, 1.5, 3.3]} rotY={Math.PI} repeat={[3, 2]} />
    <TBox size={[5, 0.9, 0.03]} pos={[0, 0.45, -2.58]} color="#9CC8B4" outline={0} />
    <TBox size={[0.03, 0.9, 6]} pos={[-2.48, 0.45, 0.3]} color="#9CC8B4" outline={0} />
    <TBox size={[0.03, 0.9, 6]} pos={[2.48, 0.45, 0.3]} color="#9CC8B4" outline={0} />
    <TBox size={[5, 0.05, 6]} pos={[0, 3.0, 0.3]} color="#F6F6F2" outline={0} />
    {/* the back wall left part with the window: city houses + sky, blinds half down */}
    <TBox size={[1.6, 0.9, 0.06]} pos={[-1.7, 0.45, -2.6]} color="#D8EDE4" />
    <TBox size={[1.6, 0.6, 0.06]} pos={[-1.7, 2.7, -2.6]} color="#D8EDE4" />
    <TBox size={[1.66, 0.06, 0.16]} pos={[-1.7, 0.92, -2.55]} color="#F2F2EE" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <TBox key={i} size={[1.5, 0.025, 0.03]} pos={[-1.7, 2.35 - i * 0.07, -2.54]} rot={[0.5, 0, 0]} color="#F4F4EE" outline={0} />)}
    <TBox size={[0.05, 1.5, 0.08]} pos={[-1.7, 1.65, -2.6]} color="#F2F2EE" />
    <NeighborHouse pos={[-2.4, 0, -8]} w={3.6} h={5.4} color="#E8D8B8" roof="#7A4A6A" seed={6} f={f} />
    <NeighborHouse pos={[1.2, 0, -10]} w={4.2} h={6.4} color="#C8D8E8" roof="#3E5C8A" seed={3} f={f} />
    <Glow pos={[-1.7, 1.7, -2.4]} size={1.6} color={night ? '#9AB8FF' : '#FFF6DC'} opacity={0.35} />
    {/* bed + IV + monitor + oxygen panel + call button */}
    {furnish && <><Bed pos={[0.4, 0, -1.5]} blanket="#7FB0D8" w={1.0} />
    <TBox size={[1.2, 0.07, 0.07]} pos={[0.4, 0.62, -0.47]} color="#B8BCC0" /></>}
    {furnish && <group position={[1.25, 0, -1.9]}>
      <TCyl r={0.18} r2={0.2} h={0.04} pos={[0, 0.03, 0]} color="#8A8E92" />
      <TCyl r={0.015} h={1.9} pos={[0, 0.98, 0]} color="#C8CCD0" />
      <TBox size={[0.3, 0.015, 0.015]} pos={[0, 1.92, 0]} color="#C8CCD0" outline={0} />
      <TBox size={[0.14, 0.2, 0.05]} pos={[0.1, 1.75, 0]} color="#E6F4FA" />
      <TCyl r={0.004} h={1.0} pos={[0.05, 1.2, 0.1]} rot={[0.3, 0, 0.4]} color="#E0F0F4" outline={0} />
    </group>}
    <Monitor f={f} />
    <TBox size={[1.4, 0.14, 0.05]} pos={[0.4, 1.35, -2.55]} color="#C8D0D0" />
    {[-0.1, 0.2, 0.6, 0.9].map((x, i) => <TCyl key={i} r={0.03} h={0.06} pos={[x, 1.35, -2.5]} rot={[Math.PI / 2, 0, 0]} color={['#2E8C5A', '#F2F2EE', '#E0C030', '#2E6FB8'][i]} outline={0} />)}
    {/* bedside table: jug, glass, fruit basket, the old photo */}
    {furnish && <group position={[-0.55, 0, -1.9]}>
      <TBox size={[0.5, 0.7, 0.45]} pos={[0, 0.35, 0]} color="#E8E2D2" />
      <TBox size={[0.44, 0.02, 0.02]} pos={[0, 0.5, 0.23]} color="#8A8E92" outline={0} />
      <TCyl r={0.06} r2={0.07} h={0.2} pos={[-0.15, 0.8, -0.08]} color="#BEE0F4" />
      <TCyl r={0.03} h={0.09} pos={[-0.05, 0.75, 0.08]} color="#E6F4FA" />
      <TCyl r={0.12} r2={0.09} h={0.08} pos={[0.12, 0.74, -0.05]} color="#B8834E" />
      {['#E84A3C', '#F2C230', '#47B05A', '#F08A2C'].map((c, i) => <TSphere key={i} r={0.045} pos={[0.08 + (i % 2) * 0.08, 0.81, -0.09 + Math.floor(i / 2) * 0.08]} color={c} />)}
      {photoOnTable && <OldPhoto pos={[0.02, 0.83, 0.12]} rot={[-0.15, 0.25, 0]} />}
    </group>}
    {/* privacy curtain on its rail + the second bed behind it (right) */}
    {furnish && <><TCyl r={0.015} h={4} pos={[1.8, 2.85, 0.5]} rot={[Math.PI / 2, 0, 0]} color="#C8CCD0" />
    {Array.from({ length: 9 }, (_, i) => <TBox key={i} size={[0.05, 2.2, 0.32]} pos={[1.8 + (i % 2) * 0.05, 1.72, 1.1 + i * 0.27]} rot={[0, 0.3 * ((i % 2) * 2 - 1), 0]} color="#8EC4D8" />)}
    <Bed pos={[2.0, 0, -1.4]} blanket="#D8B87F" w={0.8} /></>}
    {/* left wall: sink + mirror + soap, the door, a chair, rules sign */}
    <group position={[-2.3, 0, -0.6]}>
      <TBox size={[0.35, 0.12, 0.5]} pos={[0, 0.85, 0]} color="#F4F4F0" />
      <TCyl r={0.02} h={0.18} pos={[-0.1, 1.0, 0]} rot={[0, 0, 0.6]} color="#C8CCD0" />
      <TBox size={[0.04, 0.5, 0.4]} pos={[-0.17, 1.4, 0]} color="#CFE8F4" />
      <TCyl r={0.035} h={0.14} pos={[-0.12, 1.0, 0.18]} color="#E86A9A" />
      <TCyl r={0.04} h={0.3} pos={[0.05, 0.15, 0.4]} color="#4A8A5A" />
    </group>
    <TBox size={[0.08, 2.1, 0.95]} pos={[-2.47, 1.05, 1.7]} color="#7A5A3A" />
    <TBox size={[0.09, 0.4, 0.3]} pos={[-2.46, 1.5, 1.7]} color="#CFE8F4" outline={0} />
    <TCyl r={0.025} h={0.12} pos={[-2.4, 1.0, 1.35]} rot={[0, 0, Math.PI / 2]} color="#C8CCD0" />
    <Sign text="BAWAL MANIGARILYO" pos={[-2.46, 2.2, 0.4]} rot={[0, Math.PI / 2, 0]} w={0.9} h={0.2} bg="#F4F4F0" fg="#C8302A" border="#C8302A" size={0.55} />
    <group position={[-1.5, 0, 0.9]} rotation={[0, 0.6, 0]}>
      <TBox size={[0.45, 0.05, 0.45]} pos={[0, 0.45, 0]} color="#2E6FB8" />
      <TBox size={[0.45, 0.45, 0.05]} pos={[0, 0.7, -0.2]} color="#2E6FB8" />
      {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => <TCyl key={i} r={0.015} h={0.45} pos={[x, 0.22, z]} color="#8A8E92" />)}
    </group>
    <WallClock pos={[0.4, 2.5, -2.56]} r={0.16} hour={10} minute={20} />
    <Calendar pos={[-0.9, 1.8, -2.57]} month="DISYEMBRE" crossed={19} />
    <PottedPlant pos={[-2.1, 0, -2.2]} s={0.8} f={f} />
    <TCyl r={0.13} r2={0.11} h={0.32} pos={[-0.2, 0.16, -1.9]} color="#5A7A9A" />
    {/* ceiling tube lights */}
    {[[-0.8, -1.0], [0.8, 1.2]].map(([x, z], i) => <group key={i}><TBox size={[0.18, 0.05, 1.2]} pos={[x, 2.96, z]} color="#FFFFF4" emissive="#FFFFF0" emissiveIntensity={night ? 0.1 : 1.6} outline={0} />{!night && <Glow pos={[x, 2.9, z]} size={0.9} color="#FFFFF0" opacity={0.3} />}</group>)}
    <pointLight position={[0, 2.6, 0]} color={night ? '#B8C8F0' : '#FFF8EC'} intensity={night ? 2.5 : 5} distance={7} />
  </>
);
