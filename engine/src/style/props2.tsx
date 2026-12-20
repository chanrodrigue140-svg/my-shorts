/**
 * props2.tsx — more multi-part props (rules/threejs_environment_master.md §4):
 * Monitor (a live editing-app screen), DeskChair, RingLight, LedStrip, Bed, BookShelf (bound books with printed spines), Poster,
 * Rice/plate/bowl/pot/pitcher table setting (Lathe) with steam, HangingLamp (Tube cord + Lathe shade), WoodChair,
 * MarketStall (frame + striped tarpaulin + crates of fruit as InstancedMesh + price signs), Banderitas (Tube string + flags).
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { roundedBox } from './roundedBox';
import { useCanvasTex } from './toon';
import { continueRender, delayRender, staticFile } from 'remotion';
import { Glow } from './kit';
import { PMat, Edges } from './furniture';
import { PC } from '../film/quality';

type V3 = [number, number, number];
const rb = (w: number, h: number, d: number, r: number) => roundedBox(w, h, d, 3, Math.min(r, Math.min(w, h, d) * 0.49));
const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const M: React.FC<{ geo: THREE.BufferGeometry; pos?: V3; rot?: V3; edges?: boolean; children: React.ReactNode }> = ({ geo, pos, rot, edges = true, children }) => (
  <group position={pos} rotation={rot}><mesh geometry={geo} castShadow receiveShadow>{children}</mesh>{edges && <Edges geo={geo} />}</group>
);

/** images from engine/public, loaded once (the render waits for them) */
const imgCache = new Map<string, HTMLImageElement>();
/** load images before the 3D canvas mounts (FilmView calls this for a film's `preload`), so screens can draw them on frame one */
export function preloadImages(srcs: string[], onDone: () => void) {
  let left = srcs.length; if (!left) { onDone(); return; }
  const done = () => { if (--left === 0) onDone(); };
  srcs.forEach((s) => { let im = imgCache.get(s); if (im && im.complete) { done(); return; } if (!im) { im = new Image(); im.src = staticFile(s); imgCache.set(s, im); } im.addEventListener('load', done); im.addEventListener('error', done); });
}
function useImages(srcs?: string[]) {
  const [, setTick] = React.useState(0);   // re-render (and redraw the screen) once the images have arrived
  return useMemo(() => {
    if (!srcs?.length) return [];
    const h = delayRender('monitor clip'); let left = srcs.length;
    const done = () => { if (--left === 0) { setTick((t) => t + 1); continueRender(h); } };
    return srcs.map((s) => { let im = imgCache.get(s); if (!im) { im = new Image(); im.onload = done; im.onerror = done; im.src = staticFile(s); imgCache.set(s, im); } else if (im.complete) done(); else im.addEventListener('load', done); return im; });
  }, [srcs?.join()]);
}

/** a PC monitor showing a video editor: a timeline with a moving play head, and in the viewer either a drawn cartoon frame or a real
 *  vertical clip (`clip`: frame images in engine/public, played at `clipStep` film frames per image); faces +z */
