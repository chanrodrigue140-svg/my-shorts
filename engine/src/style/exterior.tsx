/**
 * exterior.tsx — the world beyond a window or a street's end, so no opening ever shows a plain void
 * (rules/threejs_environment_master.md §1): a sky with drifting clouds and a horizon, rows of neighbour houses with roofs and
 * lit windows, swaying trees (InstancedMesh leaves), an electric post with sagging wires (TubeGeometry), far hills.
 * `time`: 'day' | 'dusk' | 'night'. Lay it out with `origin` (the point outside) and `dir` (rotY the camera looks along).
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { pbr } from './textures';
import { PC } from '../film/quality';

type V3 = [number, number, number];
const SKY = { day: ['#2F86D8', '#9FD2F4', '#E4F2F8'], dusk: ['#3A4E9A', '#F08A6A', '#FFD49A'], night: ['#070B1E', '#1A2350', '#2E3A6A'] } as const;

export const SkyDome: React.FC<{ time: 'day' | 'dusk' | 'night'; f: number }> = ({ time, f }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d')!;
    const [a, b, d] = SKY[time]; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(0.75, d); gr.addColorStop(1, d);
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    // a hazy horizon band and the sun's glow (layered sky, never a flat colour)
    const hz = g.createLinearGradient(0, 270, 0, 400); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(0.6, time === 'night' ? 'rgba(80,90,150,0.35)' : 'rgba(255,240,220,0.45)'); hz.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hz; g.fillRect(0, 270, 1024, 130);
    if (time !== 'night') { const sx = time === 'dusk' ? 610 : 300, sy = time === 'dusk' ? 300 : 120, sun = g.createRadialGradient(sx, sy, 0, sx, sy, time === 'dusk' ? 220 : 160);
      sun.addColorStop(0, time === 'dusk' ? 'rgba(255,230,170,1)' : 'rgba(255,255,240,1)'); sun.addColorStop(0.08, time === 'dusk' ? 'rgba(255,200,120,0.9)' : 'rgba(255,250,220,0.85)'); sun.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sun; g.fillRect(0, 0, 1024, 512); }
    if (time === 'night') { for (let i = 0; i < 260; i++) { g.globalAlpha = 0.4 + Math.random() * 0.6; g.fillStyle = '#FFF'; g.fillRect(Math.random() * 1024, Math.random() * 300, 1.5, 1.5); } g.globalAlpha = 1; g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(700, 120, 26, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [time]);
  const cloud = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
    for (let i = 0; i < 9; i++) { const gr = g.createRadialGradient(40 + i * 22, 70 - Math.sin(i) * 18, 0, 40 + i * 22, 70 - Math.sin(i) * 18, 44); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const tint = time === 'night' ? '#4A5280' : time === 'dusk' ? '#FFC8B0' : '#FFFFFF';
  return (
    <group>
      <mesh><sphereGeometry args={[90, 32, 16]} /><meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.7 + f * 0.0004 * (1 + (i % 3) * 0.3), r = 70, y = 18 + (i % 4) * 6;
        return <sprite key={i} position={[Math.sin(a) * r, y, -Math.cos(a) * r]} scale={[26 + (i % 3) * 8, 11, 1]}><spriteMaterial map={cloud} color={tint} transparent opacity={time === 'night' ? 0.25 : 0.9} fog={false} depthWrite={false} /></sprite>;
      })}
    </group>
  );
};

/** a neighbour house built from real parts (rules/threejs_environment_master.md §1): a concrete foundation and two steps, a
 *  hollow-block lower wall with a painted plaster upper wall, a recessed door in its frame, recessed windows with sills, iron grills and
 *  small tin awnings, a corrugated tin roof with eaves, fascia and a gutter, a wall lamp, an electric meter with its cable, potted plants,
 *  and a laundry line with clothes moving in the breeze. Faces +z. */
