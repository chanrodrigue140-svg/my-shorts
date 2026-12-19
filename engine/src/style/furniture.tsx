/**
 * furniture.tsx — detailed, semi-realistic home pieces (anime-background look) built from real parts:
 * RoundedBox cushions with TubeGeometry piping, Lathe-turned legs, Extrude table tops with bevels, a moulded window with
 * a sill, a curtain rod and folded fabric curtains, baseboards; every surface a painted PBR texture (textures.ts).
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { roundedBox } from './roundedBox';
import { pbr, Surf } from './textures';
import { PC } from '../film/quality';

type V3 = [number, number, number];

/** PBR material from a painted texture; the bump map only on v2 (software GL turns bump into white streaks, rules/threejs_capabilities.md) */
export const PMat: React.FC<{ kind: Surf; base?: string; repeat?: [number, number]; seed?: number; sheen?: string; side?: THREE.Side; metal?: number }> = ({ kind, base, repeat, seed, sheen, side, metal = 0 }) => {
  const t = pbr(kind, { base, repeat, seed });
  const common = { map: t.map, roughnessMap: t.roughnessMap, roughness: Math.min(1, t.roughness * 1.9), metalness: metal, side, ...(PC ? { bumpMap: t.bumpMap, bumpScale: t.bumpScale } : {}) };
  return sheen ? <meshPhysicalMaterial {...common} sheen={1} sheenColor={sheen} sheenRoughness={0.6} /> : <meshStandardMaterial {...common} />;
};

const rb = (w: number, h: number, d: number, r: number) => roundedBox(w, h, d, 4, Math.min(r, Math.min(w, h, d) * 0.49));
const lathe = (pts: [number, number][], seg = 20) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const legGeo = (h: number) => lathe([[0.001, 0], [0.018, 0], [0.024, h * 0.25], [0.03, h * 0.8], [0.034, h], [0.001, h]]);

/** crisp structural lines (rules/threejs_environment_master.md §2): EdgesGeometry on every prop part, thin and dark */
const EDGE_MAT = new THREE.LineBasicMaterial({ color: '#2A1A14', transparent: true, opacity: 0.55 });
const edgeCache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
export const Edges: React.FC<{ geo: THREE.BufferGeometry; angle?: number }> = ({ geo, angle = 30 }) => {
  let e = edgeCache.get(geo); if (!e) { e = (geo.userData.edges as THREE.BufferGeometry | undefined) ?? new THREE.EdgesGeometry(geo, angle); edgeCache.set(geo, e); }
  return <lineSegments geometry={e} material={EDGE_MAT} />;
};
const Mesh: React.FC<{ geo: THREE.BufferGeometry; pos?: V3; rot?: V3; children: React.ReactNode; edges?: boolean }> = ({ geo, pos, rot, children, edges = true }) => (
  <group position={pos} rotation={rot}>
    <mesh geometry={geo} castShadow receiveShadow>{children}</mesh>
    {edges && <Edges geo={geo} />}
  </group>
);

