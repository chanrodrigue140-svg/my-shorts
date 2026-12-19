/**
 * toon.tsx — ink-outlined toon primitives, procedural textures, contact shadows.
 * Outlines use the inverted-hull method (back faces, black, slightly larger).
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PC } from '../film/quality';

type V3 = [number, number, number];

// ── 3-step cel gradient shared by every toon material
let _grad: THREE.DataTexture | null = null;
export function gradientMap() {
  if (_grad) return _grad;
  // 4 soft cel steps (v1.2): deeper core shadow, mid, light, highlight
  const data = new Uint8Array([128, 128, 128, 255, 180, 180, 180, 255, 228, 228, 228, 255, 255, 255, 255, 255]);   // 2026-12-16 lifted shadows: richer, never muddy (rules/LOOK.md §0)
  _grad = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  _grad.minFilter = THREE.NearestFilter; _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
  return _grad;
}

/** world props get a thin line only (rules/LOOK.md: bold ink on characters, thin on the world) */
export const WORLD_INK = 0.008;
const OUTLINE = new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.BackSide });

const rbCache = new Map<string, THREE.BufferGeometry>();
/** Bevelled box geometry (cached). Real objects never have razor edges. */
export function rbox(w: number, h: number, d: number, r: number) {
  const rr = Math.max(0.001, Math.min(r, Math.min(w, h, d) * 0.49));
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${rr.toFixed(3)}`;
  let g = rbCache.get(key);
  if (!g) { g = new RoundedBoxGeometry(w, h, d, 3, rr); rbCache.set(key, g); }
  return g;
}

export interface ToonProps {
  pos?: V3; rot?: V3; scale?: V3 | number;
  color?: string; map?: THREE.Texture | null; emissive?: string; emissiveIntensity?: number;
  outline?: number; opacity?: number; flat?: boolean; children?: React.ReactNode;
  cast?: boolean; receive?: boolean;   // shadow flags (default true)
  round?: number;                      // bevel radius for TBox (default 0.035; 0 = sharp)
}

/** Render look per scene: 'toon' (ink outlines, cel shading) or 'real' (PBR shading, no world outlines, soft light). */
export type Look = 'toon' | 'real';
export const LookCtx = React.createContext<Look>('toon');
export const useLook = () => React.useContext(LookCtx);
/** Drop-in replacement for <meshToonMaterial>: switches to a physically-based material in 'real' look. */
let _detail: THREE.CanvasTexture | null = null;
/** Shared fine-grain relief (bump) map: gives every surface grit/grain under real light. */
export function detailMap() {
  if (_detail) return _detail;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
  const img = g.createImageData(N, N); let s = 12345; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < N * N; i++) { const v = 128 + (r() - 0.5) * 70 + (r() - 0.5) * 40; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${r() < 0.5 ? 0 : 255},${0},${0},0.06)`; g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.beginPath(); g.arc(r() * N, r() * N, 2 + r() * 10, 0, 7); g.fill(); }
  _detail = new THREE.CanvasTexture(c); _detail.wrapS = _detail.wrapT = THREE.RepeatWrapping; _detail.repeat.set(3, 3);
  return _detail;
}
// v1 phone (software GL): bump maps give NaN/inf highlights on bevelled edges, which bloom turns into white streaks (seen 2026-12-16): off there
export const WMat: React.FC<any> = ({ gradientMap: _g, roughness = 0.78, metalness = 0, bumpMap, bumpScale, ...p }) =>
  useLook() === 'real'
    ? <meshStandardMaterial roughness={roughness} metalness={metalness} {...(PC ? { bumpMap: bumpMap ?? detailMap(), bumpScale: bumpScale ?? 0.6 } : {})} {...p} />
    : <meshToonMaterial gradientMap={gradientMap()} {...p} />;

function Mat({ color = '#ffffff', map, emissive, emissiveIntensity = 1, opacity = 1, flat }: ToonProps) {
  if (flat) return <meshBasicMaterial color={color} map={map ?? null} transparent={opacity < 1} opacity={opacity} toneMapped={false} />;
  return (
    <WMat color={color} map={map ?? null}
      emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? emissiveIntensity : 0}
      transparent={opacity < 1} opacity={opacity} />
  );
}

export const TBox: React.FC<ToonProps & { size: V3 }> = (p) => {
  const real = useLook() === 'real';
  const { size, pos, rot, scale, outline = WORLD_INK, cast = true, receive = true, round = 0.035 } = p;
  return (
    <group position={pos} rotation={rot} scale={scale as any}>
      {round > 0
        ? <mesh geometry={rbox(size[0], size[1], size[2], round)} castShadow={cast} receiveShadow={receive}><Mat {...p} /></mesh>
        : <mesh castShadow={cast} receiveShadow={receive}><boxGeometry args={size} /><Mat {...p} /></mesh>}
      {outline > 0 && !real && (round > 0
        ? <mesh material={OUTLINE} geometry={rbox(size[0] + outline * 2, size[1] + outline * 2, size[2] + outline * 2, round + outline)} />
        : <mesh material={OUTLINE}><boxGeometry args={[size[0] + outline * 2, size[1] + outline * 2, size[2] + outline * 2]} /></mesh>)}
      {p.children}
    </group>
  );
};

