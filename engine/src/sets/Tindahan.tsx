/** Tindahan — a Filipino sari-sari store on a sunny street at noon (phone kit). Colours, lower wall and awning come from the channel's look (style/look.ts).
 *  Store front at z -1.5 facing +z: a window with a painted grille (x -0.9..0.9, y 0.86..2.15), shelves of labelled goods inside, sachet strips, jars,
 *  an awning, a hand-painted sign. The counter top is at y 0.91 (a kid can reach it). The store keeper stands inside around (0, 0, -2.1); buyers stand at the
 *  counter around z -0.9 or on the sidewalk (y 0.12). Street to +z, neighbour houses left and right, electric post + wires, plants, hard noon sun. */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Lights, Glow, Sign } from '../style/kit';
import { useCanvasTex } from '../style/toon';
import { PMat, Edges } from '../style/furniture';
import { PottedPlant, WallClock } from '../style/decor';
import { SkyDome, NeighborHouse, Tree, PowerPost } from '../style/exterior';
import { LOOK } from '../style/look';
import type { Surf } from '../style/textures';

type V3 = [number, number, number];
const CREAM = '#FFF3D6', WOOD = '#8A5A3C';
const geos = new Map<string, THREE.BoxGeometry>();
const boxGeo = (s: V3) => { const k = s.join(); let g = geos.get(k); if (!g) { g = new THREE.BoxGeometry(...s); geos.set(k, g); } return g; };
/** a box with a real surface (`kind`) or a plain colour, and thin ink edges */
const Bx: React.FC<{ s: V3; pos: V3; rot?: V3; kind?: Surf; c: string; rep?: [number, number]; seed?: number; metal?: number }> = ({ s, pos, rot, kind, c, rep, seed, metal = 0 }) => (
  <group position={pos} rotation={rot}>
    <mesh geometry={boxGeo(s)} castShadow receiveShadow>{kind ? <PMat kind={kind} base={c} repeat={rep} seed={seed} metal={metal} /> : <meshStandardMaterial color={c} roughness={0.55} metalness={metal} />}</mesh>
    <Edges geo={boxGeo(s)} />
  </group>
);
const lathe = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 18);

// ── goods: one InstancedMesh per product, each with its own printed label (made-up, no real brands) ──
type Shape = 'can' | 'bottle' | 'box' | 'pouch';
const GOODS: [string, Shape, string, string][] = [
  ['SARDINAS', 'can', '#D8402F', '#FFE27A'], ['TOYO', 'bottle', '#3A2318', '#F6C544'], ['SABON', 'box', '#2E7FD0', '#FFFFFF'], ['KAPE', 'pouch', '#7A3B1E', '#FFD98A'], ['GATAS', 'can', '#F4F1E6', '#2A62B0'],
  ['SUKA', 'bottle', '#E9E2C4', '#B5302A'], ['BISKWIT', 'box', '#F2A52C', '#7A1E16'], ['ASIN', 'pouch', '#4AA3C8', '#FFFFFF'], ['NOODLES', 'pouch', '#E8632C', '#FFF3D6'], ['POSPORO', 'box', '#C92F4A', '#FFE9B0'], ['MANTIKA', 'bottle', '#E8B530', '#2F7A3C'], ['TSAA', 'box', '#3E9A58', '#FFF6DC'],
];
const SIZE: Record<Shape, [number, number]> = { can: [0.125, 0.15], bottle: [0.1, 0.29], box: [0.15, 0.21], pouch: [0.16, 0.2] };
const label = (name: string, bg: string, fg: string) => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = fg; g.fillRect(0, 30, 256, 8); g.fillRect(0, 218, 256, 8);
  g.textAlign = 'center'; let p = 70; do g.font = `900 ${p--}px Nunito, sans-serif`; while (g.measureText(name).width > 220);
  g.fillText(name, 128, 104); g.beginPath(); g.ellipse(128, 164, 46, 38, 0, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.ellipse(128, 164, 30, 14, 0.6, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; return t;
};
const shapeGeo = (s: Shape) => {
  const [w, h] = SIZE[s], r = w / 2;
  const g = s === 'box' ? new THREE.BoxGeometry(w, h, 0.07) : s === 'can' ? new THREE.CylinderGeometry(r, r, h, 18) : s === 'bottle' ? lathe([[0.001, 0], [r, 0.005], [r, h * 0.6], [r * 0.45, h * 0.78], [r * 0.4, h * 0.95], [r * 0.5, h * 0.96], [r * 0.5, h], [0.001, h]]).translate(0, -h / 2, 0) : new THREE.PlaneGeometry(w, h, 6, 6);
  if (s === 'can' || s === 'bottle') { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2 + 0.5); }   // twice around, the name faces the street
  if (s === 'pouch') { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * (1 - (2 * p.getX(i) / w) ** 2) * (1 - (2 * p.getY(i) / h) ** 2)); g.computeVertexNormals(); }
  return g;
};
const Goods: React.FC = () => {
  const items = useMemo(() => {
    const at = GOODS.map(() => [] as THREE.Matrix4[]), m = (x: number, y: number, z: number, r: number) => new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z);
    [1.27, 1.72, 2.17].forEach((y, row) => {
      let x = -1.42, n = row * 4;
      while (x < 1.3) {
        const k = n++ % GOODS.length, [w, h] = SIZE[GOODS[k][1]], count = 2 + (n % 2);
        for (let i = 0; i < count && x < 1.3; i++, x += w + 0.012) {
          for (const z of [-2.86, -2.7]) at[k].push(m(x + w / 2, y + h / 2, z, Math.sin(x * 31 + row) * 0.1));
          if (GOODS[k][1] === 'can') at[k].push(m(x + w / 2, y + h * 1.5, -2.72, Math.sin(x * 17) * 0.25));   // a second layer of cans
        }
        x += 0.03;
      }
    });
    return GOODS.map(([name, shape, bg, fg], k) => {
      const im = new THREE.InstancedMesh(shapeGeo(shape), new THREE.MeshStandardMaterial({ map: label(name, bg, fg), roughness: shape === 'box' ? 0.6 : 0.3, metalness: shape === 'can' ? 0.25 : 0, side: THREE.DoubleSide }), at[k].length);
      at[k].forEach((q, i) => im.setMatrixAt(i, q)); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im;
    });
  }, []);
  return <>{items.map((im, i) => <primitive key={i} object={im} />)}</>;
};