/** A three-seat sofa: frame, rolled arms, two seat cushions with piping, three tilted back cushions, turned wooden legs. Faces +z. */
export const Sofa: React.FC<{ pos: V3; rotY?: number; color?: string; cushion?: string; w?: number }> = ({ pos, rotY = 0, color = '#B5543C', cushion, w = 1.9 }) => {
  const c2 = cushion ?? color;
  const g = useMemo(() => ({
    base: rb(w, 0.28, 0.82, 0.05), back: rb(w, 0.5, 0.18, 0.07), arm: rb(0.2, 0.36, 0.82, 0.09),
    seat: rb((w - 0.44) / 2 - 0.01, 0.16, 0.66, 0.07), bc: rb((w - 0.44) / 3 - 0.02, 0.42, 0.16, 0.08), leg: legGeo(0.12),
    pipe: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-(w - 0.44) / 4 + 0.04, 0, 0), new THREE.Vector3((w - 0.44) / 4 - 0.04, 0, 0)]), 8, 0.012, 6),
  }), [w]);
  const sw = (w - 0.44) / 2;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Mesh geo={g.base} pos={[0, 0.26, 0]}><PMat kind="fabric" base={color} repeat={[2, 1]} sheen={color} /></Mesh>
      <Mesh geo={g.back} pos={[0, 0.6, -0.33]}><PMat kind="fabric" base={color} repeat={[2, 1]} sheen={color} /></Mesh>
      {[-1, 1].map((k) => <Mesh key={k} geo={g.arm} pos={[k * (w / 2 - 0.1), 0.5, 0]}><PMat kind="fabric" base={color} sheen={color} /></Mesh>)}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * (sw / 2 + 0.005), 0.48, 0.05]}>
          <Mesh geo={g.seat}><PMat kind="fabric" base={c2} seed={3 + k} sheen={c2} /></Mesh>
          <mesh geometry={g.pipe} position={[0, 0.06, 0.31]}><meshStandardMaterial color={new THREE.Color(c2).offsetHSL(0, 0, -0.12)} roughness={0.8} /></mesh>
        </group>
      ))}
      {[-1, 0, 1].map((k) => <Mesh key={k} geo={g.bc} pos={[k * ((w - 0.44) / 3), 0.75, -0.2]} rot={[-0.18, 0, 0]}><PMat kind="fabric" base={c2} seed={7 + k} sheen={c2} /></Mesh>)}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Mesh key={`${x}${z}`} geo={g.leg} pos={[x * (w / 2 - 0.08), 0, z * 0.33]}><PMat kind="wood" base="#4A2E1C" /></Mesh>))}
    </group>
  );
};

/** A wooden table with a bevelled, rounded-corner top (ExtrudeGeometry), an apron and turned legs. */
export const WoodTable: React.FC<{ pos: V3; size?: [number, number]; h?: number; rotY?: number; wood?: string; shelf?: boolean }> = ({ pos, size = [0.9, 0.55], h = 0.45, rotY = 0, wood = '#7A4E32', shelf }) => {
  const [w, d] = size;
  const g = useMemo(() => {
    const r = 0.05, s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); s.lineTo(w / 2, d / 2 - r);
    s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); s.lineTo(-w / 2 + r, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); s.lineTo(-w / 2, -d / 2 + r); s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
    const top = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 3, curveSegments: 6 });
    top.rotateX(-Math.PI / 2);
    const uv = top.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + w / 2, uv.getY(i) + d / 2);   // the wood picture starts at the corner: no seam across the middle
    return { top, leg: legGeo(h - 0.04), apron: rb(w - 0.1, 0.07, d - 0.1, 0.01), shelf: rb(w - 0.12, 0.025, d - 0.12, 0.008) };
  }, [w, d, h]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Mesh geo={g.top} pos={[0, h - 0.03, 0]}><PMat kind="wood" base={wood} repeat={[1, 1]} /></Mesh>
      <Mesh geo={g.apron} pos={[0, h - 0.08, 0]}><PMat kind="wood" base={new THREE.Color(wood).offsetHSL(0, 0, -0.06).getStyle()} /></Mesh>
      {shelf && <Mesh geo={g.shelf} pos={[0, 0.14, 0]}><PMat kind="wood" base={wood} seed={4} /></Mesh>}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Mesh key={`${x}${z}`} geo={g.leg} pos={[x * (w / 2 - 0.06), 0, z * (d / 2 - 0.06)]}><PMat kind="wood" base={wood} seed={9} /></Mesh>))}
    </group>
  );
};

