/**
 * Rooms2 — three new places built to rules/threejs_environment_master.md (closed structure, exterior depth, 15+ props, life):
 *  · Kwarto   — a young creator's bedroom-studio at night: PC with an editing app, desk chair, ring light, purple LED strips,
 *               posters, bookshelf, bed, plant, window onto the night street.  Desk at (-0.9, 0, -1.3); stand around (0, 0, 0.4).
 *  · Hapag    — a family dining room at night: table set with rice, ulam and a pitcher under a hanging lamp, four chairs,
 *               a china cabinet, wainscoting, family photo, clock, calendar, a window onto the street. Table at (0, 0, 0.2).
 *  · Palengke — a sunny market street: three fruit and vegetable stalls with striped tarps, banderitas, crates, houses, trees,
 *               wires, sky. People walk along x at z 0.5..1.5.
 */
import React from 'react';
import { Lights } from '../style/kit';
import { TBox } from '../style/toon';
import { Surface, PMat, WoodTable, WindowDressing, Baseboard, Edges } from '../style/furniture';
import { FramedArt, WallClock, Calendar, TableLamp, Vase, PottedPlant, Pillow, CeilingFan } from '../style/decor';
import { Monitor, DeskChair, RingLight, LedStrip, Bed, BookShelf, Poster, TableSetting, HangingLamp, WoodChair, MarketStall, Banderitas } from '../style/props2';
import { Neighborhood, SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { DustMotes } from '../style/v2fx';

type V3 = [number, number, number];

/** four walls with a window cut in the back wall (x0..x1, y0..y1), a ceiling with a beam, baseboards */
const Shell: React.FC<{ w: number; d: number; h: number; wall: string; floor: 'wood' | 'tile'; floorBase: string; win: [number, number, number, number]; ceil?: string }> = ({ w, d, h, wall, floor, floorBase, win, ceil = '#EDE6D6' }) => {
  const [x0, x1, y0, y1] = win, back = -d / 2;
  return (
    <>
      <Surface kind={floor} base={floorBase} size={[w, d]} pos={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} repeat={floor === 'wood' ? [w / 1.4, d / 1.4] : [w, d]} />
      <Surface kind="plaster" base={wall} size={[x0 + w / 2, h]} pos={[(-w / 2 + x0) / 2, h / 2, back]} repeat={[1.2, 1]} />
      <Surface kind="plaster" base={wall} size={[w / 2 - x1, h]} pos={[(x1 + w / 2) / 2, h / 2, back]} repeat={[0.8, 1]} seed={3} />
      <Surface kind="plaster" base={wall} size={[x1 - x0, y0]} pos={[(x0 + x1) / 2, y0 / 2, back]} repeat={[0.5, 0.4]} seed={4} />
      <Surface kind="plaster" base={wall} size={[x1 - x0, h - y1]} pos={[(x0 + x1) / 2, (y1 + h) / 2, back]} repeat={[0.5, 0.3]} seed={5} />
      {[[x0, (y0 + y1) / 2, 0.06, y1 - y0], [x1, (y0 + y1) / 2, 0.06, y1 - y0]].map(([x, y, ww, hh], i) => <TBox key={i} size={[ww, hh, 0.2]} pos={[x, y, back - 0.1]} color={wall} outline={0} />)}
      {[y0, y1].map((y) => <TBox key={y} size={[x1 - x0 + 0.06, 0.06, 0.2]} pos={[(x0 + x1) / 2, y, back - 0.1]} color={wall} outline={0} />)}
      <Surface kind="plaster" base={wall} size={[d, h]} pos={[-w / 2, h / 2, 0]} rot={[0, Math.PI / 2, 0]} repeat={[1.4, 1]} seed={6} />
      <Surface kind="plaster" base={wall} size={[d, h]} pos={[w / 2, h / 2, 0]} rot={[0, -Math.PI / 2, 0]} repeat={[1.4, 1]} seed={7} />
      <Surface kind="plaster" base={wall} size={[w, h]} pos={[0, h / 2, d / 2]} rot={[0, Math.PI, 0]} repeat={[1.4, 1]} seed={8} />
      <Surface kind="plaster" base={ceil} size={[w, d]} pos={[0, h, 0]} rot={[Math.PI / 2, 0, 0]} repeat={[1, 1]} seed={9} />
      {[-d / 4, d / 4].map((z) => <TBox key={z} size={[w, 0.12, 0.14]} pos={[0, h - 0.06, z]} color="#5C3A25" />)}
      <Baseboard from={[0, 0.06, back + 0.015]} length={w} />
      <Baseboard from={[-w / 2 + 0.015, 0.06, 0]} length={d} rotY={Math.PI / 2} />
      <Baseboard from={[w / 2 - 0.015, 0.06, 0]} length={d} rotY={-Math.PI / 2} />
    </>
  );
};

/** monitorClip: frame images (engine/public) for the big monitor's preview; seat: the desk chair's seat height (fit it to who sits) */
export const Kwarto: React.FC<{ f: number; monitorClip?: string[]; seat?: number }> = ({ f, monitorClip, seat = 0.48 }) => (
  <>
    <fog attach="fog" args={['#141432', 10, 40]} />
    <Lights keyColor="#8C9CFF" keyPos={[2.5, 4, -3]} keyI={1.3} fill="#4A3A8A" fillI={0.9} amb={0.22} shadowBox={5} target={[0, 1, 0]} />
    <pointLight position={[-0.9, 2.2, -0.4]} color="#FFC890" intensity={3.5} distance={4} />
    <Shell w={4.4} d={5.2} h={2.9} wall="#3A3F7A" floor="wood" floorBase="#8A5A3C" win={[0.4, 1.6, 1.1, 2.2]} ceil="#2A2E58" />
    <Neighborhood origin={[1.0, 0, -3.2]} f={f} time="night" />
    <WindowDressing pos={[1.0, 1.65, -2.58]} size={[1.2, 1.1]} curtain="#5A4AA8" f={f} frame="#E8E2F0" />
    {/* desk corner: desk, monitor with the editing app, keyboard, mug, mic on an arm, desk chair, ring light */}
    <WoodTable pos={[-0.9, 0, -2.15]} size={[1.5, 0.65]} h={0.76} wood="#3A2A24" />
    <Monitor pos={[-0.8, 0.77, -2.32]} f={f} w={1.38} clip={monitorClip} />
    <Monitor pos={[-1.85, 0.77, -2.05]} f={f + 40} w={0.4} rotY={0.55} />
    <TBox size={[0.44, 0.025, 0.15]} pos={[-0.85, 0.79, -1.98]} color="#1E1E24" round={0.008} />
    <TBox size={[0.08, 0.02, 0.12]} pos={[-0.5, 0.79, -1.98]} color="#1E1E24" round={0.01} />
    <Vase pos={[-0.3, 0.77, -2.1]} color="#F2C230" h={0.11} />
    <DeskChair pos={[-0.85, 0, -1.45]} rotY={Math.PI} color="#3A2E5A" seatH={seat} />
    <RingLight pos={[0.35, 0, -1.75]} rotY={-0.7} />
    <LedStrip from={[-2.15, 2.82, -2.55]} to={[2.15, 2.82, -2.55]} f={f} hue={0.78} />
    <LedStrip from={[-2.15, 2.82, -2.55]} to={[-2.15, 2.82, 2.5]} f={f} hue={0.82} />
    <LedStrip from={[-1.65, 0.74, -2.47]} to={[-0.15, 0.74, -2.47]} f={f} hue={0.55} />
    {/* walls: posters, shelf of books, a clock, a framed graduation photo */}
    <Poster pos={[-2.18, 1.75, -1.2]} rotY={Math.PI / 2} title="KWENTO" bg="#3A1E5A" fg="#FFC21A" />
    <Poster pos={[-2.18, 1.7, -0.35]} rotY={Math.PI / 2} title="PART 2" bg="#1E3A5A" fg="#3DDC84" size={[0.45, 0.62]} tilt={0.04} />
    <Poster pos={[-2.18, 1.65, 0.5]} rotY={Math.PI / 2} title="VIRAL" bg="#5A1E2A" fg="#FF8A3A" size={[0.42, 0.58]} tilt={-0.03} />
    <BookShelf pos={[-0.9, 1.55, -2.45]} w={1.3} rows={2} />
    <WallClock pos={[2.18, 2.2, -1.2]} rotY={-Math.PI / 2} hour={11} minute={45} r={0.16} />
    <FramedArt pos={[2.18, 1.65, -0.4]} size={[0.32, 0.42]} art="graduate" seed={8} rotY={-Math.PI / 2} />
    {/* bed, pillows, a plant, a rug, a fan on the ceiling */}
    <Bed pos={[1.45, 0, 0.75]} rotY={-Math.PI / 2} blanket="#5A4AA8" />
    <Pillow pos={[1.55, 0.62, -0.05]} rot={[0.3, -1.2, 0]} color="#FFC21A" accent="#B8862A" pattern="dots" />
    <PottedPlant pos={[1.85, 0, -2.25]} s={1.1} f={f} />
    <mesh position={[0, 0.006, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.1, 48]} /><PMat kind="fabric" base="#4A3A7A" repeat={[2, 2]} /></mesh>
    <CeilingFan pos={[0, 2.9, 0.4]} f={f} light={false} />
    <DustMotes f={f} box={[[0.4, 0.8, -2.4], [1.6, 2.2, -0.6]]} count={200} color="#C8C8FF" />
  </>
);

export const Hapag: React.FC<{ f: number }> = ({ f }) => (
  <>
    <fog attach="fog" args={['#2A1E1A', 10, 40]} />
    <Lights keyColor="#FFD2A0" keyPos={[1.5, 4, 2]} keyI={1.6} fill="#5A6AA8" fillI={0.7} amb={0.25} shadowBox={5} target={[0, 0.8, 0]} />
    <Shell w={4.8} d={5.4} h={3.0} wall="#E8D2A8" floor="tile" floorBase="#D8CDB4" win={[-1.9, -0.7, 1.05, 2.15]} />
    {/* wainscoting: wood panels on the lower walls */}
    <mesh position={[0.55, 0.5, -2.69]}><planeGeometry args={[3.7, 1.0]} /><PMat kind="wood" base="#7A4E32" repeat={[3, 1]} /></mesh>
    <TBox size={[4.8, 0.05, 0.05]} pos={[0, 1.02, -2.67]} color="#5C3A25" />
    <Neighborhood origin={[-1.3, 0, -3.4]} f={f} time="night" />
    <WindowDressing pos={[-1.3, 1.6, -2.68]} size={[1.2, 1.1]} curtain="#C8664C" f={f} />
    {/* the table, set for dinner, four chairs, the hanging lamp */}
    <WoodTable pos={[0, 0, 0.2]} size={[1.6, 0.9]} h={0.76} wood="#6A4028" />
    <mesh position={[0, 0.775, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.5]} /><PMat kind="fabric" base="#C8302A" /></mesh>
    <TableSetting pos={[0, 0.775, 0.2]} f={f} seats={4} span={0.9} />
    {[[-0.45, 0.75, Math.PI], [0.45, 0.75, Math.PI], [-0.45, -0.35, 0], [0.45, -0.35, 0]].map(([x, z, r], i) => <WoodChair key={i} pos={[x, 0, z]} rotY={r} />)}
    <HangingLamp pos={[0, 3.0, 0.2]} drop={1.25} f={f} />
    {/* china cabinet with plates, a side table with a radio, wall photo, clock, calendar */}
    <group position={[1.5, 0, -2.4]}>
      <TBox size={[1.1, 1.9, 0.45]} pos={[0, 0.95, 0]} color="#5C3A25" round={0.02} />
      {[0.75, 1.25].map((y) => <TBox key={y} size={[1.0, 0.03, 0.4]} pos={[0, y, 0.03]} color="#7A4E32" />)}
      {[-0.35, -0.12, 0.12, 0.35].flatMap((x) => [0.92, 1.42].map((y) => <mesh key={`${x}${y}`} position={[x, y, 0.08]} rotation={[0.25, 0, 0]}><circleGeometry args={[0.1, 24]} /><meshPhysicalMaterial color="#F2EEE6" roughness={0.2} clearcoat={1} /></mesh>))}
      <mesh position={[0, 1.15, 0.235]}><planeGeometry args={[1.0, 1.05]} /><meshPhysicalMaterial color="#DDF0F0" transparent opacity={0.18} roughness={0.05} clearcoat={1} /></mesh>
    </group>
    <FramedArt pos={[-0.2, 2.05, -2.69]} size={[0.6, 0.42]} art="family" seed={11} />
    <WallClock pos={[0.7, 2.25, -2.69]} hour={7} minute={20} r={0.17} />
    <Calendar pos={[2.38, 1.7, -1.2]} rotY={-Math.PI / 2} />
    <TableLamp pos={[-2.1, 0.66, -0.9]} />
    <WoodTable pos={[-2.1, 0, -0.9]} size={[0.45, 0.45]} h={0.65} shelf />
    <PottedPlant pos={[2.0, 0, 1.6]} s={1.2} f={f} leaf="#3E8A3A" />
    <CeilingFan pos={[0, 3.0, 2.0]} f={f} />
  </>
);

export const Palengke: React.FC<{ f: number }> = ({ f }) => (
  <>
    <SkyDome time="day" f={f} />
    <fog attach="fog" args={['#CFE6F4', 18, 60]} />
    <Lights keyColor="#FFF1D6" keyPos={[3, 7, 4]} keyI={2.3} fill="#8FB8F0" fillI={0.9} amb={0.25} shadowBox={8} target={[0, 0.8, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><PMat kind="concrete" base="#9A968E" repeat={[10, 10]} /></mesh>
    <MarketStall pos={[-2.6, 0, -1.4]} f={f} tarp={['#2E6FB8', '#F2EEE2']} fruit={['#F2C230', '#F2C230', '#E8463C']} sign="₱60/kilo" />
    <MarketStall pos={[0.2, 0, -1.6]} f={f + 30} tarp={['#E8463C', '#F2EEE2']} fruit={['#3E8A3A', '#8C5AD6', '#F08A2C']} sign="₱40/tali" />
    <MarketStall pos={[3.0, 0, -1.4]} f={f + 60} tarp={['#3E8A3A', '#F2E8C0']} fruit={['#E8463C', '#F2C230', '#3E8A3A']} sign="BAGSAK PRESYO" />
    <MarketStall pos={[-1.2, 0, 3.6]} rotY={Math.PI} f={f + 15} tarp={['#F2C230', '#E8463C']} fruit={['#F08A2C', '#3E8A3A', '#E8463C']} sign="₱25 isa" />
    <Banderitas from={[-5, 3.4, -1.0]} to={[5, 3.4, 2.8]} f={f} />
    <Banderitas from={[-5, 3.6, 2.8]} to={[5, 3.5, -1.0]} f={f + 20} sag={0.6} />
    {[[-4.2, 0.6], [4.4, 1.2], [1.6, 2.8]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <TBox size={[0.6, 0.35, 0.42]} pos={[0, 0.18, 0]} color="#B8905A" round={0.01} />
        <TBox size={[0.6, 0.35, 0.42]} pos={[0.05, 0.53, 0.02]} rot={[0, 0.2, 0]} color="#A88050" round={0.01} />
      </group>
    ))}
    <NeighborHouse pos={[-3.5, 0, -5]} w={4.5} h={4.2} color="#F0D088" roof="#9A4A3A" seed={12} />
    <NeighborHouse pos={[2.5, 0, -5.5]} w={4.2} h={3.8} color="#D8C0E0" roof="#6A4A8A" seed={13} />
    <NeighborHouse pos={[0, 0, 7]} rotY={Math.PI} w={5} h={4} color="#C8E0C8" roof="#4A6A8A" seed={14} />
    <Tree pos={[6.2, 0, -3.5]} f={f} s={1.2} seed={15} />
    <Tree pos={[-6.5, 0, 2.5]} f={f} s={1.0} seed={16} leaf="#5FA846" />
    <PowerPost pos={[5.2, 0, 0.8]} rotY={Math.PI / 2} span={10} />
  </>
);