export const Monitor: React.FC<{ pos: V3; f: number; rotY?: number; w?: number; clip?: string[]; clipStep?: number }> = ({ pos, f, rotY = 0, w = 0.62, clip, clipStep = 2 }) => {
  const h = w * 0.58;
  const imgs = useImages(clip);
  const cur = imgs.length ? imgs[Math.floor(f / clipStep) % imgs.length] : null;
  const tex = useCanvasTex(1024, 594, (g0) => {
    const g = g0; g.save(); g.scale(1024 / 640, 594 / 372);
    g.fillStyle = '#16161E'; g.fillRect(0, 0, 640, 372);
    g.fillStyle = '#23232E'; g.fillRect(0, 0, 640, 26); g.fillStyle = '#E8463C'; g.fillRect(10, 8, 10, 10); g.fillStyle = '#F2C230'; g.fillRect(26, 8, 10, 10); g.fillStyle = '#3DDC84'; g.fillRect(42, 8, 10, 10);
    const vg = g.createLinearGradient(170, 40, 470, 220); vg.addColorStop(0, '#3E8C84'); vg.addColorStop(1, '#F0A860'); g.fillStyle = vg; g.fillRect(170, 40, 300, 170);   // viewer
    g.fillStyle = '#C68A5E'; g.beginPath(); g.arc(290, 120, 26, 0, 7); g.fill(); g.fillStyle = '#2E9C8E'; g.beginPath(); g.ellipse(290, 185, 30, 40, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#A8714A'; g.beginPath(); g.arc(360, 125, 22, 0, 7); g.fill(); g.fillStyle = '#D8463C'; g.beginPath(); g.ellipse(360, 185, 24, 36, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#20202A'; g.fillRect(0, 230, 640, 142);
    const cols = ['#6C8CF0', '#F08A2C', '#3DDC84', '#D63C8C'];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { g.fillStyle = cols[r]; g.globalAlpha = 0.85; g.fillRect(20 + k * 104 + (r % 2) * 30, 245 + r * 30, 70 + ((k + r) % 3) * 20, 22); }
    g.globalAlpha = 1; const ph = 20 + ((f * 2.2) % 600); g.fillStyle = '#FF4040'; g.fillRect(ph, 234, 3, 136);
    if (cur && cur.complete && cur.naturalWidth) {   // a believable editing app (generic, no brand): bin · preview · inspector · timeline
      const ok = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;
      const T = (x: number, y: number, t: string, c = '#C8CCD8', px = 9, w = 600) => { g.fillStyle = c; g.font = `600 ${px}px sans-serif`; g.fillText(t, x, y, w); };
      g.fillStyle = '#1B1C22'; g.fillRect(0, 0, 640, 372);
      g.fillStyle = '#26272F'; g.fillRect(0, 0, 640, 16); ['File', 'Edit', 'Clip', 'Sequence', 'Effects', 'Window', 'Help'].forEach((m, k) => T(8 + k * 46, 11, m, '#AEB2C0', 8));
      T(470, 11, 'Ang kwento ko — Part 1.proj', '#7E8496', 8);
      // media bin
      g.fillStyle = '#202128'; g.fillRect(4, 20, 150, 196); T(10, 31, 'PROJECT  ·  Media', '#E8E8EE', 8);
      for (let k = 0; k < 6; k++) { const im = imgs[(k * 9) % imgs.length], x = 10 + (k % 2) * 72, y = 38 + Math.floor(k / 2) * 58; g.fillStyle = '#111'; g.fillRect(x, y, 66, 44); if (ok(im)) { const sc = 44 / im.naturalHeight; g.drawImage(im, x + 33 - im.naturalWidth * sc / 2, y, im.naturalWidth * sc, 44); } T(x, y + 52, `shot_0${k + 1}.mp4`, '#9AA0B0', 7); }
      // preview
      g.fillStyle = '#0E0F13'; g.fillRect(158, 20, 300, 196);
      { const vh = 164, vw = vh * cur.naturalWidth / cur.naturalHeight; g.drawImage(cur, 308 - vw / 2, 24, vw, vh); }
      g.fillStyle = '#26272F'; g.fillRect(158, 192, 300, 24);
      T(166, 207, `00:00:0${Math.floor((f / 30) % 10)}:${String(f % 30).padStart(2, '0')}`, '#4FD1FF', 9); T(296, 208, '⏮   ▶   ⏭', '#E8E8EE', 10); T(400, 207, '1080 × 1920', '#7E8496', 8);
      // inspector
      g.fillStyle = '#202128'; g.fillRect(462, 20, 174, 196); T(468, 31, 'INSPECTOR', '#E8E8EE', 8);
      [['Position', '540 , 960'], ['Scale', '100 %'], ['Rotation', '0.0°'], ['Opacity', '100 %'], ['Speed', '1.00×'], ['Volume', '0.0 dB']].forEach(([a, b], k) => { T(468, 50 + k * 26, a, '#AEB2C0', 8); g.fillStyle = '#33343E'; g.fillRect(530, 42 + k * 26, 98, 12); g.fillStyle = '#4F8CFF'; g.fillRect(530, 42 + k * 26, 30 + (k * 13) % 60, 12); T(534, 51 + k * 26, b, '#FFFFFF', 7); });
      // timeline
      g.fillStyle = '#17181D'; g.fillRect(0, 220, 640, 152);
      g.fillStyle = '#26272F'; g.fillRect(0, 220, 640, 14); for (let k = 0; k < 13; k++) T(40 + k * 48, 230, `00:${String(k * 2).padStart(2, '0')}`, '#7E8496', 7);
      ['V2', 'V1', 'A1', 'C1'].forEach((t, k) => { g.fillStyle = '#202128'; g.fillRect(0, 238 + k * 32, 34, 28); T(10, 256 + k * 32, t, '#AEB2C0', 8); });
      for (let k = 0; k < 9; k++) { const im = imgs[(k * 6) % imgs.length], x = 38 + k * 66; g.fillStyle = '#2E5FA8'; g.fillRect(x, 270, 64, 28); if (ok(im)) { const sc = 28 / im.naturalHeight; for (let q = 0; q < 3; q++) g.drawImage(im, x + q * 21, 270, im.naturalWidth * sc, 28); } g.strokeStyle = '#0E0F13'; g.lineWidth = 1.5; g.strokeRect(x, 270, 64, 28); }
      for (let k = 0; k < 4; k++) { g.fillStyle = '#7A4FD6'; g.fillRect(60 + k * 150, 240, 90, 26); T(64 + k * 150, 256, ['Title', 'Zoom in', 'Sticker', 'Glow'][k], '#FFF', 7); }
      g.fillStyle = '#1E6B4A'; g.fillRect(38, 302, 594, 28); g.strokeStyle = '#3DDC84'; g.lineWidth = 1; g.beginPath();
      for (let x = 38; x < 632; x += 2) { const a = 4 + Math.abs(Math.sin(x * 0.21) * Math.sin(x * 0.037)) * 11; g.moveTo(x, 316 - a); g.lineTo(x, 316 + a); } g.stroke();
      ['Zero views.', 'Tapos…', 'isang libo.', 'Walumpung libo.', 'Isang milyon!'].forEach((c, k) => { g.fillStyle = '#C8902E'; g.fillRect(40 + k * 118, 334, 112, 26); T(46 + k * 118, 350, c, '#1B1C22', 8); });
      const ph = 38 + ((f * 2) % 594); g.fillStyle = '#FF3B3B'; g.fillRect(ph, 222, 2, 146); g.beginPath(); g.moveTo(ph - 5, 222); g.lineTo(ph + 7, 222); g.lineTo(ph + 1, 230); g.fill();
    }
    g.restore();
  }, [Math.floor(f / 2), cur?.src, cur?.complete]);
  const g = useMemo(() => ({ frame: rb(w + 0.04, h + 0.04, 0.03, 0.01), neck: new THREE.CylinderGeometry(0.02, 0.025, 0.22, 10), base: rb(0.24, 0.018, 0.16, 0.008) }), [w, h]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <M geo={g.frame} pos={[0, 0.22 + h / 2, 0]}><meshStandardMaterial color="#111" roughness={0.35} metalness={0.4} /></M>
      <mesh position={[0, 0.22 + h / 2, 0.016]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <M geo={g.neck} pos={[0, 0.11, -0.03]} edges={false}><meshStandardMaterial color="#2A2A2E" metalness={0.7} roughness={0.3} /></M>
      <M geo={g.base} pos={[0, 0.009, -0.02]}><meshStandardMaterial color="#2A2A2E" metalness={0.7} roughness={0.3} /></M>
      <pointLight position={[0, 0.3 + h / 2, 0.35]} color="#9FB4FF" intensity={1.2} distance={1.8} />
    </group>
  );
};

/** an office/gaming chair: seat, curved back, armrests, a gas lift and a five-star base on wheels; faces +z */
export const DeskChair: React.FC<{ pos: V3; rotY?: number; color?: string; seatH?: number }> = ({ pos, rotY = 0, color = '#2E2E3A', seatH = 0.48 }) => {
  const dy = seatH - 0.48;
  const g = useMemo(() => ({ seat: rb(0.5, 0.1, 0.48, 0.05), back: rb(0.46, 0.62, 0.08, 0.06), arm: rb(0.05, 0.04, 0.3, 0.015), armPost: rb(0.03, 0.18, 0.05, 0.01), bar: rb(0.12, 0.3, 0.02, 0.008), post: new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10), leg: rb(0.3, 0.03, 0.05, 0.012), wheel: new THREE.SphereGeometry(0.03, 10, 8) }), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <M geo={g.seat} pos={[0, 0.48 + dy, 0]}><PMat kind="fabric" base={color} /></M>
      <M geo={g.back} pos={[0, 0.86 + dy, -0.24]} rot={[-0.12, 0, 0]}><PMat kind="fabric" base={color} seed={3} /></M>
      {[-1, 1].map((k) => <M key={k} geo={g.arm} pos={[k * 0.25, 0.66 + dy, 0]}><meshStandardMaterial color="#1A1A1E" roughness={0.5} /></M>)}
      {[-1, 1].map((k) => <M key={`p${k}`} geo={g.armPost} pos={[k * 0.25, 0.57 + dy, 0]}><meshStandardMaterial color="#1A1A1E" roughness={0.5} /></M>)}
      <M geo={g.bar} pos={[0, 0.58 + dy, -0.255]}><meshStandardMaterial color="#1A1A1E" roughness={0.5} /></M>
      <mesh geometry={g.post} position={[0, 0.28 + dy / 2, 0]} scale={[1, 1 + dy / 0.36, 1]} castShadow><meshStandardMaterial color="#888" metalness={0.8} roughness={0.25} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}><M geo={g.leg} pos={[0.15, 0.08, 0]}><meshStandardMaterial color="#1A1A1E" roughness={0.4} /></M><mesh geometry={g.wheel} position={[0.29, 0.03, 0]}><meshStandardMaterial color="#111" /></mesh></group>)}
    </group>
  );
};