export const TSphere: React.FC<ToonProps & { r: number; seg?: number }> = (p) => {
  const real = useLook() === 'real';
  const { r, pos, rot, scale, outline = WORLD_INK, seg = 24, cast = true, receive = true } = p;
  return (
    <group position={pos} rotation={rot} scale={scale as any}>
      <mesh castShadow={cast} receiveShadow={receive}><sphereGeometry args={[r, seg, Math.round(seg * 0.75)]} /><Mat {...p} /></mesh>
      {outline > 0 && !real && <mesh material={OUTLINE}><sphereGeometry args={[r + outline, seg, Math.round(seg * 0.75)]} /></mesh>}
      {p.children}
    </group>
  );
};

export const TCyl: React.FC<ToonProps & { r: number; r2?: number; h: number; seg?: number }> = (p) => {
  const real = useLook() === 'real';
  const { r, r2, h, pos, rot, scale, outline = WORLD_INK, seg = 24, cast = true, receive = true } = p;
  const rb = r2 ?? r;
  return (
    <group position={pos} rotation={rot} scale={scale as any}>
      <mesh castShadow={cast} receiveShadow={receive}><cylinderGeometry args={[r, rb, h, seg]} /><Mat {...p} /></mesh>
      {outline > 0 && !real && <mesh material={OUTLINE}><cylinderGeometry args={[r + outline, rb + outline, h + outline * 2, seg]} /></mesh>}
      {p.children}
    </group>
  );
};

export const TTorus: React.FC<ToonProps & { R: number; r: number; arc?: number }> = (p) => {
  const real = useLook() === 'real';
  const { R, r, pos, rot, scale, outline = WORLD_INK, arc = Math.PI * 2, cast = true, receive = true } = p;
  return (
    <group position={pos} rotation={rot} scale={scale as any}>
      <mesh castShadow={cast} receiveShadow={receive}><torusGeometry args={[R, r, 14, 48, arc]} /><Mat {...p} /></mesh>
      {outline > 0 && !real && <mesh material={OUTLINE}><torusGeometry args={[R, r + outline, 14, 48, arc]} /></mesh>}
    </group>
  );
};

/** Rounded "blob" box: a sphere squashed by `size`, used for cushions, rocks, bodies. */
export const TBlob: React.FC<ToonProps & { size: V3 }> = (p) => {
  const real = useLook() === 'real';
  const { size, pos, rot, outline = WORLD_INK, cast = true, receive = true } = p;
  return (
    <group position={pos} rotation={rot}>
      <group scale={size}><mesh castShadow={cast} receiveShadow={receive}><sphereGeometry args={[0.5, 22, 16]} /><Mat {...p} /></mesh></group>
      {outline > 0 && !real && <group scale={[size[0] + outline * 2, size[1] + outline * 2, size[2] + outline * 2]}><mesh material={OUTLINE}><sphereGeometry args={[0.5, 22, 16]} /></mesh></group>}
      {p.children}
    </group>
  );
};