export const NeighborHouse: React.FC<{ pos: V3; rotY?: number; w?: number; h?: number; color?: string; roof?: string; night?: boolean; seed?: number; f?: number }> = ({ pos, rotY = 0, w = 4, h = 3, color = '#E8C8A0', roof = '#A04A38', night, seed = 1, f = 0 }) => {
  const d = 3;
  const g = useMemo(() => {
    const rb = (a: number, b: number, c: number) => new THREE.BoxGeometry(a, b, c);
    const roofPlane = new THREE.PlaneGeometry(w + 1.0, d / 2 / Math.cos(0.42) + 0.55);
    const grill = new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6);
    const lineCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-w / 2 + 0.2, 2.05, d / 2 + 0.9), new THREE.Vector3(0, 1.9, d / 2 + 0.95), new THREE.Vector3(w / 2 - 0.2, 2.05, d / 2 + 0.9)]);
    const cable = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(w / 2 - 0.4, 1.4, d / 2 + 0.02), new THREE.Vector3(w / 2 - 0.35, 2.4, d / 2 + 0.05), new THREE.Vector3(w / 2 - 0.2, h + 0.2, d / 2 + 0.3), new THREE.Vector3(w / 2 + 1.5, h + 1.6, d / 2 + 2)]), 20, 0.012, 5);
    return { found: rb(w + 0.3, 0.25, d + 0.3), step: rb(1.0, 0.12, 0.35), lower: rb(w, 1.0, d), upper: rb(w, h - 1.0, d), jamb: rb(0.1, 2.1, 0.22), head: rb(1.0, 0.12, 0.22), door: rb(0.8, 1.95, 0.05), wframe: rb(1.0, 0.9, 0.18), sill: rb(1.12, 0.06, 0.22), awn: new THREE.PlaneGeometry(1.2, 0.55), roofPlane, fascia: rb(w + 1.0, 0.16, 0.04), gutter: new THREE.CylinderGeometry(0.06, 0.06, w + 1.0, 10, 1, true), grill, line: new THREE.TubeGeometry(lineCurve, 30, 0.006, 4), lineCurve, cloth: new THREE.PlaneGeometry(0.34, 0.5, 4, 4), meter: rb(0.22, 0.3, 0.1), lamp: new THREE.SphereGeometry(0.07, 12, 10), cable };
  }, [w, h]);
  const block = pbr('hollowblock', { seed, repeat: [w / 2, 0.5] }), wall = pbr('plaster', { base: color, seed, repeat: [w / 2.2, (h - 1) / 2] }), tin = pbr('tin', { base: roof, seed, repeat: [w / 1.2, 1] }), conc = pbr('concrete', { seed, repeat: [2, 1] }), wood = pbr('wood', { base: '#6A3E28', seed, repeat: [0.6, 1] });
  const Std: React.FC<{ t: ReturnType<typeof pbr>; side?: THREE.Side }> = ({ t, side }) => <meshStandardMaterial map={t.map} roughnessMap={t.roughnessMap} roughness={Math.min(1, t.roughness * 1.9)} side={side} {...(PC ? { bumpMap: t.bumpMap, bumpScale: t.bumpScale } : {})} />;
  const lit = night ? '#FFD890' : '#2E4258';
  const winXs = [-w * 0.27, w * 0.2];
  const cloths = ['#E8463C', '#2E6FB8', '#F2C230', '#FFFFFF', '#3E8A3A'];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={g.found} position={[0, 0.125, 0]} castShadow receiveShadow><Std t={conc} /></mesh>
      {[0, 1].map((k) => <mesh key={k} geometry={g.step} position={[w * 0.32, 0.06 + k * 0.12, d / 2 + 0.33 - k * 0.2]} castShadow receiveShadow><Std t={conc} /></mesh>)}
      <mesh geometry={g.lower} position={[0, 0.75, 0]} castShadow receiveShadow><Std t={block} /></mesh>
      <mesh geometry={g.upper} position={[0, 1.25 + (h - 1) / 2, 0]} castShadow receiveShadow><Std t={wall} /></mesh>
      {/* recessed door: jambs, header, a panel door set back, a wall lamp */}
      {[-1, 1].map((k) => <mesh key={k} geometry={g.jamb} position={[w * 0.32 + k * 0.45, 1.3, d / 2 + 0.04]} castShadow><meshStandardMaterial color="#F2EBDD" roughness={0.5} /></mesh>)}
      <mesh geometry={g.head} position={[w * 0.32, 2.38, d / 2 + 0.04]}><meshStandardMaterial color="#F2EBDD" roughness={0.5} /></mesh>
      <mesh geometry={g.door} position={[w * 0.32, 1.27, d / 2 - 0.04]} castShadow><Std t={wood} /></mesh>
      <mesh geometry={g.lamp} position={[w * 0.32 - 0.65, 2.2, d / 2 + 0.08]}><meshStandardMaterial color="#FFF4D8" emissive={night ? '#FFC870' : '#000'} emissiveIntensity={night ? 2.5 : 0} /></mesh>
      {night && <pointLight position={[w * 0.32 - 0.65, 2.2, d / 2 + 0.4]} color="#FFC870" intensity={2} distance={3} />}
      {/* recessed windows: frame, glass (lit at night), iron grill, sill, little tin awning */}
      {winXs.slice(0, w > 3.6 ? 2 : 1).map((x, i) => (
        <group key={i} position={[x, 1.75, d / 2]}>
          <mesh geometry={g.wframe} position={[0, 0, 0.0]}><meshStandardMaterial color="#F2EBDD" roughness={0.5} /></mesh>
          <mesh position={[0, 0, 0.092]}><planeGeometry args={[0.82, 0.72]} /><meshStandardMaterial color={night && (seed + i) % 3 ? lit : '#2E4258'} emissive={night && (seed + i) % 3 ? '#FFB860' : '#000'} emissiveIntensity={night ? 1.4 : 0} roughness={0.08} metalness={0.4} /></mesh>
          {Array.from({ length: 7 }, (_, k) => <mesh key={k} geometry={g.grill} position={[-0.36 + k * 0.12, 0, 0.13]}><meshStandardMaterial color="#2A2A2A" metalness={0.7} roughness={0.4} /></mesh>)}
          <mesh geometry={g.sill} position={[0, -0.48, 0.12]}><Std t={conc} /></mesh>
          <mesh geometry={g.awn} position={[0, 0.62, 0.32]} rotation={[-0.9, 0, 0]} castShadow><Std t={tin} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {/* corrugated tin roof with eaves, fascia and a gutter */}
      {[-1, 1].map((k) => <mesh key={k} geometry={g.roofPlane} position={[0, h + 0.35, k * d / 4 * 1.05]} rotation={[-Math.PI / 2 + k * 0.42, 0, 0]} castShadow><Std t={tin} side={THREE.DoubleSide} /></mesh>)}
      <mesh geometry={g.fascia} position={[0, h - 0.05, d / 2 + 0.55]}><meshStandardMaterial color="#F2EBDD" roughness={0.5} /></mesh>
      <mesh geometry={g.gutter} position={[0, h - 0.12, d / 2 + 0.62]} rotation={[0, 0, Math.PI / 2]}><meshStandardMaterial color="#9A9A9A" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} /></mesh>
      {/* meter box + cable, plants by the steps, a laundry line with clothes */}
      <mesh geometry={g.meter} position={[w / 2 - 0.4, 1.3, d / 2 + 0.05]}><meshStandardMaterial color="#B8BCC0" metalness={0.6} roughness={0.4} /></mesh>
      <mesh geometry={g.cable}><meshStandardMaterial color="#1A1A1A" /></mesh>
      {[-1, 1].map((k) => <group key={k} position={[w * 0.32 + k * 0.7, 0, d / 2 + 0.45]}>
        <mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.14, 0.11, 0.3, 12]} /><meshStandardMaterial color="#B5603A" roughness={0.8} /></mesh>
        {[0, 1, 2, 3].map((q) => <mesh key={q} position={[Math.cos(q * 1.6) * 0.07, 0.45 + (q % 2) * 0.1, Math.sin(q * 1.6) * 0.07]} rotation={[Math.sin(f / 30 + q) * 0.08, q, 0]} castShadow><sphereGeometry args={[0.13, 10, 8]} /><meshStandardMaterial color={q % 2 ? '#3E8A3A' : '#5DB24A'} roughness={0.6} /></mesh>)}
      </group>)}
      {[-1, 1].map((k) => <mesh key={`p${k}`} position={[k * (w / 2 - 0.2), 1.05, d / 2 + 0.92]} castShadow><cylinderGeometry args={[0.03, 0.03, 2.1, 8]} /><meshStandardMaterial color="#6A6A6A" metalness={0.5} /></mesh>)}
      <mesh geometry={g.line}><meshStandardMaterial color="#DDD" /></mesh>
      {cloths.map((c, i) => { const p = g.lineCurve.getPoint((i + 1) / (cloths.length + 1)); return <mesh key={i} geometry={g.cloth} position={[p.x, p.y - 0.26, p.z]} rotation={[Math.sin(f / 22 + i * 1.7) * 0.18, 0, Math.sin(f / 31 + i) * 0.05]} castShadow><meshStandardMaterial color={c} roughness={0.85} side={THREE.DoubleSide} /></mesh>; })}
    </group>
  );
};