/** strips of sachets hanging in the window, swaying */
const Sachets: React.FC<{ x: number; k: number; n: number; f: number }> = ({ x, k, n, f }) => {
  const [name, , bg, fg] = GOODS[k], tex = useMemo(() => label(name, bg, fg), [k]);
  return <group position={[x, 2.1, -1.6]} rotation={[Math.sin(f / 34 + k) * 0.03, 0, Math.sin(f / 27 + k * 2) * 0.035]}>
    {Array.from({ length: n }, (_, j) => <mesh key={j} position={[0, -0.07 - j * 0.125, 0]} rotation={[Math.sin(j * 3 + k) * 0.12, Math.sin(j * 2.1 + k) * 0.2, 0]} castShadow><planeGeometry args={[0.13, 0.12]} /><meshStandardMaterial map={tex} roughness={0.25} metalness={0.15} side={THREE.DoubleSide} /></mesh>)}
  </group>;
};

/** a glass jar of sweets with a coloured lid */
const Jar: React.FC<{ pos: V3; c: string; lid: string }> = ({ pos, c, lid }) => {
  const g = useMemo(() => lathe([[0.001, 0], [0.07, 0], [0.078, 0.02], [0.078, 0.15], [0.06, 0.18], [0.06, 0.19]]), []);
  return <group position={pos}>
    {Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.045 * ((i % 3) + 1) / 3, 0.022 + Math.floor(i / 6) * 0.027, Math.sin(i * 2.4) * 0.045 * ((i % 3) + 1) / 3]}><sphereGeometry args={[0.019, 8, 6]} /><meshStandardMaterial color={i % 3 ? c : CREAM} roughness={0.35} /></mesh>)}
    <mesh geometry={g}><meshPhysicalMaterial color="#E6F4F4" transparent opacity={0.28} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.205, 0]} castShadow><cylinderGeometry args={[0.068, 0.068, 0.035, 18]} /><meshStandardMaterial color={lid} roughness={0.35} /></mesh>
  </group>;
};

