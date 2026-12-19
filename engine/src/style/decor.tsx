/**
 * decor.tsx — wall art and small home props built the threejs_capabilities way:
 * procedural CanvasTexture pictures (family photo, landscape, diploma, saint-free calendar, clock face),
 * ExtrudeGeometry frames with a bevelled moulding, LatheGeometry vases / lamps / pots, patterned throw pillows.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCanvasTex } from './toon';
import { Glow } from './kit';
import { PC } from '../film/quality';

type V3 = [number, number, number];
export type Art = 'family' | 'landscape' | 'diploma' | 'graduate' | 'beach';

function paint(g: CanvasRenderingContext2D, W: number, H: number, kind: Art, seed: number) {
  const r = (k: number) => (Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  const sky = g.createLinearGradient(0, 0, 0, H);
  if (kind === 'landscape' || kind === 'beach') {
    sky.addColorStop(0, kind === 'beach' ? '#5FB4E8' : '#F6B36A'); sky.addColorStop(0.6, kind === 'beach' ? '#BFE6F6' : '#FBE3B0');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = kind === 'beach' ? '#FFF6C8' : '#FFE08A'; g.beginPath(); g.arc(W * 0.7, H * 0.32, H * 0.12, 0, 7); g.fill();
    if (kind === 'landscape') {   // volcano cone + rice fields
      g.fillStyle = '#6E7FA0'; g.beginPath(); g.moveTo(W * 0.1, H * 0.7); g.lineTo(W * 0.45, H * 0.28); g.lineTo(W * 0.8, H * 0.7); g.fill();
      for (let i = 0; i < 5; i++) { g.fillStyle = ['#7FBF4A', '#5FA83A', '#9ACF5A', '#4E9A34', '#8CC850'][i]; g.fillRect(0, H * (0.66 + i * 0.07), W, H * 0.08); }
    } else {
      g.fillStyle = '#2E8CC8'; g.fillRect(0, H * 0.58, W, H * 0.16); g.fillStyle = '#F2DDA0'; g.fillRect(0, H * 0.74, W, H * 0.26);
      g.strokeStyle = '#3E7A2E'; g.lineWidth = W * 0.03; g.beginPath(); g.moveTo(W * 0.18, H * 0.9); g.quadraticCurveTo(W * 0.15, H * 0.5, W * 0.28, H * 0.32); g.stroke();
      g.fillStyle = '#4E9A34'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(W * 0.28, H * 0.32, W * 0.16, H * 0.03, k * 0.6, 0, 7); g.fill(); }
    }
  } else if (kind === 'diploma') {
    g.fillStyle = '#FBF5E4'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#B08A3A'; g.lineWidth = W * 0.03; g.strokeRect(W * 0.06, H * 0.06, W * 0.88, H * 0.88);
    g.fillStyle = '#3A2E22'; g.font = `700 ${H * 0.1}px serif`; g.textAlign = 'center'; g.fillText('DIPLOMA', W / 2, H * 0.3);
    for (let i = 0; i < 4; i++) g.fillRect(W * 0.2, H * (0.45 + i * 0.09), W * 0.6 * (1 - i * 0.1), H * 0.025);
    g.fillStyle = '#C8302A'; g.beginPath(); g.arc(W * 0.78, H * 0.8, H * 0.08, 0, 7); g.fill();
  } else {   // family / graduate: a studio photo, people as the house troupe shapes
    sky.addColorStop(0, kind === 'graduate' ? '#5A7FB8' : '#C9A27A'); sky.addColorStop(1, kind === 'graduate' ? '#2E4A7A' : '#8E6A4A');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const n = kind === 'graduate' ? 1 : 3 + Math.floor(Math.abs(r(1)) * 2);
    for (let i = 0; i < n; i++) {
      const cx = W * (n === 1 ? 0.5 : 0.18 + (0.64 * i) / (n - 1)), s = n === 1 ? 1.4 : 0.8 + Math.abs(r(i + 2)) * 0.35, cy = H * 0.5;
      g.fillStyle = ['#2E9C8E', '#D8463C', '#3C6FD6', '#F2C230', '#8C5AD6'][(i + seed) % 5]; if (kind === 'graduate') g.fillStyle = '#1E1E2A';
      g.beginPath(); g.ellipse(cx, cy + H * 0.32 * s, W * 0.11 * s, H * 0.22 * s, 0, Math.PI, 0); g.fill();
      g.fillStyle = ['#C68A5E', '#A8714A', '#D9A57A', '#B07850'][i % 4]; g.beginPath(); g.ellipse(cx, cy + H * 0.02 * s, W * 0.08 * s, H * 0.075 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#1F1A17'; g.beginPath(); g.ellipse(cx, cy - H * 0.03 * s, W * 0.085 * s, H * 0.05 * s, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#1F1A17'; g.beginPath(); g.arc(cx - W * 0.025 * s, cy + H * 0.02 * s, W * 0.008 * s, 0, 7); g.arc(cx + W * 0.025 * s, cy + H * 0.02 * s, W * 0.008 * s, 0, 7); g.fill();
      g.strokeStyle = '#1F1A17'; g.lineWidth = W * 0.006 * s; g.beginPath(); g.arc(cx, cy + H * 0.045 * s, W * 0.02 * s, 0.2, Math.PI - 0.2); g.stroke();
      if (kind === 'graduate') { g.fillStyle = '#111'; g.fillRect(cx - W * 0.12, cy - H * 0.1, W * 0.24, H * 0.03); g.fillStyle = '#E8C030'; g.fillRect(cx + W * 0.1, cy - H * 0.08, W * 0.01, H * 0.08); }
    }
  }
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.5, 0); g.lineTo(0, H * 0.6); g.fill();   // glass sheen
}

/** A framed picture on a wall: ExtrudeGeometry moulding (bevelled) + a painted CanvasTexture. Faces +z. */
export const FramedArt: React.FC<{ pos: V3; size: [number, number]; art: Art; seed?: number; rotY?: number; frame?: string }> = ({ pos, size, art, seed = 1, rotY = 0, frame = '#4A2F1E' }) => {
  const [w, h] = size, b = 0.045;
  const geo = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-w / 2 - b, -h / 2 - b); s.lineTo(w / 2 + b, -h / 2 - b); s.lineTo(w / 2 + b, h / 2 + b); s.lineTo(-w / 2 - b, h / 2 + b); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(-w / 2, -h / 2); hole.lineTo(-w / 2, h / 2); hole.lineTo(w / 2, h / 2); hole.lineTo(w / 2, -h / 2); hole.closePath(); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 4 });
  }, [w, h]);
  const W = 256, H = Math.round((256 * h) / w);
  const tex = useCanvasTex(W, H, (g) => paint(g, W, H, art, seed), [art, seed]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color={frame} roughness={0.45} metalness={0.05} /></mesh>
      <mesh position={[0, 0, 0.012]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.25} /></mesh>
    </group>
  );
};