/** Soft contact shadow on the floor. */
export const Shadow: React.FC<{ pos: V3; r: number; sy?: number; opacity?: number }> = ({ pos, r, sy = 0.6, opacity = 0.35 }) => (
  <mesh position={[pos[0], pos[1] + 0.008, pos[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, sy, 1]} renderOrder={1}>
    <circleGeometry args={[r, 28]} />
    <meshBasicMaterial color="#000" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// ── procedural textures ─────────────────────────────────────────────────────
const texCache = new Map<string, THREE.CanvasTexture>();
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export type TexKind = 'planks' | 'tiles' | 'grass' | 'dirt' | 'flesh' | 'circuit' | 'metal' | 'stone' | 'checker' | 'bark' | 'hay' | 'sand' | 'grid' | 'wallpaper' | 'carpet' | 'parquet' | 'marble' | 'fabric' | 'panel' | 'stripes';

export function makeTex(kind: TexKind, a: string, b: string, repeat: [number, number] = [4, 4], seed = 7) {
  const key = `${kind}|${a}|${b}|${repeat}|${seed}`;
  const hit = texCache.get(key); if (hit) return hit;
  const N = 256; const c = document.createElement('canvas'); c.width = c.height = N * 2;
  const g = c.getContext('2d')!; const r = rng(seed);
  g.scale(2, 2);
  g.fillStyle = a; g.fillRect(0, 0, N, N);
  g.strokeStyle = b; g.fillStyle = b;
  switch (kind) {
    case 'planks':
      for (let i = 0; i < 4; i++) { g.globalAlpha = 0.05 + r() * 0.12; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(0, i * 64, N, 64); g.globalAlpha = 1; g.fillStyle = b; }
      for (let i = 0; i < 4; i++) { g.lineWidth = 4; g.strokeRect(-2, i * 64, N + 4, 64); const off = r() * N; g.beginPath(); g.moveTo(off, i * 64); g.lineTo(off, i * 64 + 64); g.stroke(); g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); const y = i * 64 + 14 + k * 16 + r() * 6; g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 160, y - 4, N, y + 2); g.globalAlpha = 0.35; g.stroke(); g.globalAlpha = 1; } }
      break;
    case 'tiles': case 'checker':
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (kind === 'checker' && (i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64); g.lineWidth = 3; g.strokeRect(i * 64, j * 64, 64, 64); }
      break;
    case 'stripes': // vertical candy stripes (popcorn buckets, tents, awnings)
      for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 32, N);
      break;
    case 'grid':
      g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, N); g.moveTo(0, i * 32); g.lineTo(N, i * 32); g.stroke(); }
      break;
    case 'grass': case 'hay':
      for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N; g.globalAlpha = 0.25 + r() * 0.5; g.lineWidth = 1.5 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 6 - r() * 10); g.stroke(); }
      g.globalAlpha = 1; break;
    case 'dirt': case 'sand':
      for (let i = 0; i < 260; i++) { g.globalAlpha = 0.18 + r() * 0.35; g.beginPath(); g.ellipse(r() * N, r() * N, 2 + r() * 7, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1; break;
    case 'stone': { // v1.9: cut-stone blocks (ashlar) — per-block colour variation, mortar, top highlight, grit
      const rows = 4, rh = N / rows;
      for (let row = 0; row < rows; row++) {
        let x = -r() * 60;
        while (x < N) {
          const bw = 52 + r() * 58; const y = row * rh;
          g.globalAlpha = 0.06 + r() * 0.16; g.fillStyle = r() < 0.55 ? '#000' : '#fff'; g.fillRect(x, y, bw, rh);
          g.globalAlpha = 0.18; g.fillStyle = '#fff'; g.fillRect(x + 2, y + 2, bw - 4, 3);
          g.globalAlpha = 0.22; g.fillStyle = '#000'; g.fillRect(x + 2, y + rh - 5, bw - 4, 3);
          g.globalAlpha = 1; g.strokeStyle = b; g.lineWidth = 3; g.strokeRect(x, y, bw, rh);
          if (x + bw > N) { g.strokeRect(x - N, y, bw, rh); }
          x += bw;
        }
      }
      for (let i = 0; i < 900; i++) { g.globalAlpha = 0.08 + r() * 0.12; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2); }
      for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; g.strokeStyle = b; g.lineWidth = 1; g.beginPath(); const cx = r() * N, cy = r() * N; g.moveTo(cx, cy); g.lineTo(cx + (r() - 0.5) * 30, cy + r() * 20); g.lineTo(cx + (r() - 0.5) * 40, cy + r() * 34); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = b; break;
    }
    case 'flesh':
      for (let i = 0; i < 60; i++) { g.globalAlpha = 0.35; g.lineWidth = 3 + r() * 3; g.beginPath(); const x = r() * N, y = r() * N; g.moveTo(x, y); g.bezierCurveTo(x + 30, y + (r() - 0.5) * 40, x + 60, y + (r() - 0.5) * 40, x + 90, y); g.stroke(); }
      for (let i = 0; i < 80; i++) { g.globalAlpha = 0.3; g.beginPath(); g.arc(r() * N, r() * N, 2 + r() * 5, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1; break;
    case 'circuit':
      g.lineWidth = 3;
      for (let i = 0; i < 40; i++) { let x = Math.round(r() * 8) * 32, y = Math.round(r() * 8) * 32; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { if (r() > 0.5) x += (r() > 0.5 ? 1 : -1) * 32; else y += (r() > 0.5 ? 1 : -1) * 32; g.lineTo(x, y); } g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
      break;
    case 'metal':
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.lineWidth = 3; g.strokeRect(i * 64 + 2, j * 64 + 2, 60, 60); for (const [dx, dy] of [[8, 8], [56, 8], [8, 56], [56, 56]]) { g.beginPath(); g.arc(i * 64 + dx, j * 64 + dy, 3, 0, Math.PI * 2); g.fill(); } }
      break;
    case 'wallpaper':
      g.globalAlpha = 0.5; for (let i = 0; i < 8; i++) { g.fillRect(i * 32 + 12, 0, 8, N); }
      g.globalAlpha = 0.35; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(i * 32 + 2, j * 32 + 16, 3, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1; break;
    case 'carpet': case 'fabric':
      for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.08 + r() * 0.12; g.fillRect(r() * N, r() * N, 2, 2); }
      if (kind === 'carpet') { g.globalAlpha = 0.5; g.lineWidth = 6; g.strokeRect(14, 14, N - 28, N - 28); g.lineWidth = 2; g.strokeRect(28, 28, N - 56, N - 56); }
      g.globalAlpha = 1; break;
    case 'parquet':
      for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = i * 32, y = j * 64 + (i % 2) * 32; g.globalAlpha = 0.12 + r() * 0.18; g.fillRect(x, y, 32, 64); g.globalAlpha = 0.7; g.lineWidth = 2; g.strokeRect(x, y, 32, 64); }
      g.globalAlpha = 1; break;
    case 'marble':
      for (let i = 0; i < 14; i++) { g.globalAlpha = 0.2 + r() * 0.25; g.lineWidth = 1 + r() * 2.5; g.beginPath(); let x = r() * N, y = r() * N; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.3) * 60; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
      g.globalAlpha = 0.5; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128);
      g.globalAlpha = 1; break;
    case 'panel':
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.globalAlpha = 0.55; g.lineWidth = 4; g.strokeRect(i * 128 + 14, j * 128 + 14, 100, 100); g.globalAlpha = 0.18; g.fillRect(i * 128 + 18, j * 128 + 18, 92, 46); }
      g.globalAlpha = 1; break;
    case 'bark':
      g.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = r() * N; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 80, x - 10, 170, x + 4, N); g.globalAlpha = 0.6; g.stroke(); } g.globalAlpha = 1; break;
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** Full PBR surface from one procedural texture (rules/threejs_capabilities.md §2): albedo map + bumpMap (grooves, grout, grain)
 *  + roughnessMap (light parts glossier, dark seams and grain rougher), both data maps linear. Cached per texture. */