/** a ring light on a tripod: an emissive torus that lights the face softly; faces +z */
export const RingLight: React.FC<{ pos: V3; rotY?: number; on?: boolean }> = ({ pos, rotY = 0, on = true }) => {
  const g = useMemo(() => ({ ring: new THREE.TorusGeometry(0.2, 0.025, 12, 48), pole: new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), leg: new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6) }), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={g.ring} position={[0, 1.6, 0]}><meshStandardMaterial color="#FFFFFF" emissive={on ? '#FFF4E8' : '#000'} emissiveIntensity={on ? 2.2 : 0} /></mesh>
      <mesh geometry={g.pole} position={[0, 0.8, 0]}><meshStandardMaterial color="#222" metalness={0.6} roughness={0.4} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} geometry={g.leg} position={[Math.sin(i * 2.1) * 0.15, 0.2, Math.cos(i * 2.1) * 0.15]} rotation={[Math.cos(i * 2.1) * 0.6, 0, -Math.sin(i * 2.1) * 0.6]}><meshStandardMaterial color="#222" /></mesh>)}
      {on && <><pointLight position={[0, 1.6, 0.3]} color="#FFF0E0" intensity={2.5} distance={3} /><Glow pos={[0, 1.6, 0.05]} size={0.7} color="#FFF4E8" opacity={0.35} /></>}
    </group>
  );
};

/** an LED strip along a line (under a shelf, behind a desk, along the ceiling): a glowing tube that slowly shifts hue */
export const LedStrip: React.FC<{ from: V3; to: V3; f: number; hue?: number }> = ({ from, to, f, hue = 0.75 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...from), new THREE.Vector3(...to)), 8, 0.012, 6), [from.join(), to.join()]);
  const c = new THREE.Color().setHSL((hue + Math.sin(f / 90) * 0.05) % 1, 0.9, 0.6);
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return (
    <>
      <mesh geometry={geo}><meshBasicMaterial color={c} toneMapped={false} /></mesh>
      <pointLight position={mid} color={c} intensity={2.2} distance={2.6} />
    </>
  );
};