/** Wall clock with a drawn face showing hh:mm. Faces +z. */
export const WallClock: React.FC<{ pos: V3; r?: number; hour?: number; minute?: number; rotY?: number }> = ({ pos, r = 0.2, hour = 6, minute = 10, rotY = 0 }) => {
  const tex = useCanvasTex(256, 256, (g) => {
    g.fillStyle = '#FBF8EE'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.fillStyle = '#2A2420'; g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
    const hand = (a: number, l: number, w: number) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
    g.strokeStyle = '#1F1A17'; hand(((hour % 12) + minute / 60) / 12 * Math.PI * 2, 56, 9); hand((minute / 60) * Math.PI * 2, 84, 6);
    g.strokeStyle = '#C8302A'; hand(Math.PI * 0.6, 92, 2); g.fillStyle = '#1F1A17'; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill();
  }, [hour, minute]);
  const rim = useMemo(() => new THREE.TorusGeometry(r, r * 0.09, 12, 40), [r]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={rim} castShadow><meshStandardMaterial color="#B08A3A" roughness={0.3} metalness={0.6} /></mesh>
      <mesh position={[0, 0, 0.005]}><circleGeometry args={[r, 40]} /><meshStandardMaterial map={tex} roughness={0.2} /></mesh>
    </group>
  );
};