/** a tree: a trunk and clumps of leaves (InstancedMesh) swaying in the breeze */
/** a sprig of 7 pointed leaves (the crown is hundreds of these, so trees read as real leaves, not lumps) */
const sprig = () => { const v: number[] = [], n: number[] = []; for (let q = 0; q < 7; q++) { const a = q * 0.9 + (q % 2) * 0.3, e = -0.5 + (q % 4) * 0.42, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], s = [-Math.sin(a), 0, Math.cos(a)], P = (l: number, w: number) => d.map((x, i) => x * l + s[i] * w); const A = P(0, 0), B = P(0.11, 0.05), C = P(0.24, 0), D = P(0.11, -0.05); v.push(...A, ...B, ...C, ...A, ...C, ...D); for (let i = 0; i < 6; i++) n.push(d[0] * 0.7, 0.7, d[2] * 0.7); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
export const Tree: React.FC<{ pos: V3; f: number; s?: number; leaf?: string; seed?: number }> = ({ pos, f, s = 1, leaf = '#4E9A3A', seed = 3 }) => {
  const leaves = useMemo(() => {
    const n = PC ? 1800 : 900, g = sprig(), m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(g, m, n); im.castShadow = true;
    let r = seed; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    // small leaf tufts on the skin of 9 clumps: an uneven crown, light on top and dark underneath, never smooth balls
    const clump = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 2.4) * (0.35 + rnd() * 0.75), 2.8 + (i / 8) * 1.5 + rnd() * 0.3, Math.sin(i * 2.4) * (0.35 + rnd() * 0.75), 0.6 + rnd() * 0.3]);
    const pts = Array.from({ length: n }, (_, i) => {
      const [cx, cy, cz, R] = clump[i % 9], a = rnd() * 6.283, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), d = R * (0.75 + rnd() * 0.35);
      return [cx + Math.cos(a) * q * d, cy + u * d * 0.85, cz + Math.sin(a) * q * d, 0.6 + rnd() * 0.75, rnd() * 0.5 + (u + 1) * 0.25] as number[];
    });
    const col = new THREE.Color();
    pts.forEach((p, i) => im.setColorAt(i, col.set(leaf).offsetHSL((p[4] - 0.5) * 0.03, 0, (p[4] - 0.55) * 0.26)));
    return { im, pts };
  }, [leaf, seed]);
  const M = new THREE.Matrix4(), sway = Math.sin(f / 30 * 1.3 + seed) * 0.06;
  leaves.pts.forEach(([x, y, z, sc, ph], i) => { M.makeScale(sc, sc * 0.85, sc).setPosition(x + sway * (y - 2) + Math.sin(f / 20 + ph * 6) * 0.03, y, z); leaves.im.setMatrixAt(i, M); });
  leaves.im.instanceMatrix.needsUpdate = true;
  return (
    <group position={pos} scale={s}>
      <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.13, 0.2, 2.8, 8]} /><meshStandardMaterial color="#6A4A30" roughness={0.9} /></mesh>
      <primitive object={leaves.im} />
    </group>
  );
};

