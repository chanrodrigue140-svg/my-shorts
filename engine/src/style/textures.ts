/**
 * textures.ts — painted, semi-realistic surfaces (anime-background style): 1024 px procedural CanvasTextures, each with
 * a matching bump map and roughness map (rules/threejs_capabilities.md §2). Cached; every call with the same args is free.
 *
 *   pbr('wood', { base: '#8A5A3C' })      planks with grain rings, knots, seams, varnish streaks
 *   pbr('fabric', { base: '#B5543C' })    woven threads, slub, soft fading, lint specks
 *   pbr('plaster', { base: '#2E8F86' })   painted wall: soft mottling, roller marks, a dirtier band near the floor, hairline cracks
 *   pbr('tile', { base: '#E6DCC6' })      glazed floor tiles: per-tile tint, grout, chipped edges, glaze sheen
 *   pbr('concrete'), pbr('metal')
 */
import * as THREE from 'three';

export type Surf = 'wood' | 'fabric' | 'plaster' | 'tile' | 'concrete' | 'metal' | 'brick' | 'hollowblock' | 'tin';
export interface PBR { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; roughness: number; bumpScale: number }

const N = 1024;
const cache = new Map<string, PBR>();
function rng(seed: number) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const hex = (c: string, k: number) => { const o = new THREE.Color(c); o.offsetHSL(0, 0, k); return `#${o.getHexString()}`; };

function canvas() { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')!] as const; }
function tex(c: HTMLCanvasElement, repeat: [number, number], color: boolean) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;
}
/** paints the albedo (a) and a height field (h: white = high) and a roughness field (r: white = rough) together */
type Painter = (a: CanvasRenderingContext2D, h: CanvasRenderingContext2D, r: CanvasRenderingContext2D, rnd: () => number, base: string) => void;