/** the awning over the window: corrugated tin, or striped cloth with a wavy edge that moves */
const Awning: React.FC<{ f: number }> = ({ f }) => {
  const tex = useCanvasTex(1024, 256, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? CREAM : LOOK.sign; g.fillRect(i * 64, 0, 64, 256); } g.globalAlpha = 0.12; g.fillStyle = '#5A4A30'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse((i * 271) % 1024, (i * 97) % 256, 30 + (i % 5) * 12, 8 + (i % 4) * 5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }, [LOOK.sign]);
  return <group position={[0, 2.46, -1.43]}>
    <group rotation={[0.32, 0, 0]}>
      <mesh position={[0, 0, 0.4]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><planeGeometry args={[3.5, 0.8]} />{LOOK.awning === 'tin' ? <PMat kind="tin" base={LOOK.roof} repeat={[2, 1]} side={THREE.DoubleSide} /> : <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />}</mesh>
      <Bx s={[3.54, 0.04, 0.05]} pos={[0, -0.025, 0.78]} c={WOOD} kind="wood" rep={[3, 0.2]} />
    </group>
    {LOOK.awning === 'cloth' && Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-1.64 + i * 0.219, -0.25, 0.77]} rotation={[Math.sin(f / 19 + i * 0.6) * 0.12, 0, 0]} castShadow><circleGeometry args={[0.109, 14, Math.PI, Math.PI]} /><meshStandardMaterial color={i % 2 ? CREAM : LOOK.sign} roughness={0.9} side={THREE.DoubleSide} /></mesh>)}
    {[-1.62, 1.62].map((x) => <mesh key={x} position={[x, -0.42, 0.37]} rotation={[1.0, 0, 0]} castShadow><cylinderGeometry args={[0.015, 0.015, 0.88, 8]} /><meshStandardMaterial color="#3A3A3E" metalness={0.6} roughness={0.4} /></mesh>)}
  </group>;
};

/** a wooden crate of empty bottles */
const Crate: React.FC<{ pos: V3; rotY?: number; c: string }> = ({ pos, rotY = 0, c }) => {
  const g = useMemo(() => lathe([[0.001, 0], [0.032, 0], [0.034, 0.15], [0.014, 0.22], [0.014, 0.27], [0.018, 0.275]]), []);
  return <group position={pos} rotation={[0, rotY, 0]}>
    {[-1, 1].flatMap((k) => [0.06, 0.18].map((y) => <React.Fragment key={`${k}${y}`}><Bx s={[0.5, 0.09, 0.02]} pos={[0, y, k * 0.16]} kind="wood" c={c} /><Bx s={[0.02, 0.09, 0.32]} pos={[k * 0.25, y, 0]} kind="wood" c={c} /></React.Fragment>))}
    <Bx s={[0.5, 0.02, 0.32]} pos={[0, 0.01, 0]} kind="wood" c={c} />
    {Array.from({ length: 15 }, (_, i) => <mesh key={i} geometry={g} position={[-0.19 + (i % 5) * 0.095, 0.02, -0.1 + Math.floor(i / 5) * 0.1]} castShadow><meshPhysicalMaterial color={i % 4 ? '#3E7A4A' : '#8A5A2A'} roughness={0.12} clearcoat={1} transparent opacity={0.82} /></mesh>)}
  </group>;
};

