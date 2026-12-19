/** Kanto — a barangay street with TWO places facing each other (phone kit, inaapi 2026-12-19).
 *  VICTOR'S STORE: the Tindahan store front at z -1.5 facing +z (window x -0.9..0.9, y 0.86..2.15, counter top y 0.91 at z -1.3),
 *    keeper inside around (0, 0, -2.1), buyers on the sidewalk (top y 0.12) around z -0.9. Wall clock + calendar on the front wall,
 *    a cash box on the counter, a desk with a drawer inside to the right (x 1.0, z -2.45).
 *  BEA'S HOUSE: across the street, front wall at z 7.9 facing -z (window x -0.9..0.9, counter top y 0.91 at z 7.7), Bea inside
 *    around (0, 0, 8.5), buyers on her sidewalk around z 7.3 (top y 0.12). Street (asphalt) z 1.1..5.3.
 *  time: 'noon' (hard white sun) | 'morning' (low warm sun from the east, long shadows). Brings its own light. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { WallClock, Calendar } from '../style/decor';
import { CashBox, CandyJar, EggTray, Bills } from '../style/tindaProps';

const GOODS = ['#E84A3C', '#F2C230', '#3C8FE8', '#47B05A', '#F08A2C', '#D63C8C', '#FFFFFF', '#8C5AD6'];
type V3 = [number, number, number];

const Shelf: React.FC<{ y: number; seed: number; z?: number }> = ({ y, seed, z = -2.75 }) => (
  <group position={[0, y, z]}>
    <TBox size={[2.6, 0.04, 0.4]} color="#8A5A3C" />
    {Array.from({ length: 13 }, (_, i) => {
      const c = GOODS[(i * 3 + seed) % GOODS.length], tall = (i + seed) % 3 === 0;
      return tall ? <TCyl key={i} r={0.06} h={0.3} pos={[-1.2 + i * 0.2, 0.17, 0]} color={c} /> : <TBox key={i} size={[0.15, 0.2, 0.14]} pos={[-1.2 + i * 0.2, 0.12, 0]} color={c} />;
    })}
  </group>
);

const SideHouse: React.FC<{ x: number; color: string; roof: string }> = ({ x, color, roof }) => (
  <group position={[x, 0, -1.2]}>
    <TBox size={[3.0, 2.8, 0.3]} pos={[0, 1.4, 0]} color={color} />
    <TBox size={[3.4, 0.25, 1.4]} pos={[0, 3.0, 0.4]} rot={[0.25, 0, 0]} color={roof} />
    <TBox size={[0.9, 0.9, 0.05]} pos={[-0.6, 1.7, 0.17]} color="#26324A" outline={0} />
    {[0, 1, 2, 3, 4].map((i) => <TBox key={i} size={[0.9, 0.03, 0.06]} pos={[-0.6, 1.3 + i * 0.2, 0.2]} color="#E8E2D2" />)}
    <TBox size={[0.8, 2.0, 0.06]} pos={[0.8, 1.0, 0.17]} color="#7A4E32" />
    <TCyl r={0.04} h={0.06} pos={[1.05, 1.0, 0.22]} rot={[Math.PI / 2, 0, 0]} color="#E0C060" />
  </group>
);

/** one side of the street in local coords (front wall at z -1.5 facing +z): walls round the window, sidewalk, curb, plants, side houses */
const Block: React.FC<{ wall: [string, string]; f: number; left: [string, string]; right: [string, string]; children?: React.ReactNode }> = ({ wall, left, right, children }) => (
  <>
    <TBox size={[14, 0.12, 2.6]} pos={[0, 0.06, -0.2]} color="#C9C2B4" round={0.02} />
    <TBox size={[14, 0.14, 0.15]} pos={[0, 0.07, 1.1]} color="#E6E0D2" round={0.02} />
    <Wall kind="stone" a={wall[0]} b={wall[1]} size={[0.8, 3.0]} pos={[-1.3, 1.5, -1.5]} repeat={[1, 2]} />
    <Wall kind="stone" a={wall[0]} b={wall[1]} size={[0.8, 3.0]} pos={[1.3, 1.5, -1.5]} repeat={[1, 2]} />
    <Wall kind="stone" a={wall[0]} b={wall[1]} size={[1.8, 0.86]} pos={[0, 0.43, -1.5]} repeat={[1, 1]} />
    <Wall kind="stone" a={wall[0]} b={wall[1]} size={[1.8, 0.85]} pos={[0, 2.575, -1.5]} repeat={[1, 1]} />
    <Wall kind="planks" a="#B08458" b="#9A7048" size={[3.2, 3.0]} pos={[0, 1.5, -3.0]} repeat={[3, 2]} />
    <Floor kind="tiles" a="#D9CDB6" b="#C4B79C" size={[3.2, 1.5]} repeat={[3, 2]} pos={[0, 0.005, -2.25]} />
    {[-1.6, 1.6].map((x) => <TBox key={x} size={[0.1, 3.0, 1.5]} pos={[x, 1.5, -2.25]} color={wall[1]} />)}
    <TBox size={[3.3, 0.1, 1.6]} pos={[0, 3.0, -2.25]} color="#D9CDB6" outline={0} />
    <TSphere r={0.07} pos={[0, 2.75, -2.2]} color="#FFF1C0" emissive="#FFD070" emissiveIntensity={2} />
    <pointLight position={[0, 2.6, -2.2]} color="#FFD08A" intensity={4} distance={3} />
    <Glow pos={[0, 2.75, -2.15]} size={0.5} color="#FFE0A0" opacity={0.5} />
    <SideHouse x={-3.4} color={left[0]} roof={left[1]} />
    <SideHouse x={3.4} color={right[0]} roof={right[1]} />
    {[-1.95, 1.95].map((x) => <TBox key={x} size={[0.3, 3.1, 0.35]} pos={[x, 1.55, -1.45]} color="#D8D0C0" />)}
    {[[-1.5, 0.35], [2.5, 0.3], [-2.4, 0.5]].map(([x, s], i) => (
      <group key={i} position={[x, 0.12, -1.05]}>
        <TCyl r={0.16 * s / 0.35} r2={0.12 * s / 0.35} h={0.3} pos={[0, 0.15, 0]} color="#B5603A" />
        {[0, 1, 2, 3, 4].map((k) => <TSphere key={k} r={0.18 * s / 0.35} pos={[Math.cos(k * 1.3) * 0.12, 0.45 + (k % 3) * 0.14, Math.sin(k * 1.3) * 0.08]} scale={[1, 1.3, 0.7]} color={k % 2 ? '#3E8A3A' : '#5DB24A'} />)}
      </group>
    ))}
    {children}
  </>
);