const PAINT: Record<Surf, [Painter, number, number]> = {   // painter, base roughness, bump scale
  wood: [(a, h, r, rnd, base) => {
    const planks = 6, pw = N / planks;
    for (let p = 0; p < planks; p++) {
      const x0 = p * pw, tone = (rnd() - 0.5) * 0.12, off = rnd() * N;
      a.fillStyle = hex(base, tone); a.fillRect(x0, 0, pw, N);
      for (let i = 0; i < 70; i++) {   // grain lines, wavy, long
        const x = x0 + rnd() * pw, w = 0.6 + rnd() * 2.2, dark = rnd() < 0.6;
        a.strokeStyle = hex(base, tone + (dark ? -0.08 - rnd() * 0.1 : 0.05)); a.globalAlpha = 0.25 + rnd() * 0.35; a.lineWidth = w;
        a.beginPath(); a.moveTo(x, 0);
        for (let y = 0; y <= N; y += 32) a.lineTo(x + Math.sin((y + off) / (90 + rnd() * 40)) * 5, y);
        a.stroke();
        h.strokeStyle = dark ? '#4a4a4a' : '#909090'; h.globalAlpha = 0.5; h.lineWidth = w; h.beginPath(); h.moveTo(x, 0);
        for (let y = 0; y <= N; y += 32) h.lineTo(x + Math.sin((y + off) / 100) * 5, y); h.stroke();
      }
      for (let k = 0; k < 2; k++) {   // knots
        const kx = x0 + pw * (0.3 + rnd() * 0.4), ky = rnd() * N;
        for (let ring = 6; ring > 0; ring--) { a.globalAlpha = 0.18; a.strokeStyle = hex(base, -0.18); a.lineWidth = 2; a.beginPath(); a.ellipse(kx, ky, ring * 3.5, ring * 8, 0, 0, 7); a.stroke(); }
        a.globalAlpha = 0.6; a.fillStyle = hex(base, -0.25); a.beginPath(); a.ellipse(kx, ky, 4, 9, 0, 0, 7); a.fill();
      }
      a.globalAlpha = 0.12; a.fillStyle = '#fff'; a.fillRect(x0 + pw * 0.15, 0, pw * 0.12, N);   // varnish streak
      a.globalAlpha = 1; a.fillStyle = hex(base, -0.32); a.fillRect(x0, 0, 3, N);              // seam
      h.globalAlpha = 1; h.fillStyle = '#000'; h.fillRect(x0, 0, 4, N); r.fillStyle = '#fff'; r.fillRect(x0, 0, 4, N);
      const ey = rnd() * N; a.fillRect(x0, ey, pw, 2); h.fillRect(x0, ey, pw, 3);              // board end
    }
  }, 0.55, 1.4],
  fabric: [(a, h, r, rnd, base) => {
    a.fillStyle = base; a.fillRect(0, 0, N, N);
    for (let i = 0; i < 40; i++) { a.globalAlpha = 0.08; a.fillStyle = hex(base, (rnd() - 0.5) * 0.2); a.beginPath(); a.ellipse(rnd() * N, rnd() * N, 60 + rnd() * 160, 40 + rnd() * 120, rnd() * 3, 0, 7); a.fill(); }   // soft fading
    for (let y = 0; y < N; y += 4) { a.globalAlpha = 0.18; a.fillStyle = hex(base, y % 8 ? -0.06 : 0.05); a.fillRect(0, y, N, 2); h.globalAlpha = 0.5; h.fillStyle = y % 8 ? '#606060' : '#a0a0a0'; h.fillRect(0, y, N, 2); }
    for (let x = 0; x < N; x += 4) { a.globalAlpha = 0.14; a.fillStyle = hex(base, x % 8 ? 0.05 : -0.05); a.fillRect(x, 0, 2, N); h.globalAlpha = 0.4; h.fillStyle = x % 8 ? '#a0a0a0' : '#606060'; h.fillRect(x, 0, 2, N); }
    for (let i = 0; i < 260; i++) { a.globalAlpha = 0.25; a.fillStyle = hex(base, -0.12); a.fillRect(rnd() * N, rnd() * N, 6 + rnd() * 30, 2); }   // slub threads
    for (let i = 0; i < 400; i++) { a.globalAlpha = 0.35; a.fillStyle = rnd() < 0.5 ? '#fff' : '#222'; a.fillRect(rnd() * N, rnd() * N, 1.5, 1.5); }   // lint
    r.globalAlpha = 0.3; r.fillStyle = '#fff'; r.fillRect(0, 0, N, N);
  }, 0.92, 0.8],
  plaster: [(a, h, r, rnd, base) => {
    a.fillStyle = base; a.fillRect(0, 0, N, N);
    for (let i = 0; i < 120; i++) { a.globalAlpha = 0.06; a.fillStyle = hex(base, (rnd() - 0.5) * 0.14); a.beginPath(); a.ellipse(rnd() * N, rnd() * N, 40 + rnd() * 140, 30 + rnd() * 90, rnd() * 3, 0, 7); a.fill(); }
    for (let i = 0; i < 26; i++) { const y = rnd() * N; a.globalAlpha = 0.05; a.fillStyle = hex(base, 0.06); a.fillRect(0, y, N, 18 + rnd() * 30); }   // roller marks
    const g = a.createLinearGradient(0, N * 0.82, 0, N); g.addColorStop(0, 'rgba(40,25,15,0)'); g.addColorStop(1, 'rgba(40,25,15,0.25)'); a.globalAlpha = 1; a.fillStyle = g; a.fillRect(0, N * 0.82, N, N * 0.18);   // scuffs near the floor
    for (let i = 0; i < 3; i++) {   // hairline cracks
      let x = rnd() * N, y = rnd() * N; a.strokeStyle = hex(base, -0.25); a.globalAlpha = 0.5; a.lineWidth = 1.2; a.beginPath(); a.moveTo(x, y);
      h.strokeStyle = '#000'; h.globalAlpha = 0.8; h.lineWidth = 2; h.beginPath(); h.moveTo(x, y);
      for (let k = 0; k < 9; k++) { x += (rnd() - 0.4) * 40; y += 12 + rnd() * 24; a.lineTo(x, y); h.lineTo(x, y); }
      a.stroke(); h.stroke();
    }
    for (let i = 0; i < 9000; i++) { h.globalAlpha = 0.25; h.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; h.fillRect(rnd() * N, rnd() * N, 2, 2); }   // orange-peel grain
  }, 0.88, 0.7],
  tile: [(a, h, r, rnd, base) => {
    const n = 4, s = N / n;
    a.fillStyle = hex(base, -0.25); a.fillRect(0, 0, N, N); h.fillStyle = '#000'; h.fillRect(0, 0, N, N); r.fillStyle = '#fff'; r.fillRect(0, 0, N, N);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * s + 5, y = j * s + 5, w = s - 10;
      a.globalAlpha = 1; a.fillStyle = hex(base, (rnd() - 0.5) * 0.06); a.fillRect(x, y, w, w);
      for (let k = 0; k < 6; k++) { a.globalAlpha = 0.08; a.fillStyle = hex(base, (rnd() - 0.5) * 0.2); a.beginPath(); a.ellipse(x + rnd() * w, y + rnd() * w, 20 + rnd() * 60, 10 + rnd() * 40, rnd() * 3, 0, 7); a.fill(); }
      const gl = a.createLinearGradient(x, y, x + w, y + w); gl.addColorStop(0, 'rgba(255,255,255,0.18)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); a.globalAlpha = 1; a.fillStyle = gl; a.fillRect(x, y, w, w);   // glaze sheen
      h.globalAlpha = 1; h.fillStyle = '#c8c8c8'; h.fillRect(x, y, w, w); r.globalAlpha = 1; r.fillStyle = '#303030'; r.fillRect(x, y, w, w);
      if (rnd() < 0.35) { a.fillStyle = hex(base, -0.2); a.beginPath(); a.arc(x + (rnd() < 0.5 ? 0 : w), y + (rnd() < 0.5 ? 0 : w), 6 + rnd() * 6, 0, 7); a.fill(); }   // chipped corner
    }
  }, 0.3, 1.6],
  concrete: [(a, h, r, rnd, base) => {
    a.fillStyle = base; a.fillRect(0, 0, N, N);
    for (let i = 0; i < 160; i++) { a.globalAlpha = 0.07; a.fillStyle = hex(base, (rnd() - 0.5) * 0.2); a.beginPath(); a.ellipse(rnd() * N, rnd() * N, 30 + rnd() * 120, 20 + rnd() * 90, rnd() * 3, 0, 7); a.fill(); }
    for (let i = 0; i < 14000; i++) { const d = rnd() < 0.5; a.globalAlpha = 0.18; a.fillStyle = d ? '#000' : '#fff'; const x = rnd() * N, y = rnd() * N; a.fillRect(x, y, 2, 2); h.globalAlpha = 0.4; h.fillStyle = d ? '#000' : '#fff'; h.fillRect(x, y, 2, 2); }
    a.globalAlpha = 0.6; a.strokeStyle = hex(base, -0.2); a.lineWidth = 3; a.beginPath(); a.moveTo(0, N / 2); a.lineTo(N, N / 2); a.moveTo(N / 2, 0); a.lineTo(N / 2, N); a.stroke();
    h.globalAlpha = 1; h.strokeStyle = '#000'; h.lineWidth = 4; h.beginPath(); h.moveTo(0, N / 2); h.lineTo(N, N / 2); h.moveTo(N / 2, 0); h.lineTo(N / 2, N); h.stroke();
  }, 0.9, 1.0],
  brick: [(a, h, r, rnd, base) => {   // running-bond bricks: per-brick tint, recessed mortar, chipped corners, soot and moss near the base
    const bh = N / 14, bw = N / 5;
    a.fillStyle = '#B8AE9C'; a.fillRect(0, 0, N, N); h.fillStyle = '#202020'; h.fillRect(0, 0, N, N); r.fillStyle = '#FFF'; r.fillRect(0, 0, N, N);
    for (let row = 0; row < 14; row++) for (let c = -1; c < 6; c++) {
      const x = c * bw + (row % 2) * bw / 2 + 4, y = row * bh + 4, w = bw - 8, hh = bh - 8;
      a.fillStyle = hex(base, (rnd() - 0.5) * 0.16); a.fillRect(x, y, w, hh);
      for (let k = 0; k < 8; k++) { a.globalAlpha = 0.18; a.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; a.fillRect(x + rnd() * w, y + rnd() * hh, 3 + rnd() * 8, 2 + rnd() * 4); }
      a.globalAlpha = 1; h.fillStyle = '#B4B4B4'; h.fillRect(x, y, w, hh); r.fillStyle = '#9A9A9A'; r.fillRect(x, y, w, hh);
      if (rnd() < 0.2) { a.fillStyle = hex(base, -0.25); a.beginPath(); a.arc(x + (rnd() < 0.5 ? 0 : w), y + (rnd() < 0.5 ? 0 : hh), 5 + rnd() * 6, 0, 7); a.fill(); }
    }
    const g = a.createLinearGradient(0, N * 0.75, 0, N); g.addColorStop(0, 'rgba(40,50,20,0)'); g.addColorStop(1, 'rgba(40,60,20,0.35)'); a.fillStyle = g; a.fillRect(0, N * 0.75, N, N * 0.25);
  }, 0.85, 1.8],
  hollowblock: [(a, h, r, rnd, base) => {   // Filipino CHB wall: big grey blocks, thick mortar, rough faces, rust and water streaks
    const bh = N / 5, bw = N / 2.5;
    a.fillStyle = '#7E7A72'; a.fillRect(0, 0, N, N); h.fillStyle = '#1A1A1A'; h.fillRect(0, 0, N, N);
    for (let row = 0; row < 5; row++) for (let c = -1; c < 4; c++) {
      const x = c * bw + (row % 2) * bw / 2 + 6, y = row * bh + 6, w = bw - 12, hh = bh - 12;
      a.fillStyle = hex(base, (rnd() - 0.5) * 0.12); a.fillRect(x, y, w, hh); h.fillStyle = '#A8A8A8'; h.fillRect(x, y, w, hh);
      for (let k = 0; k < 220; k++) { const d = rnd() < 0.5; a.globalAlpha = 0.22; a.fillStyle = d ? '#000' : '#fff'; const px = x + rnd() * w, py = y + rnd() * hh; a.fillRect(px, py, 2, 2); h.globalAlpha = 0.6; h.fillStyle = d ? '#606060' : '#D0D0D0'; h.fillRect(px, py, 3, 3); }
      a.globalAlpha = 1; h.globalAlpha = 1;
    }
    for (let i = 0; i < 9; i++) { const x = rnd() * N, w = 6 + rnd() * 14; const g = a.createLinearGradient(0, 0, 0, N); g.addColorStop(0, 'rgba(120,70,30,0.35)'); g.addColorStop(1, 'rgba(120,70,30,0)'); a.fillStyle = g; a.fillRect(x, rnd() * N * 0.4, w, N * 0.5); }
    r.fillStyle = '#FFF'; r.fillRect(0, 0, N, N);
  }, 0.95, 2.0],
  tin: [(a, h, r, rnd, base) => {   // corrugated tin roof: ridges, rust patches, paint wear
    a.fillStyle = base; a.fillRect(0, 0, N, N);
    for (let x = 0; x < N; x += 32) { const g = a.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, hex(base, -0.12)); g.addColorStop(0.5, hex(base, 0.12)); g.addColorStop(1, hex(base, -0.12)); a.fillStyle = g; a.fillRect(x, 0, 32, N);
      const hg = h.createLinearGradient(x, 0, x + 32, 0); hg.addColorStop(0, '#303030'); hg.addColorStop(0.5, '#E0E0E0'); hg.addColorStop(1, '#303030'); h.fillStyle = hg; h.fillRect(x, 0, 32, N); }
    for (let i = 0; i < 26; i++) { a.globalAlpha = 0.35; a.fillStyle = '#8A4A22'; a.beginPath(); a.ellipse(rnd() * N, rnd() * N, 10 + rnd() * 50, 6 + rnd() * 26, 0, 0, 7); a.fill(); r.globalAlpha = 0.6; r.fillStyle = '#FFF'; r.fillRect(rnd() * N, rnd() * N, 40, 30); }
    a.globalAlpha = 1; r.globalAlpha = 1;
    for (let y = 0; y < N; y += N / 4) { a.fillStyle = 'rgba(0,0,0,0.35)'; a.fillRect(0, y, N, 3); }
  }, 0.4, 1.6],
  metal: [(a, h, r, rnd, base) => {
    a.fillStyle = base; a.fillRect(0, 0, N, N);
    for (let i = 0; i < 1400; i++) { a.globalAlpha = 0.06; a.fillStyle = rnd() < 0.5 ? '#fff' : '#000'; a.fillRect(0, rnd() * N, N, 1); }   // brushed
    for (let i = 0; i < 30; i++) { a.globalAlpha = 0.15; a.fillStyle = '#5a3a20'; a.beginPath(); a.ellipse(rnd() * N, rnd() * N, 6 + rnd() * 30, 4 + rnd() * 16, rnd() * 3, 0, 7); a.fill(); r.globalAlpha = 0.5; r.fillStyle = '#fff'; r.fillRect(rnd() * N, rnd() * N, 20, 20); }   // rust specks
  }, 0.35, 0.4],
};