/** Wall calendar: month header, a grid of dates, days crossed off in red up to `crossed`. Faces +z. */
export const Calendar: React.FC<{ pos: V3; month?: string; crossed?: number; rotY?: number }> = ({ pos, month = 'DISYEMBRE', crossed = 14, rotY = 0 }) => {
  const tex = useCanvasTex(256, 336, (g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 336);
    g.fillStyle = '#C8302A'; g.fillRect(0, 0, 256, 70); g.fillStyle = '#FFFFFF'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText(month, 128, 46);
    g.fillStyle = '#E8DCC8'; g.fillRect(0, 70, 256, 100);   // the picture strip
    g.fillStyle = '#2E8C5A'; g.beginPath(); g.moveTo(20, 170); g.lineTo(90, 100); g.lineTo(160, 170); g.fill();
    for (let d = 0; d < 31; d++) {
      const x = 18 + (d % 7) * 33, y = 190 + Math.floor(d / 7) * 28;
      g.fillStyle = d % 7 === 0 ? '#C8302A' : '#2A2420'; g.font = '700 16px sans-serif'; g.fillText(String(d + 1), x + 10, y + 14);
      if (d < crossed) { g.strokeStyle = '#D8302A'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y + 20); g.moveTo(x + 22, y); g.lineTo(x, y + 20); g.stroke(); }
    }
  }, [month, crossed]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh castShadow><planeGeometry args={[0.38, 0.5]} /><meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.27, 0.01]}><cylinderGeometry args={[0.01, 0.01, 0.02, 8]} /><meshStandardMaterial color="#888" metalness={0.8} roughness={0.3} /></mesh>
    </group>
  );
};

/** Lathe-turned pieces: a vase, a table lamp with a glowing shade, a clay pot with a plant. */
const lathe = (pts: [number, number][], seg = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const Vase: React.FC<{ pos: V3; color?: string; h?: number }> = ({ pos, color = '#2E6FB8', h = 0.32 }) => {
  const geo = useMemo(() => lathe([[0.001, 0], [0.06, 0], [0.09, 0.08], [0.1, 0.16], [0.06, 0.26], [0.04, 0.3], [0.055, 0.32]].map(([x, y]) => [x * h / 0.32, y * h / 0.32] as [number, number])), [h]);
  return <mesh geometry={geo} position={pos} castShadow><meshPhysicalMaterial color={color} roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} side={THREE.DoubleSide} /></mesh>;
};
export const TableLamp: React.FC<{ pos: V3; on?: boolean; color?: string }> = ({ pos, on = true, color = '#F6E2B4' }) => {
  const base = useMemo(() => lathe([[0.001, 0], [0.09, 0], [0.09, 0.02], [0.03, 0.05], [0.025, 0.3], [0.04, 0.32], [0.001, 0.33]]), []);
  const shade = useMemo(() => lathe([[0.16, 0], [0.1, 0.2]], 40), []);
  return (
    <group position={pos}>
      <mesh geometry={base} castShadow><meshStandardMaterial color="#B08A3A" roughness={0.3} metalness={0.7} /></mesh>
      <mesh geometry={shade} position={[0, 0.28, 0]} castShadow><meshStandardMaterial color={color} emissive={on ? '#FFC070' : '#000'} emissiveIntensity={on ? 1.6 : 0} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {on && <><pointLight position={[0, 0.35, 0]} color="#FFB868" intensity={3.5} distance={3.5} /><Glow pos={[0, 0.4, 0.05]} size={0.7} color="#FFB060" opacity={0.35} /></>}
    </group>
  );
};
export const PottedPlant: React.FC<{ pos: V3; s?: number; leaf?: string; f?: number }> = ({ pos, s = 1, leaf = '#4FA246', f = 0 }) => {
  const pot = useMemo(() => lathe([[0.001, 0], [0.11, 0], [0.15, 0.24], [0.17, 0.26], [0.17, 0.28], [0.001, 0.28]]), []);
  const leaves = useMemo(() => { const g = new THREE.SphereGeometry(0.1, 12, 8); g.scale(0.5, 1.6, 0.18); return g; }, []);
  return (
    <group position={pos} scale={s}>
      <mesh geometry={pot} castShadow><meshStandardMaterial color="#B5603A" roughness={0.8} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const a = i * 2.39, t = 0.25 + (i % 4) * 0.12;
        return <mesh key={i} geometry={leaves} position={[Math.cos(a) * 0.08, 0.42 + t * 0.6, Math.sin(a) * 0.08]} rotation={[Math.sin(a) * 0.6 + Math.sin(f / 33 + i) * 0.05, a, Math.cos(a) * 0.6 + Math.sin(f / 41 + i * 2) * 0.05]} castShadow>
          <meshStandardMaterial color={i % 3 ? leaf : '#3E8A3A'} roughness={0.55} side={THREE.DoubleSide} /></mesh>;
      })}
    </group>
  );
};