/** A window in a wall (faces +z): moulded frame (ExtrudeGeometry), a deep sill, a metal rod with finials and two folded curtains. */
export const WindowDressing: React.FC<{ pos: V3; size: [number, number]; frame?: string; curtain?: string; open?: number; f?: number }> = ({ pos, size, frame = '#F2EBDD', curtain = '#E8C890', open = 0.55, f = 0 }) => {
  const [w, h] = size, b = 0.08;
  const g = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-w / 2 - b, -h / 2 - b); s.lineTo(w / 2 + b, -h / 2 - b); s.lineTo(w / 2 + b, h / 2 + b); s.lineTo(-w / 2 - b, h / 2 + b); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(-w / 2, -h / 2); hole.lineTo(-w / 2, h / 2); hole.lineTo(w / 2, h / 2); hole.lineTo(w / 2, -h / 2); hole.closePath(); s.holes.push(hole);
    const frameGeo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3 });
    const cw = (w / 2 + 0.2) * (1 - open * 0.55), ch = h + 0.26, pg = new THREE.PlaneGeometry(cw, ch, 48, 8), p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), fold = Math.sin((x / cw) * Math.PI * 9) * 0.035 * (1 + (ch / 2 - y) * 0.25); p.setZ(i, fold); }
    pg.computeVertexNormals();
    return { frameGeo, sill: rb(w + 0.3, 0.05, 0.2, 0.015), rod: new THREE.CylinderGeometry(0.014, 0.014, w + 0.7, 12), fin: new THREE.SphereGeometry(0.03, 12, 8), bracket: new THREE.CylinderGeometry(0.009, 0.009, 0.18, 10), curtain: pg, cw, ch };
  }, [w, h, open]);
  return (
    <group position={pos}>
      <Mesh geo={g.frameGeo}><meshStandardMaterial color={frame} roughness={0.45} /></Mesh>
      <Mesh geo={g.sill} pos={[0, -h / 2 - b - 0.02, 0.06]}><meshStandardMaterial color={frame} roughness={0.4} /></Mesh>
      <Mesh geo={g.rod} pos={[0, h / 2 + 0.2, 0.15]} rot={[0, 0, Math.PI / 2]}><meshStandardMaterial color="#B08A3A" roughness={0.25} metalness={0.8} /></Mesh>
      {[-1, 1].map((k) => <Mesh key={`b${k}`} geo={g.bracket} pos={[k * (w / 2 + 0.3), h / 2 + 0.2, 0.06]} rot={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#B08A3A" roughness={0.25} metalness={0.8} /></Mesh>)}
      {[-1, 1].map((k) => <Mesh key={k} geo={g.fin} pos={[k * (w / 2 + 0.35), h / 2 + 0.2, 0.15]}><meshStandardMaterial color="#B08A3A" roughness={0.25} metalness={0.8} /></Mesh>)}
      {[-1, 1].map((k) => <group key={`c${k}`} position={[0, h / 2 + 0.2, 0.145]} rotation={[0.035 * Math.sin(f / 38 + k), 0, 0.012 * Math.sin(f / 51 + k * 2)]}>   {/* a breeze through the window */}
        <Mesh geo={g.curtain} pos={[k * (w / 2 + 0.2 - g.cw / 2), -g.ch / 2, 0]} edges={false}><PMat kind="fabric" base={curtain} sheen={curtain} side={THREE.DoubleSide} /></Mesh></group>)}
    </group>
  );
};

/** A painted baseboard along a wall (x from x0 to x1 at depth z, faces +z by default). */
export const Baseboard: React.FC<{ from: V3; length: number; rotY?: number; color?: string }> = ({ from, length, rotY = 0, color = '#F2EBDD' }) => {
  const g = useMemo(() => rb(length, 0.12, 0.025, 0.006), [length]);
  return <Mesh geo={g} pos={from} rot={[0, rotY, 0]}><meshStandardMaterial color={color} roughness={0.4} /></Mesh>;
};

/** A floor or wall plane with a painted PBR surface. */
export const Surface: React.FC<{ kind: Surf; base?: string; size: [number, number]; pos: V3; rot?: V3; repeat?: [number, number]; seed?: number }> = ({ kind, base, size, pos, rot, repeat, seed }) => (
  <mesh position={pos} rotation={rot} receiveShadow>
    <planeGeometry args={size} />
    <PMat kind={kind} base={base} repeat={repeat} seed={seed} side={THREE.DoubleSide} />
  </mesh>
);