export const Tindahan: React.FC<{ f: number; owner?: string }> = ({ f, owner = 'Aling Mila' }) => {
  const W = LOOK.store, T = LOOK.storeTrim, F = LOOK.front, fc = { hollowblock: '#9C978C', brick: '#A8563A', wood: T, tile: CREAM }[F];
  return (
  <>
    {/* never a plain sky: clouds, far hills, a second row of houses and trees above the roofline, more wires */}
    <SkyDome time="day" f={f} />
    <mesh position={[-6, 0, -30]}><coneGeometry args={[16, 7, 5]} /><meshStandardMaterial color="#6E86A8" roughness={1} /></mesh>
    <mesh position={[12, 0, -34]}><coneGeometry args={[13, 5, 5]} /><meshStandardMaterial color="#7E94B4" roughness={1} /></mesh>
    <NeighborHouse pos={[-1.5, 0, -8]} w={4.2} h={4.2} color={LOOK.houses[2]} roof="#8A3A30" seed={4} f={f} />
    <NeighborHouse pos={[-4.15, 0, -3.1]} w={3.6} h={3.1} color={LOOK.houses[0]} roof={LOOK.roof} seed={6} f={f} />
    <NeighborHouse pos={[4.15, 0, -3.1]} w={3.6} h={2.8} color={LOOK.houses[1]} roof="#5C6A78" seed={5} f={f} />
    <Tree pos={[1.9, 0, -4.8]} f={f} s={1.15} seed={9} />
    <Tree pos={[-2.2, 0, -4.6]} f={f} s={0.95} seed={11} leaf="#5FA846" />
    <PowerPost pos={[-2.6, 0, -5.4]} span={12} />
    <PowerPost pos={[2.75, 0, 0.85]} span={12} />
    <fog attach="fog" args={['#CFE6F4', 14, 40]} />
    <Lights keyColor="#FFF1D6" keyPos={[2.5, 7, 4]} keyI={3.0} fill="#8FB8F0" fillI={0.9} amb={0.28} shadowBox={7} target={[0, 0.8, -0.5]} />

    {/* worn road with a painted line, a gutter, a paved sidewalk with joints and a chipped curb */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><PMat kind="concrete" base="#77757A" repeat={[9, 9]} /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-8 + i * 2, 0.006, 3.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.1, 0.12]} /><PMat kind="concrete" base="#E6D9A8" seed={2 + (i % 3)} /></mesh>)}
    {Array.from({ length: 10 }, (_, i) => <Bx key={i} s={[1.385, 0.12, 2.5]} pos={[-6.3 + i * 1.4, 0.06, -0.2]} kind="concrete" c={['#A39B8C', '#AEA696', '#999284'][i % 3]} rep={[0.7, 1.2]} seed={1 + (i % 2)} />)}
    {Array.from({ length: 14 }, (_, i) => <Bx key={i} s={[0.985, 0.15, 0.16]} pos={[-6.5 + i, 0.075, 1.14]} kind="concrete" c={i % 2 ? '#E8DFC6' : T} rep={[0.6, 0.15]} seed={5} />)}
    <mesh position={[0, 0.007, 1.33]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 0.2]} /><meshPhysicalMaterial color="#4A4E54" roughness={0.12} clearcoat={1} /></mesh>

    {/* the store front, built AROUND the window: a block / brick / board / tiled lower wall, painted plaster above, corner posts, a parapet */}
    <Bx s={[3.4, 0.84, 0.14]} pos={[0, 0.42, -1.5]} kind={F} c={fc} rep={F === 'hollowblock' ? [1.7, 0.42] : F === 'wood' ? [2.4, 0.6] : F === 'tile' ? [2.6, 0.64] : [1.5, 0.37]} />
    {[-1, 1].map((k) => <Bx key={k} s={[0.8, 1.36, 0.12]} pos={[k * 1.3, 1.52, -1.5]} kind="plaster" c={W} rep={[0.4, 0.7]} seed={k + 3} />)}
    <Bx s={[3.4, 1.1, 0.12]} pos={[0, 2.75, -1.5]} kind="plaster" c={W} rep={[1.6, 0.5]} seed={8} />
    <Bx s={[3.46, 0.05, 0.18]} pos={[0, 0.86, -1.49]} kind="concrete" c="#D8D0BE" rep={[2, 0.1]} />
    {[-1, 1].map((k) => <Bx key={k} s={[0.2, 3.3, 0.24]} pos={[k * 1.72, 1.65, -1.48]} kind="plaster" c={T} rep={[0.2, 1.6]} seed={k + 5} />)}
    <Bx s={[3.8, 0.1, 0.34]} pos={[0, 3.34, -1.46]} kind="concrete" c={CREAM} rep={[2, 0.2]} />
    <Bx s={[3.7, 0.05, 1.9]} pos={[0, 3.27, -2.4]} kind="tin" c={LOOK.roof} rep={[3, 1]} />
    {/* window: frame, counter, grille with two rails */}
    <Bx s={[2.1, 0.07, 0.56]} pos={[0, 0.875, -1.3]} kind="wood" c={WOOD} rep={[2, 0.4]} />
    <Bx s={[2.0, 0.09, 0.16]} pos={[0, 2.18, -1.46]} kind="wood" c={T} rep={[2, 0.2]} />
    {[-1, 1].map((k) => <Bx key={k} s={[0.08, 1.3, 0.16]} pos={[k * 0.94, 1.53, -1.46]} kind="wood" c={T} rep={[0.2, 1]} />)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.72 + i * 0.18, 1.72, -1.42]} castShadow><cylinderGeometry args={[0.011, 0.011, 0.86, 8]} /><meshStandardMaterial color={T} metalness={0.4} roughness={0.4} /></mesh>)}
    {[1.3, 1.76].map((y) => <Bx key={y} s={[1.82, 0.022, 0.022]} pos={[0, y, -1.42]} c={T} metal={0.4} />)}
    <Awning f={f} />
    <Sign text="SARI-SARI STORE" sub={`Tindahan ni ${owner}`} pos={[0, 2.86, -1.4]} w={2.7} h={0.66} bg={LOOK.sign} fg="#FFF6DC" border={CREAM} size={0.42} />
    {/* on the counter: jars of sweets; on the walls: price cards, a paper notice, a meter */}
    {([[-0.8, '#E8463C', LOOK.sign], [-0.62, '#8C5AD6', T], [0.82, '#F2A52C', LOOK.sign]] as [number, string, string][]).map(([x, c, l]) => <Jar key={x} pos={[x, 0.91, -1.2]} c={c} lid={l} />)}
    <Sign text="BAWAL UTANG" pos={[1.31, 1.75, -1.42]} w={0.56} h={0.2} bg="#FFFFFF" fg="#C0302A" border="#C0302A" size={0.5} />
    <Sign text="YELO ₱5" pos={[1.31, 1.45, -1.42]} w={0.5} h={0.22} bg={CREAM} fg="#1F4E8C" border="#1F4E8C" size={0.55} />
    <Sign text="LOAD DITO" pos={[-1.31, 1.72, -1.42]} w={0.56} h={0.26} bg="#FFE27A" fg="#7A1E16" border="#7A1E16" size={0.5} />
    <group position={[-1.32, 1.28, -1.4]}><Bx s={[0.2, 0.26, 0.09]} pos={[0, 0, 0]} c="#B8BCC0" metal={0.5} /><mesh position={[0, 0.03, 0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.03, 18]} /><meshPhysicalMaterial color="#E8F0F0" roughness={0.1} clearcoat={1} /></mesh></group>

    {/* inside: plank back wall, tiled floor, three shelves full of goods, sachet strips, a clock, a bulb */}
    <Bx s={[3.3, 3.2, 0.06]} pos={[0, 1.6, -3.05]} kind="wood" c="#A87C50" rep={[2.4, 2]} seed={4} />
    <mesh position={[0, 0.005, -2.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3.2, 1.5]} /><PMat kind="tile" base="#D9CDB6" repeat={[2, 1]} /></mesh>
    {[-1.62, 1.62].map((x) => <Bx key={x} s={[0.1, 3.2, 1.5]} pos={[x, 1.6, -2.28]} kind="plaster" c={W} rep={[0.7, 1.4]} seed={7} />)}
    {[1.25, 1.7, 2.15].map((y) => <Bx key={y} s={[3.0, 0.035, 0.42]} pos={[0, y, -2.8]} kind="wood" c={WOOD} rep={[2.4, 0.3]} />)}
    {[-1.48, 1.48].map((x) => <Bx key={x} s={[0.04, 1.5, 0.4]} pos={[x, 1.85, -2.8]} kind="wood" c={WOOD} rep={[0.2, 1]} />)}
    <Goods />
    {([[-0.8, 3, 5], [-0.64, 7, 4], [-0.48, 8, 3], [0.5, 2, 3], [0.66, 3, 5], [0.82, 11, 4]] as const).map(([x, k, n]) => <Sachets key={x} x={x} k={k} n={n} f={f} />)}
    <WallClock pos={[0, 2.78, -3.0]} r={0.15} hour={12} minute={5} />
    <mesh position={[0, 2.75, -2.1]}><sphereGeometry args={[0.06, 16, 12]} /><meshStandardMaterial color="#FFF1C0" emissive="#FFD070" emissiveIntensity={2} /></mesh>
    <mesh position={[0, 3.0, -2.1]}><cylinderGeometry args={[0.006, 0.006, 0.45, 6]} /><meshStandardMaterial color="#1E1E1E" /></mesh>
    <pointLight position={[0, 2.55, -2.1]} color="#FFD08A" intensity={5} distance={3.4} />
    <Glow pos={[0, 2.75, -2.05]} size={0.5} color="#FFE0A0" opacity={0.5} />

    {/* left of the window: a bench; right: crates of bottles and a broom; plants */}
    <group position={[-1.5, 0.12, -1.15]}>
      <Bx s={[0.85, 0.045, 0.28]} pos={[0, 0.4, 0]} kind="wood" c="#9A6A42" rep={[1, 0.4]} />
      {[-0.34, 0.34].map((x) => <Bx key={x} s={[0.05, 0.38, 0.24]} pos={[x, 0.19, 0]} kind="wood" c="#7A4E32" rep={[0.2, 0.5]} />)}
    </group>
    <Crate pos={[1.42, 0.12, -1.12]} c="#B5482F" /><Crate pos={[1.45, 0.4, -1.12]} rotY={0.1} c="#3E6A9A" />
    <group position={[1.82, 0.12, -1.18]} rotation={[-0.12, 0, 0.08]}>
      <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.014, 0.014, 1.1, 8]} /><PMat kind="wood" base="#B08A5A" /></mesh>
      <mesh position={[0, 0.16, 0]} castShadow><coneGeometry args={[0.13, 0.36, 14, 1, true]} /><PMat kind="fabric" base="#C8A050" side={THREE.DoubleSide} /></mesh>
    </group>
    <PottedPlant pos={[-2.1, 0.12, -1.1]} s={1.25} f={f} /><PottedPlant pos={[2.2, 0.12, -1.0]} s={1.0} f={f} leaf="#3E8A3A" />
  </>
  );
};