/** A throw pillow with a woven pattern (CanvasTexture map) and a soft sheen. */
export const Pillow: React.FC<{ pos: V3; rot?: V3; color: string; accent: string; pattern?: 'stripes' | 'checks' | 'dots' }> = ({ pos, rot, color, accent, pattern = 'stripes' }) => {
  const tex = useCanvasTex(128, 128, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 128, 128); g.fillStyle = accent;
    if (pattern === 'stripes') for (let i = 0; i < 6; i++) g.fillRect(0, i * 22 + 6, 128, 7);
    else if (pattern === 'checks') { g.globalAlpha = 0.5; for (let i = 0; i < 6; i++) { g.fillRect(i * 22, 0, 9, 128); g.fillRect(0, i * 22, 128, 9); } g.globalAlpha = 1; }
    else for (let i = 0; i < 36; i++) { g.beginPath(); g.arc((i % 6) * 22 + 11, Math.floor(i / 6) * 22 + 11, 4, 0, 7); g.fill(); }
  }, [color, accent, pattern]);
  const geo = useMemo(() => { const g = new THREE.SphereGeometry(0.2, 24, 16); g.scale(1.05, 0.85, 0.32); return g; }, []);
  return <mesh geometry={geo} position={pos} rotation={rot} castShadow receiveShadow><meshPhysicalMaterial map={tex} roughness={0.85} sheen={1} sheenColor={accent} sheenRoughness={0.5} /></mesh>;
};

/** One jalousie glass slat: real see-through glass on v2 (MeshPhysicalMaterial transmission), frosted on v1. */
export const GlassSlat: React.FC<{ pos: V3; w?: number }> = ({ pos, w = 1.28 }) => (
  <mesh position={pos} rotation={[0.5, 0, 0]} castShadow>
    <boxGeometry args={[w, 0.08, 0.008]} />
    {PC
      ? <meshPhysicalMaterial color="#DDF0F0" transmission={1} roughness={0.08} ior={1.5} thickness={0.01} clearcoat={1} />
      : <meshStandardMaterial color="#CFE0E0" roughness={0.2} metalness={0.1} transparent opacity={0.55} />}
  </mesh>
);