const surfCache = new Map<string, { map: THREE.Texture; bump: THREE.Texture; rough: THREE.Texture; roughness: number }>();
const GLOSS: Partial<Record<TexKind, number>> = { tiles: 0.32, marble: 0.22, metal: 0.3, parquet: 0.5, planks: 0.6, checker: 0.4, panel: 0.45 };
export function surface(kind: TexKind, a: string, b: string, repeat: [number, number] = [4, 4]) {
  const key = `${kind}|${a}|${b}|${repeat}`;
  const hit = surfCache.get(key); if (hit) return hit;
  const map = makeTex(kind, a, b, repeat), src = map.image as HTMLCanvasElement;
  const derive = (filter: string) => {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d')!; g.filter = filter; g.drawImage(src, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(map.repeat); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
    return t;
  };
  const out = { map, bump: derive('grayscale(1) contrast(1.6)'), rough: derive('grayscale(1) invert(1) contrast(1.3)'), roughness: GLOSS[kind] ?? 0.85 };
  surfCache.set(key, out);
  return out;
}

/** Textured floor plane (y = 0 by default). */
export const Floor: React.FC<{ size?: [number, number]; kind: TexKind; a: string; b: string; repeat?: [number, number]; y?: number; pos?: V3 }> = ({ size = [40, 40], kind, a, b, repeat = [10, 10], y = 0, pos }) => {
  const S = surface(kind, a, b, repeat);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={pos ?? [0, y, 0]} receiveShadow>
      <planeGeometry args={size} />
      <WMat map={S.map} bumpMap={S.bump} bumpScale={1.2} roughnessMap={S.rough} roughness={S.roughness + 0.25} />
    </mesh>
  );
};

/** Textured wall (vertical plane). */
export const Wall: React.FC<{ size: [number, number]; pos: V3; rotY?: number; kind: TexKind; a: string; b: string; repeat?: [number, number] }> = ({ size, pos, rotY = 0, kind, a, b, repeat = [4, 2] }) => {
  const S = surface(kind, a, b, repeat);
  return (
    <mesh position={pos} rotation={[0, rotY, 0]} receiveShadow>
      <planeGeometry args={size} />
      <WMat map={S.map} bumpMap={S.bump} bumpScale={1.0} roughnessMap={S.rough} roughness={S.roughness + 0.3} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Vertical-gradient sky dome (behind a real environment, never alone). */
export const Sky: React.FC<{ top: string; bottom: string; mid?: string; r?: number }> = ({ top, bottom, mid, r = 80 }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top); if (mid) gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [top, bottom, mid]);
  return (
    <mesh>
      <sphereGeometry args={[r, 32, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};

/** Canvas-text texture helper (signs, boards, screens). */
export function useCanvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) {
  const { c, t } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return { c, t };
  }, [w, h]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useMemo(() => { const g = c.getContext('2d')!; g.clearRect(0, 0, w, h); draw(g); t.needsUpdate = true; }, deps);
  return t;
}