/** a bed: frame, mattress, a rumpled blanket, two pillows; head against -z */
export const Bed: React.FC<{ pos: V3; rotY?: number; blanket?: string; w?: number }> = ({ pos, rotY = 0, blanket = '#3C6FD6', w = 1.2 }) => {
  // a patchwork quilt in shades of the blanket colour: plain, dotted, striped and checked patches with stitched seams
  const quilt = useCanvasTex(1024, 1024, (c) => {
    const sh = (h: number, l: number) => '#' + new THREE.Color(blanket).offsetHSL(h, -0.05, l).getHexString(), cols = [sh(0, 0), sh(0.04, 0.12), sh(-0.05, -0.08), '#EFE6D2', sh(0.08, 0.04)], S = 128;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const i = (x * 3 + y * 5 + ((x * y) % 3)) % 5, X = x * S, Y = y * S, ink = i === 3 ? cols[0] : '#EFE6D2'; c.fillStyle = cols[i]; c.fillRect(X, Y, S, S); c.fillStyle = ink; c.globalAlpha = 0.55;
      const p = (x + y * 3) % 4;
      if (p === 1) for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(X + 24 + (k % 3) * 40, Y + 24 + Math.floor(k / 3) * 40, 8, 0, 7); c.fill(); }
      if (p === 2) for (let k = 0; k < 4; k++) c.fillRect(X + 14 + k * 30, Y, 9, S);
      if (p === 3) for (let k = 0; k < 8; k++) c.fillRect(X + (k % 4) * 32, Y + (Math.floor(k / 4) * 64) + (k % 2) * 32, 32, 32);
      c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.setLineDash([12, 9]); c.strokeRect(X + 8, Y + 8, S - 16, S - 16); c.setLineDash([]); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4; c.strokeRect(X, Y, S, S);
    }
  }, [blanket]);
  const g = useMemo(() => {
    const bl = new THREE.PlaneGeometry(w + 0.1, 1.56, 32, 32), p = bl.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 9) * 0.02 + Math.sin(y * 7 + x * 3) * 0.025 - Math.max(0, Math.abs(x) - w / 2) * 3.2 - Math.max(0, -y - 0.725) * 3); }   // lies over the mattress, falls over both sides and the foot
    bl.computeVertexNormals();
    return { frame: rb(w + 0.1, 0.3, 2.05, 0.03), head: rb(w + 0.1, 0.7, 0.08, 0.03), mat: rb(w, 0.2, 1.95, 0.08), pil: rb(0.45, 0.12, 0.3, 0.06), bl };
  }, [w]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <M geo={g.frame} pos={[0, 0.15, 0]}><PMat kind="wood" base="#6A4028" /></M>
      <M geo={g.head} pos={[0, 0.55, -1.0]}><PMat kind="wood" base="#6A4028" seed={4} /></M>
      <M geo={g.mat} pos={[0, 0.4, 0]} edges={false}><meshStandardMaterial color="#F2EEE6" roughness={0.9} /></M>
      {[-1, 1].map((k) => <M key={k} geo={g.pil} pos={[k * w * 0.24, 0.56, -0.78]} rot={[0.15, 0, 0]} edges={false}><PMat kind="fabric" base="#F6F2EA" /></M>)}
      <mesh geometry={g.bl} position={[0, 0.55, 0.25]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><meshPhysicalMaterial map={quilt} roughness={0.92} sheen={0.6} sheenColor={blanket} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** a wall shelf of books (InstancedMesh), each book its own colour, height and tilt; faces +z */
/** one drawing for every book: cell 0 = page edges, the rest = cloth and paper spines with bands and a title */
const TITLES = ['ATLAS', 'STORIES', 'THE SEA', 'RECIPES', 'HISTORY', 'GARDEN', 'SCIENCE', 'POEMS', 'MYSTERY', 'TRAVEL', 'MUSIC', 'LETTERS', 'THE STARS', 'ANIMALS', 'OLD TALES', 'HOME'];
const COVERS = ['#A8322C', '#2F5F8F', '#E0B040', '#3F7248', '#6E4A86', '#E6DCC2', '#2B2E3A', '#C8743A', '#1F6E6A', '#8A4A32', '#C98A94', '#4A5568', '#B8463A', '#7A8A4A', '#5A2E36', '#D8C49A'];
let bookTex: THREE.CanvasTexture | null = null;
function bookAtlas() {
  if (bookTex) return bookTex;
  const cv = document.createElement('canvas'); cv.width = 17 * 120; cv.height = 640; const g = cv.getContext('2d')!;
  g.fillStyle = '#F1E7CF'; g.fillRect(0, 0, 120, 640); for (let i = 0; i < 40; i++) { g.fillStyle = i % 3 ? 'rgba(150,120,80,0.22)' : 'rgba(110,80,50,0.4)'; g.fillRect(i * 3, 0, 1, 640); }
  COVERS.forEach((c, i) => {
    const x = (i + 1) * 120, light = new THREE.Color(c).getHSL({ h: 0, s: 0, l: 0 }).l > 0.45, gold = light ? '#4A2E22' : '#EBCB78', k = i % 4;
    g.save(); g.beginPath(); g.rect(x, 0, 120, 640); g.clip(); g.fillStyle = c; g.fillRect(x, 0, 120, 640);
    for (let j = 0; j < 320; j++) { g.fillStyle = j % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(x + (j * 37) % 120, (j * 211) % 640, 2, 14); }   // cloth weave
    g.fillStyle = gold;
    if (k === 0) for (const y of [40, 54, 572, 586]) g.fillRect(x, y, 120, 6);                                  // double gold lines
    if (k === 1) { g.fillStyle = light ? '#A8322C' : '#F1E7CF'; g.fillRect(x, 150, 120, 340); }                   // a paper label
    if (k === 2) for (const y of [90, 200, 440, 550]) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, y + 12, 120, 6); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x, y, 120, 12); }   // raised bands
    if (k === 3) { g.fillRect(x, 0, 120, 60); g.fillRect(x, 580, 120, 60); }                                      // coloured ends
    g.save(); g.translate(x + 60, 320); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k === 1 ? (light ? '#F1E7CF' : '#2B2320') : gold;
    g.font = `900 66px ${k % 2 ? 'Nunito, sans-serif' : 'Georgia, serif'}`; g.fillText(TITLES[i], 0, 4, k === 2 ? 220 : 310); g.restore();
    g.fillStyle = gold; g.beginPath(); g.arc(x + 60, k === 2 ? 600 : 530, k === 1 ? 0 : 13, 0, 7); g.fill();        // the publisher's mark
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, 0, 5, 640); g.fillRect(x + 115, 0, 5, 640); g.restore();        // the hinge
  });
  bookTex = new THREE.CanvasTexture(cv); bookTex.colorSpace = THREE.SRGBColorSpace; bookTex.anisotropy = 8; return bookTex;
}
/** one book standing on y = 0, its left side at x = 0, the rounded spine to the front */
function bookGeo(cover: number, w: number, h: number, d: number) {
  const N = 17, cell = (g: THREE.BufferGeometry, i: number, plain: boolean) => { const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + (plain ? 0.5 : 0.02 + uv.getX(k) * 0.96)) / N, plain ? 0.22 : uv.getY(k)); return g; };
  const t = 0.0025, box = (bw: number, bh: number, bd: number, x: number, y: number, z: number) => new THREE.BoxGeometry(bw, bh, bd).translate(x, y, z);
  const spine = new THREE.CylinderGeometry(w / 2, w / 2, h, 10, 1, false, -Math.PI / 2, Math.PI), n = spine.attributes.normal, side = 22;   // the first 22 points are the curved side, the rest its two caps
  cell(spine, cover + 1, false); for (let k = side; k < n.count; k++) spine.attributes.uv.setXY(k, (cover + 1.5) / N, 0.22);
  spine.scale(1, 1, 0.4).translate(w / 2, h / 2, d / 2 - 0.004);
  return mergeGeometries([cell(box(w - 2 * t, h - 0.008, d - 0.008, w / 2, h / 2, 0), 0, false), cell(box(t, h, d, t / 2, h / 2, 0), cover + 1, true), cell(box(t, h, d, w - t / 2, h / 2, 0), cover + 1, true), spine])!;
}

