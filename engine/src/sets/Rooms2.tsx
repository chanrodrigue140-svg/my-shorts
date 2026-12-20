/**
 * Rooms2 — three new places built to rules/threejs_environment_master.md (closed structure, exterior depth, 15+ props, life):
 *  · Kwarto   — a young creator's bedroom-studio at night: PC with an editing app, desk chair, ring light, purple LED strips,
 *               posters, bookshelf, bed, plant, window onto the night street.  Desk at (-0.9, 0, -1.3); stand around (0, 0, 0.4).
 *  · Hapag    — a family dining room at night: table set with rice, ulam and a pitcher under a hanging lamp, four chairs,
 *               a china cabinet, wainscoting, family photo, clock, calendar, a window onto the street. Table at (0, 0, 0.2).
 *  · Palengke — a sunny market street: three fruit and vegetable stalls with striped tarps, banderitas, crates, houses, trees,
 *               wires, sky. People walk along x at z 0.5..1.5.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Lights, Sign } from '../style/kit';
import { TBox, TCyl, useCanvasTex } from '../style/toon';
import { Surface, PMat, WoodTable, WindowDressing, Baseboard, Edges } from '../style/furniture';
import { FramedArt, WallClock, Calendar, TableLamp, Vase, PottedPlant, Pillow, CeilingFan } from '../style/decor';
import { Monitor, DeskChair, RingLight, LedStrip, Bed, BookShelf, Poster, TableSetting, HangingLamp, WoodChair, MarketStall, Banderitas } from '../style/props2';
import { Neighborhood, SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { DustMotes } from '../style/v2fx';
import { LOOK } from '../style/look';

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

/** a painted border running round the top of a room */
const Border: React.FC<{ w: number; d: number; y: number; c: string }> = ({ w, d, y, c }) => {
  const t = useCanvasTex(256, 128, (g) => {
    g.fillStyle = '#FBF4E2'; g.fillRect(0, 0, 256, 128); g.fillStyle = c; g.fillRect(0, 0, 256, 12); g.fillRect(0, 116, 256, 12);
    for (const x of [64, 192]) { for (let k = 0; k < 6; k++) { g.save(); g.translate(x, 64); g.rotate(k * Math.PI / 3); g.beginPath(); g.ellipse(0, -20, 9, 17, 0, 0, 7); g.fill(); g.restore(); } }
    g.fillStyle = '#E8B23A'; for (const x of [0, 64, 128, 192, 256]) { g.beginPath(); g.arc(x, 64, x % 128 ? 9 : 12, 0, 7); g.fill(); }
  }, [c]);
  const side = useMemo(() => [w, d].map((n) => { const q = t.clone(); q.wrapS = THREE.RepeatWrapping; q.repeat.set(Math.round(n / 0.4), 1); q.needsUpdate = true; return q; }), [t, w, d]);
  return <>{([[0, -d / 2 + 0.01, 0, 0], [-w / 2 + 0.01, 0, Math.PI / 2, 1], [w / 2 - 0.01, 0, -Math.PI / 2, 1]] as const).map(([x, z, r, i]) => <mesh key={r} position={[x, y, z]} rotation={[0, r, 0]} receiveShadow><planeGeometry args={[i ? d : w, 0.2]} /><meshStandardMaterial map={side[i]} roughness={0.85} /></mesh>)}</>;
};

/** small bulbs on a sagging cable */
const Bulbs: React.FC<{ from: V3; to: V3; n: number; sag: number; f: number; r?: number }> = ({ from, to, n, sag, f, r = 0.022 }) => {
  const c = useMemo(() => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), m = a.clone().lerp(b, 0.5); m.y -= sag * 2; return new THREE.QuadraticBezierCurve3(a, m, b); }, [from.join(), to.join(), sag]);
  const tube = useMemo(() => new THREE.TubeGeometry(c, 30, 0.005, 5), [c]);
  return <><mesh geometry={tube}><meshStandardMaterial color="#22201E" /></mesh>{Array.from({ length: n }, (_, i) => { const p = c.getPoint((i + 0.5) / n); return <mesh key={i} position={[p.x, p.y - r * 1.4, p.z]}><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color="#FFE9B8" emissive="#FFC060" emissiveIntensity={1.7 + Math.sin(f / 9 + i * 2) * 0.25} /></mesh>; })}</>;
};