export function pbr(kind: Surf, o: { base?: string; repeat?: [number, number]; seed?: number } = {}): PBR {
  const base = o.base ?? { wood: '#8A5A3C', fabric: '#B5543C', plaster: '#2E8F86', tile: '#E6DCC6', concrete: '#9A968E', metal: '#8C8C90', brick: '#A8563A', hollowblock: '#8E8A82', tin: '#9A9EA4' }[kind];
  const repeat = o.repeat ?? [1, 1], seed = o.seed ?? 7, key = `${kind}|${base}|${repeat}|${seed}`;
  const hit = cache.get(key); if (hit) return hit;
  const [ca, a] = canvas(), [ch, h] = canvas(), [cr, r] = canvas();
  h.fillStyle = '#808080'; h.fillRect(0, 0, N, N); r.fillStyle = '#808080'; r.fillRect(0, 0, N, N);
  const [paint, roughness, bumpScale] = PAINT[kind];
  paint(a, h, r, rng(seed), base);
  a.globalAlpha = h.globalAlpha = r.globalAlpha = 1;
  const out: PBR = { map: tex(ca, repeat, true), bumpMap: tex(ch, repeat, false), roughnessMap: tex(cr, repeat, false), roughness, bumpScale };
  cache.set(key, out);
  return out;
}