export const BookShelf: React.FC<{ pos: V3; rotY?: number; w?: number; rows?: number }> = ({ pos, rotY = 0, w = 1.0, rows = 2 }) => {
  const g = useMemo(() => {
    let s = 5; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280), books: THREE.BufferGeometry[] = [];
    let last = 3; const pick = () => (last = (last + 7) % COVERS.length);   // every cover once before one comes back
    for (let row = 0; row < rows; row++) {
      const y = row * 0.32 + 0.015, end = w / 2 - 0.02, flatAt = -w / 2 + w * (row % 2 ? 0.12 : 0.6); let x = -w / 2 + 0.02, flat = false;
      while (x < end - 0.03) {
        if (!flat && x >= flatAt && x + 0.22 < end) {   // a little pile lying down, the next book leans on it or stands free
          let py = y; for (let k = 0; k < 3; k++) { const t = 0.028 + r() * 0.016, len = 0.2 - k * 0.012, b = bookGeo(pick(), t, len, 0.15); b.rotateZ(Math.PI / 2).translate(x + 0.105 + len / 2 + (r() - 0.5) * 0.008, py, 0.015 + (r() - 0.5) * 0.015); books.push(b); py += t; }
          x += 0.215; flat = true; continue;
        }
        const bw = Math.min(0.024 + r() * 0.026, end - x), bh = 0.175 + r() * 0.07, d = 0.14 + r() * 0.035, b = bookGeo(pick(), bw, bh, d), z = 0.095 - d / 2 - r() * 0.012;
        const lean = r() < 0.14 && x > -w / 2 + 0.1 && x + 0.1 < end ? 0.16 : 0, gap = lean ? Math.sin(lean) * bh : 0;   // the foot stands away by what the top leans over
        if (lean) b.rotateZ(lean); books.push(b.translate(x + gap, y, z)); x += gap + bw + 0.0015;
      }
    }
    const brace = new THREE.Shape(); brace.moveTo(0, 0); brace.lineTo(0.19, 0); brace.quadraticCurveTo(0.03, -0.02, 0.015, -0.11); brace.lineTo(0, -0.11); brace.closePath();
    return { plank: rb(w, 0.03, 0.24, 0.006), books: mergeGeometries(books)!, brace: new THREE.ExtrudeGeometry(brace, { depth: 0.018, bevelEnabled: false }).rotateY(-Math.PI / 2) };
  }, [w, rows]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {Array.from({ length: rows }, (_, i) => <M key={i} geo={g.plank} pos={[0, i * 0.32, 0]}><PMat kind="wood" base="#8A5A3C" /></M>)}
      {[-1, 1].map((k) => <M key={k} geo={g.brace} pos={[k * w * 0.36 + 0.009, -0.015, -0.12]}><PMat kind="wood" base="#6A4028" /></M>)}
      <M geo={g.books} edges={false}><meshStandardMaterial map={bookAtlas()} roughness={0.62} /></M>
    </group>
  );
};