/** monitorClip: frame images (engine/public) for the big monitor's preview; seat: the desk chair's seat height (fit it to who sits) */
export const Kwarto: React.FC<{ f: number; monitorClip?: string[]; seat?: number }> = ({ f, monitorClip, seat = 0.48 }) => (
  <>
    <fog attach="fog" args={['#141432', 10, 40]} />
    <Lights keyColor="#8C9CFF" keyPos={[2.5, 4, -3]} keyI={1.3} fill="#4A3A8A" fillI={0.9} amb={0.22} shadowBox={5} target={[0, 1, 0]} />
    <pointLight position={[-0.9, 2.2, -0.4]} color="#FFC890" intensity={3.5} distance={4} />
    <Shell w={4.4} d={5.2} h={2.9} wall={LOOK.night} floor="wood" floorBase="#8A5A3C" win={[0.4, 1.6, 1.1, 2.2]} ceil="#2A2E58" />
    <Neighborhood origin={[1.0, 0, -3.2]} f={f} time="night" />
    <WindowDressing pos={[1.0, 1.65, -2.58]} size={[1.2, 1.1]} curtain={LOOK.blanket} f={f} frame="#E8E2F0" />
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
    <Bed pos={[1.45, 0, 0.75]} rotY={-Math.PI / 2} blanket={LOOK.blanket} />
    <Pillow pos={[1.55, 0.62, -0.05]} rot={[0.3, -1.2, 0]} color="#FFC21A" accent="#B8862A" pattern="dots" />
    <PottedPlant pos={[1.85, 0, -2.25]} s={1.1} f={f} />
    {[1.1, 0.94, 0.78, 0.6, 0.42, 0.22].map((r, i) => <mesh key={r} position={[0, 0.006 + i * 0.002, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[r, 48]} /><PMat kind="fabric" base={i % 2 ? '#E6DCC8' : LOOK.blanket} repeat={[2, 2]} seed={i + 1} /></mesh>)}
    {/* lived in: bulbs along the right wall with photos clipped on, a switch, books and a mug on the floor, shoes by the rug, papers on the desk */}
    <Bulbs from={[2.17, 2.45, -2.0]} to={[2.17, 2.45, 1.9]} n={14} sag={0.16} f={f} />
    <pointLight position={[1.5, 2.1, 0.7]} color="#FFC078" intensity={7} distance={4.5} />
    {[0.5, 0.85, 1.2, 1.55].map((z, i) => <FramedArt key={z} pos={[2.18, 1.98 - (i % 2) * 0.05, z]} size={[0.2, 0.24]} art={(['beach', 'family', 'landscape', 'graduate'] as const)[i]} seed={20 + i} rotY={-Math.PI / 2} frame="#F4F0E6" />)}
    <TBox size={[0.015, 0.13, 0.09]} pos={[2.185, 1.2, -1.6]} color="#F4F0E4" round={0.005} />
    <group position={[-1.75, 0, -0.35]}>
      {['#A8322C', '#2F5F8F', '#E0B040', '#3F7248'].map((c, i) => <TBox key={c} size={[0.3, 0.045, 0.22]} pos={[(i % 2) * 0.02, 0.025 + i * 0.047, 0]} rot={[0, (i - 1.5) * 0.17, 0]} color={c} round={0.006} />)}
      <TCyl r={0.04} r2={0.034} h={0.09} pos={[0, 0.235, 0]} color="#F2EEE2" />
    </group>
    {[[0, 0.2], [0.13, -0.15]].map(([x, r], i) => <group key={i} position={[-1.3 + x, 0, 0.75]} rotation={[0, r, 0]}><TBox size={[0.1, 0.03, 0.26]} pos={[0, 0.015, 0]} color="#F2EEE6" round={0.01} /><TBox size={[0.095, 0.07, 0.15]} pos={[0, 0.06, -0.05]} color={LOOK.sofa} round={0.025} /><TBox size={[0.09, 0.045, 0.1]} pos={[0, 0.05, 0.07]} color={LOOK.sofa} round={0.02} /></group>)}
    {[0, 1, 2].map((i) => <TBox key={i} size={[0.15, 0.004, 0.2]} pos={[-1.35 + i * 0.03, 0.768 + i * 0.004, -1.98]} rot={[0, 0.3 - i * 0.25, 0]} color={['#FFFDF4', '#FFF1A8', '#DDE8F4'][i]} outline={0} />)}
    <CeilingFan pos={[0, 2.9, 0.4]} f={f} light={false} />
    <DustMotes f={f} box={[[0.4, 0.8, -2.4], [1.6, 2.2, -0.6]]} count={200} color="#C8C8FF" />
  </>
);

export const Hapag: React.FC<{ f: number }> = ({ f }) => (
  <>
    <fog attach="fog" args={['#2A1E1A', 10, 40]} />
    <Lights keyColor="#FFD2A0" keyPos={[1.5, 4, 2]} keyI={1.6} fill="#5A6AA8" fillI={0.7} amb={0.25} shadowBox={5} target={[0, 0.8, 0]} />
    <Shell w={4.8} d={5.4} h={3.0} wall={LOOK.dining} floor="tile" floorBase="#D8CDB4" win={[-1.9, -0.7, 1.05, 2.15]} />
    {/* wainscoting: wood panels on the lower walls */}
    <mesh position={[0, 0.5, -2.69]} receiveShadow><planeGeometry args={[4.8, 1.0]} /><PMat kind="wood" base="#7A4E32" repeat={[3.6, 1]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 2.39, 0.5, 0]} rotation={[0, -k * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[5.4, 1.0]} /><PMat kind="wood" base="#7A4E32" repeat={[4, 1]} seed={k + 3} /></mesh>)}
    <TBox size={[4.8, 0.05, 0.05]} pos={[0, 1.02, -2.67]} color="#5C3A25" />
    {[-1, 1].map((k) => <TBox key={k} size={[0.05, 0.05, 5.4]} pos={[k * 2.37, 1.02, 0]} color="#5C3A25" />)}
    <Border w={4.8} d={5.4} y={2.66} c={LOOK.sofa} />
    <Neighborhood origin={[-1.3, 0, -3.4]} f={f} time="night" />
    <WindowDressing pos={[-1.3, 1.6, -2.68]} size={[1.2, 1.1]} curtain={LOOK.sofa} f={f} />
    {/* the table, set for dinner, four chairs, the hanging lamp */}
    <WoodTable pos={[0, 0, 0.2]} size={[1.6, 0.9]} h={0.76} wood="#6A4028" />
    <mesh position={[0, 0.775, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.5]} /><PMat kind="fabric" base={LOOK.sofa} /></mesh>
    {[-0.28, 0.28].flatMap((x) => [-0.25, 0.25].map((z) => <mesh key={`${x}${z}`} position={[x, 0.778, 0.2 + z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.175, 28]} /><PMat kind="fabric" base="#D8B878" seed={9} /></mesh>))}
    {/* a platter of fried fish and a bowl of bananas beside the pot */}
    <group position={[-0.62, 0.78, 0.2]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.01, 0]} scale={[1.5, 1, 1]}><cylinderGeometry args={[0.12, 0.09, 0.02, 28]} /><meshPhysicalMaterial color="#F2F4F6" roughness={0.2} clearcoat={1} /></mesh>
      {[-0.04, 0.045].map((z, i) => <group key={i} position={[i * 0.02, 0.035, z]} rotation={[0, i * 0.15, 0]}><mesh scale={[0.12, 0.018, 0.034]} castShadow><sphereGeometry args={[1, 18, 10]} /><meshStandardMaterial color="#B8702C" roughness={0.45} /></mesh><mesh position={[0.135, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.4, 1, 1.1]}><coneGeometry args={[0.032, 0.05, 4]} /><meshStandardMaterial color="#8A4A1C" roughness={0.5} /></mesh><mesh position={[-0.085, 0.014, 0.012]}><sphereGeometry args={[0.006, 8, 6]} /><meshStandardMaterial color="#F6F0DC" /></mesh></group>)}
    </group>
    <TableSetting pos={[0, 0.775, 0.2]} f={f} seats={4} span={0.9} />
    {[[-0.45, 0.75, Math.PI], [0.45, 0.75, Math.PI], [-0.45, -0.35, 0], [0.45, -0.35, 0]].map(([x, z, r], i) => <WoodChair key={i} pos={[x, 0, z]} rotY={r} />)}
    <HangingLamp pos={[0, 3.0, 0.2]} drop={1.25} f={f} />
    {/* china cabinet with plates, a side table with a radio, wall photo, clock, calendar */}
    <group position={[1.5, 0, -2.4]}>
      {/* a real cabinet: closed drawers below, open shelves with the good plates, cups and a bulb behind glass */}
      <TBox size={[1.1, 0.68, 0.45]} pos={[0, 0.34, 0]} color="#5C3A25" round={0.015} />
      {[-0.27, 0.27].map((x) => <group key={x} position={[x, 0.36, 0.232]}><TBox size={[0.47, 0.5, 0.02]} color="#7A4E32" round={0.008} /><mesh position={[x > 0 ? -0.18 : 0.18, 0.05, 0.025]}><sphereGeometry args={[0.017, 12, 10]} /><meshStandardMaterial color="#D8B45A" metalness={0.8} roughness={0.25} /></mesh></group>)}
      <TBox size={[1.1, 1.2, 0.03]} pos={[0, 1.28, -0.21]} color="#8A6040" outline={0} />
      {[-0.53, 0.53].map((x) => <TBox key={x} size={[0.04, 1.2, 0.45]} pos={[x, 1.28, 0]} color="#5C3A25" />)}
      <TBox size={[1.2, 0.07, 0.52]} pos={[0, 1.9, 0]} color="#4A2E1C" round={0.015} />
      {[0.74, 1.25].map((y) => <TBox key={y} size={[1.03, 0.03, 0.4]} pos={[0, y, 0]} color="#7A4E32" />)}
      {[-0.36, -0.2, 0.02, 0.2, 0.36].flatMap((x, i) => [0.755, 1.265].map((y) => <TCyl key={`c${x}${y}`} r={0.04} r2={0.032} h={0.07} pos={[x, y + 0.037, 0.14]} color={i % 2 ? LOOK.sofa : '#F2EEE6'} />))}
      <pointLight position={[0, 1.75, 0.1]} color="#FFD8A0" intensity={1.2} distance={1.4} />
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