/** an electric post with wires sagging out of frame (TubeGeometry) */
export const PowerPost: React.FC<{ pos: V3; rotY?: number; span?: number }> = ({ pos, rotY = 0, span = 9 }) => {
  const wires = useMemo(() => [0, 1, 2].map((k) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-span, 6.2 - k * 0.25, 0), new THREE.Vector3(0, 5.6 - k * 0.25, 0), new THREE.Vector3(span, 6.2 - k * 0.25, 0)]), 24, 0.015, 4)), [span]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 3.3, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 6.6, 8]} /><meshStandardMaterial color="#9A968E" roughness={0.8} /></mesh>
      <mesh position={[0, 6.3, 0]}><boxGeometry args={[1.2, 0.08, 0.08]} /><meshStandardMaterial color="#6E6A64" /></mesh>
      {wires.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#1E1E1E" roughness={0.6} /></mesh>)}
    </group>
  );
};

/** the whole view out of a window: sky, far hills, a row of houses, trees, a post with wires */
export const Neighborhood: React.FC<{ origin: V3; rotY?: number; f: number; time?: 'day' | 'dusk' | 'night' }> = ({ origin, rotY = 0, f, time = 'day' }) => {
  const night = time === 'night';
  return (
    <>
      <SkyDome time={time} f={f} />
      <group position={origin} rotation={[0, rotY, 0]}>
        <mesh position={[0, 0, -26]}><coneGeometry args={[14, 6, 5]} /><meshStandardMaterial color={night ? '#1A2238' : '#6E86A8'} roughness={1} /></mesh>
        <mesh position={[16, 0, -30]}><coneGeometry args={[12, 4.5, 5]} /><meshStandardMaterial color={night ? '#151C30' : '#7E94B4'} roughness={1} /></mesh>
        <NeighborHouse pos={[-2.5, 0, -6]} color="#E8C8A0" roof="#A04A38" night={night} seed={1} f={f} />
        <NeighborHouse pos={[3.2, 0, -7]} w={3.4} h={2.6} color="#B8D4E0" roof="#3E5C8A" night={night} seed={2} f={f} />
        <NeighborHouse pos={[-7.5, 0, -8]} w={3.6} color="#E0A8B8" roof="#7A3A3A" night={night} seed={3} f={f} />
        <Tree pos={[0.8, 0, -4.5]} f={f} s={0.9} />
        <Tree pos={[6.5, 0, -5.5]} f={f} s={1.1} seed={7} leaf="#5FA846" />
        <PowerPost pos={[-0.6, 0, -3.6]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -8]} receiveShadow><planeGeometry args={[40, 20]} /><meshStandardMaterial color={night ? '#2A2A30' : '#8E8B86'} roughness={0.95} /></mesh>
      </group>
    </>
  );
};