/** a printed poster with a title (a movie / anime / band style); faces +z */
export const Poster: React.FC<{ pos: V3; rotY?: number; size?: [number, number]; title: string; bg?: string; fg?: string; tilt?: number }> = ({ pos, rotY = 0, size = [0.5, 0.7], title, bg = '#1E1E3A', fg = '#FFC21A', tilt = 0 }) => {
  const tex = useCanvasTex(256, 360, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, bg); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
    g.fillStyle = fg; g.beginPath(); g.arc(128, 150, 70, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(150, 135, 60, 0, 7); g.fill();
    g.fillStyle = '#FFF'; g.font = '900 36px sans-serif'; g.textAlign = 'center'; g.fillText(title, 128, 290); g.font = '600 16px sans-serif'; g.fillStyle = '#BBB'; g.fillText('PART 1 • NOW SHOWING', 128, 320);
  }, [title, bg, fg]);
  return <mesh position={pos} rotation={[0, rotY, tilt]} castShadow><planeGeometry args={size} /><meshStandardMaterial map={tex} roughness={0.5} side={THREE.DoubleSide} /></mesh>;
};

/** a Filipino table setting: rice bowl, ulam in a pot with steam, plates with spoon and fork, a water pitcher with glasses */
export const TableSetting: React.FC<{ pos: V3; f: number; seats?: number; span?: number }> = ({ pos, f, seats = 4, span = 1.3 }) => {
  const g = useMemo(() => ({
    plate: lathe([[0.001, 0], [0.09, 0], [0.13, 0.015], [0.135, 0.02], [0.001, 0.008]], 32),
    bowl: lathe([[0.001, 0], [0.06, 0], [0.11, 0.08], [0.115, 0.085], [0.001, 0.03]], 28),
    rice: new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    pot: lathe([[0.001, 0], [0.13, 0], [0.15, 0.04], [0.15, 0.14], [0.16, 0.15], [0.001, 0.15]], 32),
    soup: new THREE.CircleGeometry(0.145, 28),
    pitcher: lathe([[0.001, 0], [0.07, 0], [0.08, 0.05], [0.065, 0.18], [0.07, 0.22], [0.001, 0.2]], 24),
    glass: lathe([[0.001, 0], [0.035, 0], [0.04, 0.11], [0.038, 0.11], [0.03, 0.005]], 20),
    puff: new THREE.SphereGeometry(0.04, 8, 6),
  }), []);
  const places = Array.from({ length: seats }, (_, i) => { const side = i % 2 ? 1 : -1, x = (Math.floor(i / 2) - (Math.ceil(seats / 2) - 1) / 2) * 0.55; return [x, 0, side * span * 0.28] as V3; });
  return (
    <group position={pos}>
      {places.map((p, i) => <group key={i} position={p}><M geo={g.plate} edges={false}><meshPhysicalMaterial color="#F6F2EA" roughness={0.2} clearcoat={1} /></M>
        <mesh position={[0.16, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.02, 0.17]} /><meshStandardMaterial color="#C8C8CC" metalness={0.9} roughness={0.2} /></mesh></group>)}
      <M geo={g.bowl} pos={[-0.25, 0, 0]} edges={false}><meshPhysicalMaterial color="#E8E2D6" roughness={0.25} clearcoat={1} side={THREE.DoubleSide} /></M>
      <mesh geometry={g.rice} position={[-0.25, 0.03, 0]}><meshStandardMaterial color="#FBF8F0" roughness={0.9} /></mesh>
      <M geo={g.pot} pos={[0.2, 0, 0]} edges={false}><meshStandardMaterial color="#8A8E96" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} /></M>
      <mesh geometry={g.soup} position={[0.2, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial color="#B8742E" roughness={0.3} /></mesh>
      {Array.from({ length: 6 }, (_, i) => { const t = ((f / 30 + i / 6) % 1); return <mesh key={i} geometry={g.puff} position={[0.2 + Math.sin(i * 2 + f / 20) * 0.04, 0.16 + t * 0.45, Math.cos(i) * 0.03]} scale={0.6 + t * 1.6}><meshBasicMaterial color="#FFFFFF" transparent opacity={0.28 * (1 - t)} depthWrite={false} /></mesh>; })}
      <M geo={g.pitcher} pos={[0.55, 0, -0.05]} edges={false}><meshPhysicalMaterial color="#DDF0F0" transmission={PC ? 0.9 : 0} transparent opacity={PC ? 1 : 0.6} roughness={0.08} thickness={0.02} side={THREE.DoubleSide} /></M>
      {[-0.1, 0.1].map((z, i) => <M key={i} geo={g.glass} pos={[0.72, 0, z]} edges={false}><meshPhysicalMaterial color="#E8F6F6" transmission={PC ? 0.9 : 0} transparent opacity={PC ? 1 : 0.5} roughness={0.05} thickness={0.01} side={THREE.DoubleSide} /></M>)}
    </group>
  );
};

/** a lamp hanging over a table: a cord (Tube), a lathe shade glowing from inside, the warm pool of light */
export const HangingLamp: React.FC<{ pos: V3; drop?: number; f?: number; color?: string }> = ({ pos, drop = 1.0, f = 0, color = '#C8302A' }) => {
  const g = useMemo(() => ({ cord: new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -drop, 0)), 2, 0.008, 6), shade: lathe([[0.05, 0], [0.09, -0.04], [0.24, -0.2], [0.25, -0.22]], 40), bulb: new THREE.SphereGeometry(0.05, 12, 10) }), [drop]);
  const sway = Math.sin(f / 70) * 0.02;
  return (
    <group position={pos} rotation={[0, 0, sway]}>
      <mesh geometry={g.cord}><meshStandardMaterial color="#111" /></mesh>
      <mesh geometry={g.shade} position={[0, -drop, 0]} castShadow><meshStandardMaterial color={color} roughness={0.4} metalness={0.2} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.bulb} position={[0, -drop - 0.12, 0]}><meshBasicMaterial color="#FFF2D0" toneMapped={false} /></mesh>
      <pointLight position={[0, -drop - 0.15, 0]} color="#FFC88A" intensity={6} distance={4.5} castShadow={PC} />
      <Glow pos={[0, -drop - 0.12, 0]} size={0.6} color="#FFD8A0" opacity={0.45} />
    </group>
  );
};