/** leaves and peelings on the market floor (InstancedMesh) */
const Leaves: React.FC = () => {
  const im = useMemo(() => {
    const g = new THREE.CircleGeometry(0.05, 7).scale(1, 0.45, 1).rotateX(-Math.PI / 2), n = 150, m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), n);
    let s = 11; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280), o = new THREE.Object3D(), c = new THREE.Color(), cols = ['#5C9A3E', '#7FB04A', '#C8B04A', '#8A6A3A', '#D8CFA8'];
    for (let i = 0; i < n; i++) { const near = r() < 0.6; o.position.set(-5 + r() * 10, 0.012 + r() * 0.008, near ? -0.9 + r() * 0.7 : -0.3 + r() * 4); o.rotation.set((r() - 0.5) * 0.4, r() * 6.3, (r() - 0.5) * 0.4); o.scale.setScalar(0.5 + r()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(cols[Math.floor(r() * 5)])); }
    m.receiveShadow = true; m.frustumCulled = false; return m;
  }, []);
  return <primitive object={im} />;
};

/** an open sack with its top rolled down, full to the brim, the name printed on the cloth */
const Sack: React.FC<{ pos: V3; fill: string; name: string; s?: number }> = ({ pos, fill, name, s = 1 }) => {
  const g = useMemo(() => { const q = new THREE.LatheGeometry(([[0.001, 0], [0.2, 0], [0.25, 0.1], [0.255, 0.3], [0.215, 0.47], [0.235, 0.5], [0.24, 0.54], [0.21, 0.56], [0.19, 0.52]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)), 28), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 5) * 0.025 + Math.sin(a * 11) * 0.012; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); return q; }, []);
  const t = useCanvasTex(1024, 512, (c) => { c.fillStyle = '#D6BE8E'; c.fillRect(0, 0, 1024, 512); for (let y = 0; y < 512; y += 5) { c.fillStyle = y % 2 ? 'rgba(90,60,20,0.16)' : 'rgba(255,245,215,0.2)'; c.fillRect(0, y, 1024, 2); } for (let x = 0; x < 1024; x += 5) { c.fillStyle = 'rgba(90,60,20,0.1)'; c.fillRect(x, 0, 2, 512); } c.fillStyle = '#8A2E22'; c.textAlign = 'center'; c.font = '900 92px Nunito, sans-serif'; for (const x of [0, 256, 512, 768, 1024]) c.fillText(name, x, 330, 210); }, [name]);
  return <group position={pos} scale={s}>
    <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial map={t} roughness={0.95} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.5, 0]} scale={[1, 0.38, 1]} castShadow><sphereGeometry args={[0.195, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><PMat kind="concrete" base={fill} /></mesh>
  </group>;
};

export const Palengke: React.FC<{ f: number }> = ({ f }) => (
  <>
    <SkyDome time="day" f={f} />
    <fog attach="fog" args={['#CFE6F4', 18, 60]} />
    <Lights keyColor="#FFF1D6" keyPos={[3, 7, 4]} keyI={2.3} fill="#8FB8F0" fillI={0.9} amb={0.25} shadowBox={8} target={[0, 0.8, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><PMat kind="concrete" base="#8C877E" repeat={[10, 10]} /></mesh>
    {/* the ground of a working market: paving joints, wet patches that mirror the sky, a drain, fallen leaves */}
    {Array.from({ length: 13 }, (_, i) => <mesh key={`v${i}`} position={[-7.2 + i * 1.2, 0.004, 1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.022, 12]} /><meshStandardMaterial color="#57534C" roughness={1} /></mesh>)}
    {Array.from({ length: 10 }, (_, i) => <mesh key={`h${i}`} position={[0, 0.004, -4.4 + i * 1.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[15, 0.022]} /><meshStandardMaterial color="#57534C" roughness={1} /></mesh>)}
    {([[-0.9, 0.9, 0.55, 0.26], [1.7, 1.5, 0.75, 0.3], [0.5, 2.3, 0.4, 0.2], [-3.1, 1.6, 0.6, 0.28]] as const).map(([x, z, a, b], i) => <group key={i} position={[x, 0.007, z]} rotation={[-Math.PI / 2, 0, i]}>{[[0, 0, 1], [0.6, 0.35, 0.55], [-0.65, -0.2, 0.5]].map(([p, q, s], k) => <mesh key={k} position={[p * a, q * b, k * 0.0006]} scale={[a * s, b * s, 1]}><circleGeometry args={[1, 32]} /><meshPhysicalMaterial color="#A9C4D8" transparent opacity={0.4} roughness={0.03} clearcoat={1} depthWrite={false} /></mesh>)}</group>)}
    <TBox size={[14, 0.012, 0.2]} pos={[0, 0.006, -0.62]} color="#4A4A4E" outline={0} />
    {Array.from({ length: 46 }, (_, i) => <TBox key={`d${i}`} size={[0.16, 0.014, 0.17]} pos={[-6.9 + i * 0.3, 0.01, -0.62]} color="#8E9094" outline={0} />)}
    <Leaves />
    {/* big hand-painted boards over the stalls, bulbs on a cable, full sacks between them */}
    <Sign text="GULAY" pos={[-2.6, 2.75, -1.0]} w={1.3} h={0.42} bg={LOOK.storeTrim} fg="#FFF6DC" border="#FFF3D6" size={0.6} />
    <Sign text="PRUTAS" pos={[0.2, 2.75, -1.2]} w={1.3} h={0.42} bg={LOOK.sign} fg="#FFF6DC" border="#FFF3D6" size={0.6} />
    <Sign text="SARIWA" pos={[3.0, 2.75, -1.0]} w={1.3} h={0.42} bg="#FFE27A" fg="#7A1E16" border="#7A1E16" size={0.6} />
    {[[-2.6, -1.04], [0.2, -1.24], [3.0, -1.04]].flatMap(([x, z]) => [-0.55, 0.55].map((k) => <TBox key={`${x}${k}`} size={[0.04, 0.75, 0.04]} pos={[x + k, 2.6, z]} color="#7A5A3C" />))}
    <Bulbs from={[-4.6, 2.5, -0.5]} to={[4.8, 2.5, -0.5]} n={15} sag={0.14} f={f} r={0.045} />
    <Sack pos={[-1.2, 0, -1.15]} fill="#F4EFE0" name="BIGAS" /><Sack pos={[1.6, 0, -1.25]} fill="#C8863A" name="MAIS" /><Sack pos={[1.62, 0, -0.85]} s={0.8} fill="#A8562E" name="MANI" /><Sack pos={[-4.1, 0, -0.95]} fill="#D8B060" name="MUNGGO" />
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
    <NeighborHouse pos={[-3.5, 0, -5]} w={4.5} h={4.2} color={LOOK.houses[0]} roof={LOOK.roof} seed={12} />
    <NeighborHouse pos={[2.5, 0, -5.5]} w={4.2} h={3.8} color={LOOK.houses[1]} roof="#6A4A8A" seed={13} />
    <NeighborHouse pos={[0, 0, 7]} rotY={Math.PI} w={5} h={4} color={LOOK.houses[2]} roof={LOOK.roof} seed={14} />
    <Tree pos={[6.2, 0, -3.5]} f={f} s={1.2} seed={15} />
    <Tree pos={[-6.5, 0, 2.5]} f={f} s={1.0} seed={16} leaf="#5FA846" />
    <PowerPost pos={[5.2, 0, 0.8]} rotY={Math.PI / 2} span={10} />
  </>
);