export interface KantoProps {
  f: number; time?: 'noon' | 'morning';
  kahaOpen?: number;            // Victor's cash box lid 0..1
  drawer?: number;              // Victor's desk drawer 0 shut .. 1 out (shows the envelope with the ₱2,000)
  drawerMoney?: boolean;
  calendar?: number;            // days crossed on Victor's calendar
  clock?: [number, number];     // Victor's wall clock [h, m]
  eggDrop?: number;             // frame an egg rolls off the tray on Victor's counter
  shutter?: number;             // Bea's window shutter 0 shut .. 1 open
  ebang?: { jars?: number; tray?: number; sign?: number };   // frames each piece of the EBANG STORE appears (put down by Bea)
  beaClock?: [number, number];
}

export const Kanto: React.FC<KantoProps> = ({ f, time = 'noon', kahaOpen = 0, drawer = 0, drawerMoney = true, calendar = 0, clock = [8, 5], eggDrop, shutter = 0, ebang, beaClock = [6, 0] }) => {
  const M = time === 'morning';
  const on = (at?: number) => at !== undefined && f >= at;
  const drop = (at?: number) => (at === undefined ? 0 : Math.max(0, 1 - (f - at) / 8));   // a placed piece settles down 8 cm over 8 f
  return (
    <>
      <SkyDome time={M ? 'dusk' : 'day'} f={f} />
      <fog attach="fog" args={[M ? '#F2D6B8' : '#CFE6F4', 16, 44]} />
      <Lights keyColor={M ? '#FFD39A' : '#FFF1D6'} keyPos={M ? [-6, 3.2, 3.5] : [2.5, 7, 4]} keyI={M ? 3.2 : 3.6} fill={M ? '#9AB4E0' : '#8FB8F0'} fillI={1.0} amb={0.32} shadowBox={9} target={[0, 0.8, 3.2]} rim={M ? '#FFC890' : undefined} />
      {/* far world both ways: hills, back rows of houses, trees, posts and wires */}
      <mesh position={[-6, 0, -30]}><coneGeometry args={[16, 7, 5]} /><meshStandardMaterial color="#6E86A8" roughness={1} /></mesh>
      <mesh position={[12, 0, 40]}><coneGeometry args={[14, 6, 5]} /><meshStandardMaterial color="#7E94B4" roughness={1} /></mesh>
      <NeighborHouse pos={[-1.5, 0, -7]} w={4.2} h={3.8} color="#D8C0A0" roof="#8A3A30" seed={4} f={f} />
      <NeighborHouse pos={[4.0, 0, -8]} w={3.6} h={3.4} color="#C8E0C8" roof="#4A6A8A" seed={5} f={f} />
      <NeighborHouse pos={[1.5, 0, 14]} rotY={Math.PI} w={4.2} h={3.6} color="#E8D0B0" roof="#7A3A2A" seed={8} f={f} />
      <NeighborHouse pos={[-4.0, 0, 15]} rotY={Math.PI} w={3.6} h={3.4} color="#B8D0E8" roof="#8A4A3A" seed={2} f={f} />
      <Tree pos={[1.8, 0, -4.2]} f={f} s={1.15} seed={9} />
      <Tree pos={[-4.6, 0, -3.8]} f={f} s={0.95} seed={11} leaf="#5FA846" />
      <Tree pos={[-2.2, 0, 11]} f={f} s={1.1} seed={3} />
      <PowerPost pos={[-2.6, 0, -3.0]} span={12} />
      <Floor kind="stone" a="#6E6B68" b="#625F5C" size={[40, 40]} repeat={[18, 18]} />
      {/* street paint: a faded centre line */}
      {Array.from({ length: 8 }, (_, i) => <TBox key={i} size={[0.9, 0.006, 0.08]} pos={[-7 + i * 2, 0.004, 3.2]} color="#E8E0C8" outline={0} cast={false} />)}
      <TCyl r={0.09} r2={0.11} h={7} pos={[2.4, 3.5, 1.0]} color="#9A968E" />
      <TBox size={[1.2, 0.08, 0.08]} pos={[2.4, 6.5, 1.0]} color="#6E6A64" />
      {[-0.4, 0, 0.4].map((z) => <TBox key={z} size={[16, 0.02, 0.02]} pos={[-5.5, 6.35 - Math.abs(z) * 0.3, 1.0 + z]} rot={[0, 0, 0.02]} color="#222" outline={0} />)}
      {[0, 1].map((i) => <TBox key={i} size={[0.02, 0.02, 7]} pos={[2.4 - i * 0.3, 6.2 - i * 0.2, 4.5]} rot={[0.03, 0, 0]} color="#222" outline={0} />)}

      {/* ── VICTOR'S STORE ── */}
      <Block wall={['#F0C64A', '#E3B63A']} f={f} left={['#E8A0B0', '#B24A3A']} right={['#9CC8E0', '#3E5C8A']}>
        <TBox size={[2.0, 0.1, 0.5]} pos={[0, 0.86, -1.3]} color="#2F8C5A" />
        <TBox size={[2.0, 0.08, 0.12]} pos={[0, 2.15, -1.4]} color="#2F8C5A" />
        {Array.from({ length: 11 }, (_, i) => <TCyl key={i} r={0.018} h={1.25} pos={[-0.9 + i * 0.18, 1.52, -1.38]} color="#2F8C5A" />)}
        <Sign text="BAWAL UTANG" pos={[0.62, 1.12, -1.34]} w={0.42} h={0.16} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.55} />
        <Sign text="SARI-SARI STORE" sub="Tindahan ni Victor" pos={[0, 2.55, -1.42]} w={2.6} h={0.6} bg="#6A3AA8" fg="#FFF6DC" border="#2E1A4E" size={0.42} />
        <Shelf y={1.25} seed={0} /><Shelf y={1.7} seed={3} /><Shelf y={2.15} seed={5} />
        {[-0.7, -0.45, 0.45, 0.7].map((x, i) => (
          <group key={x} position={[x, 2.05, -1.62]}>
            {Array.from({ length: 6 }, (_, j) => <TBox key={j} size={[0.12, 0.14, 0.02]} pos={[0, -j * 0.15, 0]} rot={[0, 0, Math.sin(f / 20 + i + j) * 0.05]} color={GOODS[(i + j) % GOODS.length]} outline={0} />)}
          </group>
        ))}
        <WallClock pos={[-1.3, 2.25, -1.47]} r={0.17} hour={clock[0]} minute={clock[1]} />
        <Calendar pos={[1.3, 1.75, -1.47]} month="DISYEMBRE" crossed={calendar} />
        <CashBox pos={[-0.55, 0.91, -1.17]} open={kahaOpen} empty />
        {/* Bea's selling table on the sidewalk, right of the window (top y 0.86): egg tray, a tin of coins, a stool behind */}
        <group position={[1.1, 0.12, -0.85]}>
          <TBox size={[0.8, 0.04, 0.46]} pos={[0, 0.72, 0]} color="#C89A5A" />
          {[[-0.36, -0.19], [0.36, -0.19], [-0.36, 0.19], [0.36, 0.19]].map(([x, z], i) => <TBox key={i} size={[0.04, 0.7, 0.04]} pos={[x, 0.35, z]} color="#8A5A3C" />)}
          <TBox size={[0.82, 0.03, 0.48]} pos={[0, 0.755, 0]} color="#E85A5A" outline={0} />
          <TCyl r={0.06} h={0.07} pos={[0.36, 0.8, -0.15]} color="#B8C0C8" />
          <TCyl r={0.14} h={0.04} pos={[0.1, 0.42, -0.45]} color="#3C8FE8" />
          {[0, 1, 2].map((i) => <TCyl key={i} r={0.015} h={0.42} pos={[0.1 + Math.cos(i * 2.1) * 0.1, 0.21, -0.45 + Math.sin(i * 2.1) * 0.1]} color="#2E6FB8" outline={0} />)}
        </group>
        <EggTray pos={[1.25, 0.89, -0.88]} f={f} drop={eggDrop} floorY={0.12} />
        {/* the desk with the drawer, inside on the right */}
        <group position={[1.0, 0, -2.45]}>
          <TBox size={[0.7, 0.72, 0.45]} pos={[0, 0.36, 0]} color="#7A4E32" />
          <TBox size={[0.6, 0.14, 0.42]} pos={[0, 0.58, 0.05 + drawer * 0.3]} color="#8A5A3C">
            <TBox size={[0.12, 0.03, 0.04]} pos={[0, 0, 0.22]} color="#E0C060" />
          </TBox>
          {drawerMoney && <Bills pos={[0, 0.645, 0.05 + drawer * 0.3]} n={2} envelope />}
          <TBox size={[0.2, 0.04, 0.28]} pos={[-0.15, 0.74, 0]} color="#F2EEDF" />
        </group>
      </Block>

      {/* ── BEA'S HOUSE (across the street, facing -z) ── */}
      <group position={[0, 0, 6.4]} rotation={[0, Math.PI, 0]}>
        <Block wall={['#7EC4D8', '#6AB2C8']} f={f} left={['#F0D088', '#9A4A3A']} right={['#D8B8E8', '#6A4A8A']}>
          <TBox size={[2.0, 0.1, 0.5]} pos={[0, 0.86, -1.3]} color="#8A5A3C" />
          <TBox size={[2.0, 0.08, 0.12]} pos={[0, 2.15, -1.4]} color="#8A5A3C" />
          {/* the wooden shutter: two leaves that swing out to the sides */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.9, 1.5, -1.42]} rotation={[0, s * -shutter * 1.9, 0]}>
              <TBox size={[0.9, 1.25, 0.05]} pos={[-s * 0.45, 0, 0]} color="#9A6A44">
                {[0, 1, 2, 3].map((k) => <TBox key={k} size={[0.82, 0.02, 0.06]} pos={[0, -0.45 + k * 0.3, 0]} color="#7A4E32" outline={0} />)}
              </TBox>
            </group>
          ))}
          <Shelf y={1.4} seed={6} /><Shelf y={1.85} seed={2} />
          <WallClock pos={[-1.3, 2.25, -1.47]} r={0.15} hour={beaClock[0]} minute={beaClock[1]} />
          {on(ebang?.jars) && [-0.62, -0.42, -0.22].map((x, i) => <CandyJar key={x} pos={[x, 0.91 + drop((ebang!.jars ?? 0) + i * 10) * 0.08, -1.3]} candy={i === 1 ? ['#3C8FE8', '#FFFFFF', '#F08A2C'] : undefined} />)}
          {on(ebang?.tray) && <EggTray pos={[0.42, 0.91 + drop(ebang!.tray) * 0.08, -1.28]} />}
          {on(ebang?.sign) && (
            <group position={[0, 2.42 + drop(ebang!.sign) * 0.1, -1.4]} rotation={[0, 0, -0.04]}>
              {/* a cardboard sign written in crayon by a kid */}
              <Sign text="EBANG STORE" pos={[0, 0, 0]} w={1.5} h={0.42} bg="#D8B884" fg="#D8304A" border="#8A6A44" size={0.6} />
              {[-0.6, 0.6].map((x) => <TCyl key={x} r={0.006} h={0.4} pos={[x, 0.3, 0.02]} rot={[0, 0, x > 0 ? -0.5 : 0.5]} color="#555" outline={0} />)}
            </group>
          )}
        </Block>
      </group>
    </>
  );
};