/** a wooden dining chair: seat, slatted back, turned legs; faces +z */
export const WoodChair: React.FC<{ pos: V3; rotY?: number; wood?: string }> = ({ pos, rotY = 0, wood = '#7A4E32' }) => {
  const g = useMemo(() => ({ seat: rb(0.42, 0.04, 0.4, 0.01), post: rb(0.04, 0.95, 0.04, 0.01), leg: rb(0.04, 0.45, 0.04, 0.01), slat: rb(0.34, 0.05, 0.02, 0.008) }), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <M geo={g.seat} pos={[0, 0.45, 0]}><PMat kind="wood" base={wood} /></M>
      {[-1, 1].map((k) => <M key={k} geo={g.post} pos={[k * 0.19, 0.475, -0.18]}><PMat kind="wood" base={wood} seed={2} /></M>)}
      {[-1, 1].map((k) => <M key={`l${k}`} geo={g.leg} pos={[k * 0.19, 0.225, 0.17]}><PMat kind="wood" base={wood} seed={3} /></M>)}
      {[0, 1, 2].map((i) => <M key={`s${i}`} geo={g.slat} pos={[0, 0.66 + i * 0.12, -0.18]}><PMat kind="wood" base={wood} seed={5 + i} /></M>)}
    </group>
  );
};

/** a market stall: wooden frame, striped tarpaulin awning, a table of crates full of fruit (InstancedMesh), price cards; faces +z */
export const MarketStall: React.FC<{ pos: V3; rotY?: number; f: number; tarp?: [string, string]; fruit?: string[]; sign?: string }> = ({ pos, rotY = 0, f, tarp = ['#2E6FB8', '#F2EEE2'], fruit = ['#F2C230', '#E8463C', '#3E8A3A'], sign = '₱50/kilo' }) => {
  const g = useMemo(() => {
    const post = rb(0.07, 2.3, 0.07, 0.01), top = rb(2.2, 0.06, 0.9, 0.01), crate = rb(0.6, 0.22, 0.4, 0.01);
    const awning = new THREE.PlaneGeometry(2.5, 1.2, 20, 6), p = awning.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4) * 0.03);
    awning.computeVertexNormals();
    const fr = new THREE.SphereGeometry(0.045, 10, 8), n = 3 * 30, im = new THREE.InstancedMesh(fr, new THREE.MeshStandardMaterial({ roughness: 0.45 }), n); im.castShadow = true;
    const m4 = new THREE.Matrix4(), c = new THREE.Color(); let k = 0, s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let b = 0; b < 3; b++) for (let i = 0; i < 30; i++) { m4.makeScale(1 + r() * 0.3, 1 + r() * 0.2, 1 + r() * 0.3).setPosition(-0.65 + b * 0.65 + (i % 6 - 2.5) * 0.085, 0.98 + Math.floor(i / 12) * 0.06 + r() * 0.02, (Math.floor(i / 6) % 2 - 0.5) * 0.12 + (r() - 0.5) * 0.04); im.setMatrixAt(k, m4); im.setColorAt(k++, c.set(fruit[b % fruit.length]).offsetHSL(0, 0, (r() - 0.5) * 0.1)); }
    return { post, top, crate, awning, im };
  }, [fruit.join()]);
  const stripe = useCanvasTex(256, 128, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = tarp[i % 2]; c.fillRect(i * 32, 0, 32, 128); } }, [tarp.join()]);
  const card = useCanvasTex(200, 100, (c) => { c.fillStyle = '#FFFDF2'; c.fillRect(0, 0, 200, 100); c.fillStyle = '#C8302A'; c.font = '900 40px sans-serif'; c.textAlign = 'center'; c.fillText(sign, 100, 64); }, [sign]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]].map(([x, z], i) => <M key={i} geo={g.post} pos={[x, 1.15, z]}><PMat kind="wood" base="#8A6A48" seed={i} /></M>)}
      <M geo={g.top} pos={[0, 0.8, 0]}><PMat kind="wood" base="#9A7A58" /></M>
      {[-0.65, 0, 0.65].map((x, i) => <M key={i} geo={g.crate} pos={[x, 0.93, 0]}><PMat kind="wood" base="#B8905A" seed={i + 4} /></M>)}
      <primitive object={g.im} />
      <mesh geometry={g.awning} position={[0, 2.25, 0.15]} rotation={[-1.25 + Math.sin(f / 45) * 0.03, 0, 0]} castShadow><meshStandardMaterial map={stripe} roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.6, 1.15, 0.31]} rotation={[-0.3, 0, 0]}><planeGeometry args={[0.3, 0.15]} /><meshStandardMaterial map={card} roughness={0.7} /></mesh>
      <StallLife f={f} />
    </group>
  );
};