/** A wall TV showing a video's view counter (counts up between keys [frame, views]); faces +z. */
export const ViewsTV: React.FC<{ pos: V3; f: number; keys: [number, number][]; rotY?: number; w?: number; title?: string }> = ({ pos, f, keys, rotY = 0, w = 1.2, title = 'Ang Utang ni Mama — Part 1' }) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f >= keys[i - 1][0]) { const [f0, a] = keys[i - 1], [f1, b] = keys[i]; v = f >= f1 ? b : a + (b - a) * (1 - Math.pow(1 - Math.min(1, (f - f0) / (f1 - f0)), 3)); }
  const n = Math.round(v).toLocaleString('en-US'), h = w * 0.58;
  const tex = useCanvasTex(640, 372, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 372); bg.addColorStop(0, '#1B1F3A'); bg.addColorStop(1, '#0D0F1E'); g.fillStyle = bg; g.fillRect(0, 0, 640, 372);
    g.fillStyle = '#E8463C'; g.fillRect(30, 30, 230, 150); g.fillStyle = '#FFF'; g.beginPath(); g.moveTo(125, 75); g.lineTo(175, 105); g.lineTo(125, 135); g.fill();   // the video thumbnail
    g.fillStyle = '#EEE'; g.font = '700 26px sans-serif'; g.fillText(title, 280, 70);
    g.fillStyle = '#FFC21A'; g.font = '900 64px sans-serif'; g.fillText(n, 280, 150); g.fillStyle = '#AAB'; g.font = '700 28px sans-serif'; g.fillText('views', 285, 190);
    g.strokeStyle = '#3A3F66'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 330);   // a rising graph
    const top = Math.min(1, Math.log10(v + 1) / 6.2);
    for (let i = 0; i <= 20; i++) { const x = 30 + i * 29, y = 330 - Math.pow(i / 20, 2.4) * 110 * top; g.lineTo(x, y); }
    g.strokeStyle = '#3DDC84'; g.stroke();
  }, [n]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh castShadow><boxGeometry args={[w + 0.06, h + 0.06, 0.05]} /><meshStandardMaterial color="#111" roughness={0.3} metalness={0.4} /></mesh>
      <mesh position={[0, 0, 0.027]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <pointLight position={[0, 0, 0.4]} color="#8FA8FF" intensity={1.5} distance={2.5} />
    </group>
  );
};

/** A ceiling fan: lathe-turned motor housing, five extruded blades turning, a light bowl under it. Hangs from `pos` (the ceiling). */
export const CeilingFan: React.FC<{ pos: V3; f: number; rpm?: number; light?: boolean }> = ({ pos, f, rpm = 70, light = true }) => {
  const g = useMemo(() => {
    const body = lathe([[0.001, 0], [0.05, 0], [0.05, -0.3], [0.13, -0.34], [0.14, -0.42], [0.09, -0.48], [0.001, -0.49]], 32);
    const s = new THREE.Shape(); s.moveTo(0, -0.05); s.quadraticCurveTo(0.35, -0.09, 0.62, -0.06); s.quadraticCurveTo(0.68, 0, 0.62, 0.06); s.quadraticCurveTo(0.35, 0.09, 0, 0.05); s.closePath();
    const blade = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }); blade.rotateX(-Math.PI / 2);
    const bowl = lathe([[0.001, 0], [0.12, -0.02], [0.13, -0.08], [0.06, -0.13], [0.001, -0.14]], 24);
    return { body, blade, bowl };
  }, []);
  const a = (f / 30) * (rpm / 60) * Math.PI * 2;
  return (
    <group position={pos}>
      <mesh geometry={g.body} castShadow><meshStandardMaterial color="#B08A3A" roughness={0.3} metalness={0.7} /></mesh>
      <group position={[0, -0.4, 0]} rotation={[0, a, 0]}>
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={g.blade} rotation={[0, (i / 5) * Math.PI * 2, 0.06]} position={[0, 0, 0]} castShadow><meshStandardMaterial color="#7A4E32" roughness={0.5} /></mesh>)}
      </group>
      {light && <mesh geometry={g.bowl} position={[0, -0.48, 0]}><meshStandardMaterial color="#FFF4DA" emissive="#FFD9A0" emissiveIntensity={1.2} roughness={0.4} side={THREE.DoubleSide} /></mesh>}
    </group>
  );
};
