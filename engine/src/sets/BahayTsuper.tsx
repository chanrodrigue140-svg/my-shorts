/** BahayTsuper — a driver's small plywood home at night or by day (phone kit, tonyo 2026-12-23). Room 5 × 4.4 m, open to the camera at +z.
 *  Back wall z -2 with the window (x 1.1) and the calendar; table at TABLE (top y 0.72): stand behind it at z -1.1, or beside it at z 0.2.
 *  `wall` / `curtain` colours make it another family's house · `tin` puts the biscuit tin on the table (see BiscuitTin) · `month` on the wall. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere, useCanvasTex } from '../style/toon';
import { SkyDome, NeighborHouse, Tree } from '../style/exterior';
import { Calendar, FramedArt, PottedPlant } from '../style/decor';
import { Bed } from '../style/props2';

type V3 = [number, number, number];
export const TABLE: V3 = [0, 0, -0.35];
export const TABLE_Y = 0.72;

/** the old biscuit tin used as a bank: `fill` 0..1 = the money showing at the top, `lid` true = shut with a slot */
export const BiscuitTin: React.FC<{ pos?: V3; rot?: V3; s?: number; lid?: boolean; fill?: number; dented?: boolean; fresh?: boolean }> = ({ pos = [0, 0, 0], rot, s = 1, lid, fill = 0, dented, fresh }) => {
  const tex = useCanvasTex(512, 200, (g) => {
    g.fillStyle = fresh ? '#2E7AC8' : '#C8382E'; g.fillRect(0, 0, 512, 200);
    g.fillStyle = '#F2D070'; g.fillRect(0, 12, 512, 12); g.fillRect(0, 176, 512, 12);
    [128, 384].forEach((x) => { g.fillStyle = '#FFF2D0'; g.beginPath(); g.ellipse(x, 100, 108, 58, 0, 0, 7); g.fill(); g.fillStyle = '#7A2A1E'; g.font = '900 46px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('BISKWIT', x, 116); });
    if (!fresh) { g.fillStyle = 'rgba(110,60,30,0.55)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 97) % 512, (i * 53) % 2 ? 190 - (i % 5) * 6 : (i % 4) * 6, 5 + (i % 4) * 4, 0, 7); g.fill(); } }
  }, [fresh]);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <TCyl r={0.135} h={0.2} pos={[0, 0.1, 0]} color="#A83028" /><mesh position={[0, 0.1, 0]} rotation={[0, Math.PI * 0.5, 0]}><cylinderGeometry args={[0.138, 0.138, 0.196, 32, 1, true]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>
      {dented && <TBox size={[0.07, 0.1, 0.03]} pos={[0.07, 0.1, 0.118]} rot={[0, 0.5, 0.4]} color="#7A2018" outline={0} />}
      {lid ? <><TCyl r={0.145} h={0.03} pos={[0, 0.21, 0]} color="#E0C060" /><TBox size={[0.09, 0.006, 0.014]} pos={[0, 0.227, 0]} color="#2A1A10" outline={0} round={0} /></>
        : <><TCyl r={0.12} h={0.01} pos={[0, 0.2, 0]} color="#3A241A" outline={0} />
          {fill > 0 && Array.from({ length: 12 }, (_, i) => <TCyl key={i} r={0.036} h={0.01} pos={[Math.cos(i * 2.4) * 0.07 * Math.sqrt(i / 9), 0.2 + fill * (0.012 + (i % 3) * 0.012), Math.sin(i * 2.4) * 0.07 * Math.sqrt(i / 9)]} rot={[(i % 3) * 0.3, 0, (i % 2) * 0.4]} color={i % 3 ? '#E8C25A' : '#C9CCD2'} />)}
          {fill > 0.5 && [0, 1, 2].map((i) => <TBox key={i} size={[0.05, 0.16, 0.008]} pos={[-0.05 + i * 0.05, 0.26, -0.03]} rot={[0.1, i * 0.4, -0.3 + i * 0.3]} color={['#6FA6D8', '#D8A03C', '#6FB88A'][i]} />)}</>}
    </group>
  );
};

export const BahayTsuper: React.FC<{ f: number; night?: boolean; wall?: [string, string]; curtain?: string; month?: string; crossed?: number; storm?: boolean; table?: React.ReactNode }> =
  ({ f, night = true, wall = ['#8FC0A0', '#7EB090'], curtain = '#E8A04A', month = 'ENERO', crossed = 5, storm, table }) => {
    const bolt = storm && (f % 97 < 3 || (f % 97 > 6 && f % 97 < 9));
    return (
      <>
        <SkyDome time={night ? 'night' : 'day'} f={f} />
        <Lights keyColor={night ? '#FFD49A' : '#FFF1D6'} keyPos={[1.2, 4.2, 4]} keyI={night ? 2.0 : 2.6} fill={night ? '#6A7CB8' : '#A8C4F0'} fillI={0.95} amb={0.4} shadowBox={5} target={[0, 0.9, -0.4]} rim={night ? '#FFC880' : undefined} />
        <NeighborHouse pos={[2.2, -0.2, -9]} w={4} h={3} color="#B8A0A8" roof="#5A3A4A" seed={3} f={f} night={night} /><Tree pos={[-0.2, 0, -6]} f={f} s={0.9} seed={5} />
        <Floor kind="planks" a="#9A7450" b="#8A6644" size={[5, 5]} repeat={[4, 4]} pos={[0, 0, 0.3]} />
        <Floor kind="fabric" a="#C85A4A" b="#E0B060" size={[1.9, 1.2]} repeat={[3, 2]} pos={[0, 0.012, 0.9]} />
        {/* the back wall around the window */}
        <Wall kind="planks" a={wall[0]} b={wall[1]} size={[3.05, 2.8]} pos={[-0.975, 1.4, -2]} repeat={[4, 2]} />
        <Wall kind="planks" a={wall[0]} b={wall[1]} size={[0.85, 2.8]} pos={[2.075, 1.4, -2]} repeat={[1, 2]} />
        <Wall kind="planks" a={wall[0]} b={wall[1]} size={[1.1, 1.1]} pos={[1.1, 0.55, -2]} repeat={[1, 1]} /><Wall kind="planks" a={wall[0]} b={wall[1]} size={[1.1, 0.6]} pos={[1.1, 2.5, -2]} repeat={[1, 1]} />
        <Wall kind="planks" a={wall[1]} b={wall[0]} size={[4.8, 2.8]} pos={[-2.5, 1.4, 0.3]} rotY={Math.PI / 2} repeat={[5, 2]} /><Wall kind="planks" a={wall[1]} b={wall[0]} size={[4.8, 2.8]} pos={[2.5, 1.4, 0.3]} rotY={-Math.PI / 2} repeat={[5, 2]} />
        {[-2.45, -0.9, 0.5, 1.7, 2.45].map((x) => <TBox key={x} size={[0.09, 2.8, 0.07]} pos={[x, 1.4, -1.95]} color="#7A5434" />)}
        <TBox size={[5, 0.1, 0.08]} pos={[0, 0.05, -1.94]} color="#6A4428" />
        <TBox size={[1.24, 0.07, 0.16]} pos={[1.1, 1.08, -1.94]} color="#8A5A3C" /><TBox size={[1.24, 0.07, 0.12]} pos={[1.1, 2.22, -1.94]} color="#8A5A3C" /><TBox size={[0.04, 1.1, 0.04]} pos={[1.1, 1.65, -1.96]} color="#8A5A3C" />
        {[-1, 1].map((s) => <TBox key={s} size={[0.26, 1.15, 0.04]} pos={[1.1 + s * 0.48, 1.68, -1.88]} rot={[0, 0, s * Math.sin(f * 0.04) * 0.02]} color={curtain} round={0.02} />)}
        {night && <Glow pos={[1.35, 2.0, -3.4]} size={1.0} color="#C8D8FF" opacity={0.6} />}
        {bolt && <><mesh position={[1.1, 1.65, -2.4]}><planeGeometry args={[1.4, 1.4]} /><meshBasicMaterial color="#DDE8FF" /></mesh><pointLight position={[1.1, 1.7, -1.5]} color="#D8E4FF" intensity={14} distance={7} /></>}
        {/* yero ceiling with rafters and the bare bulb */}
        <TBox size={[5.2, 0.06, 5]} pos={[0, 2.86, 0.3]} color="#7C8490" />{[-1.6, -0.6, 0.4, 1.4].map((z) => <TBox key={z} size={[5, 0.1, 0.08]} pos={[0, 2.78, z]} color="#6A4428" />)}
        <TCyl r={0.008} h={0.5} pos={[0.1, 2.52, -0.5]} color="#222" outline={0} /><TSphere r={0.06} pos={[0.1, 2.24, -0.5]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={night ? 2 : 0.4} />
        {night && <><Glow pos={[0.1, 2.24, -0.45]} size={0.9} color="#FFE0A0" opacity={0.6} /><pointLight position={[0.1, 2.05, 0]} color="#FFCE88" intensity={5} distance={5} /></>}
        {/* furniture */}
        <Bed pos={[-1.75, 0, -1.0]} w={1.0} blanket={curtain} />
        <TBox size={[1.6, 0.06, 0.74]} pos={[TABLE[0], TABLE_Y - 0.03, TABLE[2]]} color="#A8744A" />{[[-0.7, -0.28], [0.7, -0.28], [-0.7, 0.28], [0.7, 0.28]].map(([x, z], i) => <TBox key={i} size={[0.07, 0.68, 0.07]} pos={[x, 0.34, TABLE[2] + z]} color="#7A4E32" />)}
        <TBox size={[1.62, 0.012, 0.76]} pos={[TABLE[0], TABLE_Y + 0.002, TABLE[2]]} color="#EADFC0" outline={0} round={0} />
        <Calendar pos={[-0.35, 1.75, -1.93]} month={month} crossed={crossed} /><FramedArt pos={[0.18, 2.05, -1.93]} size={[0.42, 0.34]} art="family" />
        <Sign text="GOD BLESS OUR HOME" pos={[-1.6, 2.15, -1.93]} w={1.0} h={0.26} bg="#FFF6DC" fg="#8A2A30" border="#C89A4A" size={0.5} />
        <TBox size={[0.7, 1.0, 0.45]} pos={[2.1, 0.5, -0.9]} color="#8A5A3C" />{[0.25, 0.55, 0.85].map((y) => <TBox key={y} size={[0.03, 0.24, 0.38]} pos={[1.74, y, -0.9]} color="#A8744A" />)}
        <TCyl r={0.09} r2={0.1} h={0.2} pos={[2.1, 1.1, -1.0]} color="#C9CED6" /><PottedPlant pos={[2.1, 1.0, -0.72]} s={0.5} f={f} />
        {/* the electric fan */}
        <group position={[1.95, 0, 0.5]} rotation={[0, -0.7 + Math.sin(f * 0.03) * 0.3, 0]}><TCyl r={0.17} h={0.05} pos={[0, 0.03, 0]} color="#3C8FE8" /><TCyl r={0.02} h={0.8} pos={[0, 0.42, 0]} color="#D8DCE4" />
          <TCyl r={0.22} h={0.03} pos={[0, 0.95, 0.06]} rot={[Math.PI / 2, 0, 0]} color="#9AC8F0" opacity={0.5} outline={0} />{[0, 1, 2].map((i) => <TBox key={i} size={[0.09, 0.36, 0.01]} pos={[0, 0.95, 0.08]} rot={[0, 0, f * 0.9 + i * 1.05]} color="#3C8FE8" outline={0} />)}</group>
        {[-0.3, 0.05, 0.4].map((z, i) => <TBox key={z} size={[0.05, 0.62, 0.36]} pos={[-2.42, 1.75, 0.5 + z * 1.2]} rot={[Math.sin(f * 0.05 + i) * 0.03, 0, 0]} color={['#D84A3A', '#3E7CC8', '#F4F0E6'][i]} />)}
        {table}
      </>
    );
  };