/** banderitas: a string of small triangle flags strung across a street (Tube + InstancedMesh), fluttering */
export const Banderitas: React.FC<{ from: V3; to: V3; f: number; sag?: number; n?: number }> = ({ from, to, f, sag = 0.5, n = 26 }) => {
  const { curve, string, flags } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), m = a.clone().lerp(b, 0.5); m.y -= sag;
    const cv = new THREE.QuadraticBezierCurve3(a, m, b);
    const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.09, 0, 0), new THREE.Vector3(0.09, 0, 0), new THREE.Vector3(0, -0.2, 0)]); tri.computeVertexNormals();
    const im = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), n);
    const cols = ['#E8463C', '#F2C230', '#2E6FB8', '#3E8A3A', '#FFFFFF', '#D63C8C'], c = new THREE.Color();
    for (let i = 0; i < n; i++) im.setColorAt(i, c.set(cols[i % cols.length]));
    return { curve: cv, string: new THREE.TubeGeometry(cv, 40, 0.006, 4), flags: im };
  }, [from.join(), to.join(), sag, n]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + 0.5) / n); e.set(Math.sin(f / 9 + i) * 0.35, 0, 0); q.setFromEuler(e); m4.compose(p, q, new THREE.Vector3(1, 1, 1)); flags.setMatrixAt(i, m4); }
  flags.instanceMatrix.needsUpdate = true;
  return <><mesh geometry={string}><meshStandardMaterial color="#222" /></mesh><primitive object={flags} /></>;
};

/** what makes a stall look worked-in: a planked counter front, a cable of hanging bulbs under the tarp, hanging banana bunches and
 *  garlic strings, plastic basins of produce on the ground, a weighing scale, stacked crates and a sack (all multi-part) */
const StallLife: React.FC<{ f: number }> = ({ f }) => {
  const g = useMemo(() => {
    const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.1, 2.05, 0.35), new THREE.Vector3(0, 1.95, 0.42), new THREE.Vector3(1.1, 2.05, 0.35)]);
    return {
      front: rb(2.2, 0.72, 0.04, 0.008), cable, cableGeo: new THREE.TubeGeometry(cable, 24, 0.006, 4), bulb: new THREE.SphereGeometry(0.035, 10, 8),
      banana: new THREE.CapsuleGeometry(0.018, 0.11, 4, 8), garlic: new THREE.SphereGeometry(0.03, 8, 6),
      basin: lathe([[0.001, 0], [0.18, 0], [0.24, 0.14], [0.25, 0.15], [0.001, 0.02]], 28), produce: new THREE.SphereGeometry(0.04, 8, 6),
      scaleBase: rb(0.2, 0.08, 0.16, 0.02), scaleDish: lathe([[0.001, 0], [0.11, 0.02], [0.12, 0.04]], 24), crate: rb(0.5, 0.26, 0.36, 0.01), sack: new THREE.SphereGeometry(0.22, 12, 10),
    };
  }, []);
  return (
    <>
      <M geo={g.front} pos={[0, 0.42, 0.42]}><PMat kind="wood" base="#9A6A42" repeat={[3, 1]} /></M>
      <mesh geometry={g.cableGeo}><meshStandardMaterial color="#111" /></mesh>
      {[0.2, 0.5, 0.8].map((t, i) => { const p = g.cable.getPoint(t); return <group key={i} position={[p.x, p.y - 0.06, p.z]}><mesh geometry={g.bulb}><meshBasicMaterial color="#FFF2C8" toneMapped={false} /></mesh><pointLight color="#FFD8A0" intensity={0.8} distance={1.6} /></group>; })}
      {[-0.85, 0.85].map((x, i) => (
        <group key={i} position={[x, 1.85, 0.3]} rotation={[0, 0, Math.sin(f / 37 + i) * 0.06]}>
          {i === 0
            ? Array.from({ length: 7 }, (_, k) => <mesh key={k} geometry={g.banana} position={[Math.cos(k) * 0.05, -0.12 - (k % 3) * 0.05, Math.sin(k) * 0.05]} rotation={[0.3, k, 0.5]}><meshStandardMaterial color="#F2C230" roughness={0.5} /></mesh>)
            : Array.from({ length: 6 }, (_, k) => <mesh key={k} geometry={g.garlic} position={[0, -0.08 - k * 0.06, 0]}><meshStandardMaterial color="#F2EEE2" roughness={0.6} /></mesh>)}
        </group>
      ))}
      {[[-0.7, '#2E6FB8', '#E8463C'], [0.1, '#E8463C', '#3E8A3A'], [0.85, '#3DDC84', '#F08A2C']].map(([x, bc, pc], i) => (
        <group key={i} position={[x as number, 0, 0.75]}>
          <mesh geometry={g.basin} castShadow><meshPhysicalMaterial color={bc as string} roughness={0.35} clearcoat={0.6} side={THREE.DoubleSide} /></mesh>
          {Array.from({ length: 9 }, (_, k) => <mesh key={k} geometry={g.produce} position={[Math.cos(k * 2.3) * 0.12 * (k % 3) / 2, 0.1 + (k % 3) * 0.03, Math.sin(k * 2.3) * 0.1 * (k % 3) / 2]}><meshStandardMaterial color={pc as string} roughness={0.5} /></mesh>)}
        </group>
      ))}
      <group position={[-0.45, 0.84, 0.15]}>
        <M geo={g.scaleBase}><meshStandardMaterial color="#C8302A" roughness={0.4} /></M>
        <mesh geometry={g.scaleDish} position={[0, 0.05, 0]}><meshStandardMaterial color="#C8C8CC" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} /></mesh>
      </group>
      {[0, 1].map((k) => <M key={k} geo={g.crate} pos={[1.45, 0.13 + k * 0.27, -0.1 + k * 0.03]} rot={[0, k * 0.15, 0]}><PMat kind="wood" base="#B8905A" seed={k + 20} /></M>)}
      <mesh geometry={g.sack} position={[-1.45, 0.2, 0.1]} scale={[1, 1.3, 0.9]} castShadow><PMat kind="fabric" base="#C8B080" /></mesh>
    </>
  );
};
