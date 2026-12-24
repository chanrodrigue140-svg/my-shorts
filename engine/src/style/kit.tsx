/**
 * kit.tsx — camera rig, lights, signs, glow / light shafts / dust, captions,
 * transitions, fonts and timing helpers.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { useCanvasTex, WMat, useLook } from './toon';
import { PC } from '../film/quality';

type V3 = [number, number, number];

// ── timing helpers ─────────────────────────────────────────────────────────
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => { const c = clamp01(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
export const backOut = (x: number) => { const c1 = 1.7, c3 = c1 + 1, t = clamp01(x) - 1; return 1 + c3 * t * t * t + c1 * t * t; };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** piecewise keyframes: [[frame, value], ...] with smooth easing between keys */
export function keys(f: number, k: [number, number][], ease = easeInOut) {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], ease((f - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
}
export function keys3(f: number, k: [number, V3][], ease = easeInOut): V3 {
  return [0, 1, 2].map((i) => keys(f, k.map(([fr, v]) => [fr, v[i]] as [number, number]), ease)) as V3;
}
/** Impact shake: in-story only, decays fully in 0.4 s (12 frames). */
export function impactShake(f: number, at: number[], amp = 0.08): V3 {
  let x = 0, y = 0;
  for (const a of at) { const d = f - a; if (d >= 0 && d < 12) { const k = (1 - d / 12) ** 2 * amp; x += Math.sin(d * 2.7) * k; y += Math.cos(d * 3.1) * k; } }
  return [x, y, 0];
}

// ── fonts ──────────────────────────────────────────────────────────────────
let fontsRequested = false;
export function loadFonts() {
  if (fontsRequested || typeof document === 'undefined') return;
  fontsRequested = true;
  const h = delayRender('fonts');
  const f900 = new FontFace('Nunito', `url(${staticFile('fonts/nunito-latin-900-normal.woff2')}) format('woff2')`, { weight: '900' });
  const f700 = new FontFace('Nunito', `url(${staticFile('fonts/nunito-latin-700-normal.woff2')}) format('woff2')`, { weight: '700' });
  Promise.all([f900.load(), f700.load()]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

// ── camera ─────────────────────────────────────────────────────────────────
export const CameraRig: React.FC<{ pos: V3; target: V3; fov: number; roll?: number }> = ({ pos, target, fov, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.fov = fov; camera.near = 0.05; camera.far = 300;
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateProjectionMatrix();
  return null;
};

// ── lights (one strong coloured key per scene) ───────────────────────────────
export const Lights: React.FC<{ keyColor: string; keyPos?: V3; keyI?: number; fill: string; fillI?: number; ground?: string; amb?: number; shadows?: boolean; shadowBox?: number; target?: V3; rim?: string }> = ({ keyColor: k, keyPos = [4, 8, 5], keyI = 2.8, fill, fillI = 1.5, ground = '#444', amb = 1.0, shadows = true, shadowBox = 7, target = [0, 0, 0], rim }) => {
  const real = useLook() === 'real';
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(k, keyI);
    l.castShadow = shadows;
    l.shadow.mapSize.set(PC ? 4096 : 2048, PC ? 4096 : 2048);
    l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -shadowBox; c.right = shadowBox; c.top = shadowBox; c.bottom = -shadowBox; c.near = 0.5; c.far = 60;
    return l;
  }, [shadows, shadowBox]);
  light.color.set(k); light.intensity = real ? keyI * 2.3 : keyI; light.shadow.radius = real ? 7 : 4;
  light.position.set(target[0] + keyPos[0], target[1] + keyPos[1], target[2] + keyPos[2]);
  light.target.position.set(target[0], target[1], target[2]);
  light.target.updateMatrixWorld();
  return (
    <>
      <ambientLight intensity={real ? amb * 0.15 : amb} />
      <hemisphereLight args={[fill, ground, real ? fillI * 1.0 : fillI]} />
      <primitive object={light} />
      <primitive object={light.target} />
      {rim && <directionalLight position={[-keyPos[0], keyPos[1] * 0.6, -Math.abs(keyPos[2]) - 4]} intensity={keyI * 0.55} color={rim} />}
    </>
  );
};

/** Atmospheric depth: distance fog in the scene's dominant hue. */
export const Atmosphere: React.FC<{ color: string; near?: number; far?: number }> = ({ color, near = 8, far = 40 }) => (
  <fog attach="fog" args={[color, near, far]} />
);

// ── sign with text (board + canvas face) ─────────────────────────────────────
export const Sign: React.FC<{
  text: string; pos: V3; rot?: V3; w?: number; h?: number; bg?: string; fg?: string; border?: string;
  size?: number; post?: number; sub?: string; strike?: number; emissive?: boolean;
}> = ({ text, pos, rot, w = 2, h = 0.8, bg = '#FBBF24', fg = '#111', border = '#111', size = 0.6, post = 0, sub, strike = 0, emissive }) => {
  const W = 512, H = Math.round((512 * h) / w);
  const tex = useCanvasTex(W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.lineWidth = 14; g.strokeStyle = border; g.strokeRect(7, 7, W - 14, H - 14);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const px = Math.round(H * size);
    g.font = `900 ${px}px Nunito, sans-serif`;
    let fs = px; while (g.measureText(text).width > W * 0.88 && fs > 10) { fs -= 4; g.font = `900 ${fs}px Nunito, sans-serif`; }
    g.fillText(text, W / 2, sub ? H * 0.42 : H / 2);
    if (sub) { g.font = `700 ${Math.round(H * 0.2)}px Nunito, sans-serif`; g.fillText(sub, W / 2, H * 0.78); }
    if (strike > 0) {
      g.globalAlpha = Math.min(1, strike); g.strokeStyle = '#DC2626'; g.lineWidth = H * 0.12; g.lineCap = 'round';
      const e = Math.min(1, strike);
      g.beginPath(); g.moveTo(W * 0.1, H * 0.15); g.lineTo(W * (0.1 + 0.8 * e), H * (0.15 + 0.7 * e)); g.stroke();
      if (strike > 1) { const e2 = Math.min(1, strike - 1); g.beginPath(); g.moveTo(W * 0.9, H * 0.15); g.lineTo(W * (0.9 - 0.8 * e2), H * (0.15 + 0.7 * e2)); g.stroke(); }
      g.globalAlpha = 1;
    }
  }, [text, bg, fg, border, size, sub, Math.round(strike * 20)]);
  return (
    <group position={pos} rotation={rot}>
      <mesh><boxGeometry args={[w + 0.08, h + 0.08, 0.08]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[w, h]} />{emissive ? <meshBasicMaterial map={tex} toneMapped={false} /> : <WMat map={tex} />}</mesh>
      {post > 0 && (
        <mesh position={[0, -h / 2 - post / 2, -0.02]}><cylinderGeometry args={[0.06, 0.07, post, 10]} /><WMat color="#5B3A1E" /></mesh>
      )}
    </group>
  );
};

// ── glow sprite, light shafts, dust, stars ──────────────────────────────────
let glowTex: THREE.CanvasTexture | null = null;
function getGlowTex() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c); return glowTex;
}
export const Glow: React.FC<{ pos: V3; size: number; color: string; opacity?: number }> = ({ pos, size, color, opacity = 0.8 }) => (
  <sprite position={pos} scale={[size, size, 1]}>
    <spriteMaterial map={getGlowTex()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
  </sprite>
);

export const LightShaft: React.FC<{ pos: V3; h: number; r: number; color: string; opacity?: number; rot?: V3 }> = ({ pos, h, r, color, opacity = 0.18, rot }) => (
  <mesh position={pos} rotation={rot}>
    <cylinderGeometry args={[r * 0.25, r, h, 24, 1, true]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
  </mesh>
);

/** Deterministic floating dust motes inside a box region. */
export const Dust: React.FC<{ f: number; n?: number; box: [V3, V3]; color?: string; size?: number; speed?: number }> = ({ f, n = 40, box, color = '#FFF7D6', size = 0.025, speed = 1 }) => {
  const seeds = useMemo(() => Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 39.425) * 9876.54 % 1, Math.sin(i * 3.7) * 777.7 % 1].map((v) => Math.abs(v))), [n]);
  const [a, b] = box;
  return (
    <group>
      {seeds.map((s, i) => {
        const t = f / 30 * speed;
        const x = a[0] + (b[0] - a[0]) * ((s[0] + Math.sin(t * 0.3 + i) * 0.03) % 1);
        const y = a[1] + (b[1] - a[1]) * ((s[1] + t * 0.02 * (0.5 + s[3])) % 1);
        const z = a[2] + (b[2] - a[2]) * s[2];
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
        return <Glow key={i} pos={[x, y, z]} size={size * (8 + 6 * tw)} color={color} opacity={0.35 + 0.4 * tw} />;
      })}
    </group>
  );
};

export const StarField: React.FC<{ n?: number; r?: number; f: number; color?: string }> = ({ n = 260, r = 60, f, color = '#ffffff' }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p: number[] = [];
    for (let i = 0; i < n; i++) { const u = Math.abs(Math.sin(i * 91.7) * 1000 % 1), v = Math.abs(Math.sin(i * 17.3) * 1000 % 1); const th = u * Math.PI * 2, ph = Math.acos(v * 0.9); p.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }, [n, r]);
  return <points geometry={geo}><pointsMaterial color={color} size={0.35 + 0.05 * Math.sin(f / 9)} sizeAttenuation transparent opacity={0.9} toneMapped={false} /></points>;
};

// ── captions ───────────────────────────────────────────────────────────────
export interface Word { word: string; raw?: string; start: number; end: number }

/** Group words into 1–3 word chunks, breaking at punctuation and pauses. */
export function chunkWords(words: Word[]) {
  const chunks: Word[][] = []; let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const punct = /[.,!?;:]$/.test(w.word);
    const gap = next ? next.start - w.end : 1;
    if (cur.length >= 3 || punct || gap > 0.28 || !next) { chunks.push(cur); cur = []; }
  });
  return chunks;
}

/** mode 'chunk' = 1–3 words (default) · 'single' = one word at a time, lowercase as spoken (story/history style). */
export const Captions: React.FC<{ words: Word[]; fps: number; y?: number; mode?: 'chunk' | 'single'; size?: number }> = ({ words, fps, y = 0.69, mode = 'chunk', size = 54 }) => {   // size: owner 2026-12-18 "cc smaller", was 72
  const frame = useCurrentFrame();
  const t = frame / fps;
  const chunks = useMemo(() => (mode === 'single' ? words.map((w) => [w]) : chunkWords(words)), [words, mode]);
  let active: Word[] | null = null;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i]; const nextStart = chunks[i + 1]?.[0].start ?? Infinity;
    const endT = Math.min(nextStart, c[c.length - 1].end + (mode === 'single' ? 0.25 : 0.45));
    if (t >= c[0].start && t < endT) { active = c; break; }
  }
  if (!active) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: `${y * 100}%`, left: 0, right: 0, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', padding: '0 30px' }}>
        {active.map((w, i) => {
          const since = t - w.start;
          if (since < 0) return <span key={i} style={{ opacity: 0, fontSize: size }} />;
          const k = clamp01(since / (5 / fps));
          const s = k < 1 ? 0.6 + 0.4 * backOut(k) : 1;
          const label = mode === 'single' ? (w.raw ?? w.word).replace(/[;:"“”]/g, '').replace(/’/g, "'") : w.word.replace(/[.,;:"“”]/g, '').replace(/’/g, "'");   // refs 2026-12-14: the word as spoken, its own case and . , ? kept
          return (
            <span key={i} style={{
              display: 'inline-block', textAlign: 'center', margin: '0 12px', transform: `scale(${s})`, fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: size, fontStyle: 'normal',   // refs captions are upright bold sans
              color: '#FFFFFF', WebkitTextStroke: `${size < 60 ? 2 : 3}px #000`, paintOrder: 'stroke fill', lineHeight: 1.05,
              textShadow: size < 60 ? '0 2px 0 #000, 0 0 10px rgba(0,0,0,0.45)' : '0 5px 0 #000, 0 0 18px rgba(0,0,0,0.55)', letterSpacing: '0.01em',
            }}>{label}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── transitions (all ≤ 0.3 s) ─────────────────────────────────────────────
export type TransitionKind = 'cut' | 'flash' | 'whip' | 'zoom' | 'dissolve';

/** CSS transform for a scene's own exit/entry part of a transition. */
export function transitionStyle(kind: TransitionKind, local: number, dur: number, edge: 'in' | 'out'): React.CSSProperties {
  const N = 5;
  if (kind === 'whip') {
    const k = edge === 'out' ? clamp01((local - (dur - N)) / N) : 1 - clamp01(local / N);
    if (k <= 0) return {};
    const dx = (edge === 'out' ? -1 : 1) * Easing.in(Easing.quad)(k) * 420;
    return { transform: `translateX(${dx}px)`, filter: `blur(${k * 18}px)` };
  }
  if (kind === 'zoom') {
    const k = edge === 'out' ? clamp01((local - (dur - N)) / N) : 1 - clamp01(local / N);
    if (k <= 0) return {};
    return { transform: `scale(${edge === 'out' ? 1 + k * 1.2 : 1 + k * 0.35})`, filter: `blur(${k * 12}px)` };
  }
  if (kind === 'dissolve' && edge === 'in') {
    return { opacity: interpolate(local, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) };
  }
  return {};
}

export const FlashOverlay: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const on = at.some((a) => f >= a && f < a + 2);
  const fade = at.some((a) => f === a + 2);
  if (!on && !fade) return null;
  return <AbsoluteFill style={{ background: '#fff', opacity: on ? 1 : 0.4 }} />;
};

/** Scanlines overlay for tech scenes. */
export const Scanlines: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => (
  <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 2px, transparent 4px)', opacity, pointerEvents: 'none' }} />
);

/** Vignette for depth. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.45 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: 'none' }} />
);

// ── grade: the Blender-rich finish (owner 2026-12-16 "always rich, walang tipid") ──────────────
// ACES Filmic (rules/threejs_capabilities.md), bloom on lamps/windows, extra saturation and contrast, soft vignette.
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useSun } from './v2fx';
import { EffectComposer, DepthOfField, GodRays, N8AO, Bloom, HueSaturation, BrightnessContrast, Vignette as PPVignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
// Measured 2026-12-16 against a Blender serye frame (sat 0.54-0.64, value ~0.50): deeper, warmer, focus on the actors.
// 2026-12-24 (user: improve my places): contact shade in corners and under things on every machine, less glow on faces and white walls, lighter corners
// focusDist (v2 only): world distance from the lens to the shot's subject: the subject sharp, the room in front and behind softly blurred
export const Grade: React.FC<{ bloom?: number; sat?: number; contrast?: number; bright?: number; vignette?: number; focusDist?: number; blur?: number; ao?: number }> = ({ bloom = 0.2, sat = 0.13, contrast = 0.13, bright = -0.06, vignette = 0.34, focusDist, blur = 3.5, ao = PC ? 3.0 : 2.2 }) => {
  const sun = useSun();
  return (
  <EffectComposer multisampling={4} autoClear={false}>{/* autoClear wipes the depth GodRays needs: the sun then shines through walls and faces */}
    {sun && PC ? <GodRays sun={sun} samples={80} density={0.98} decay={0.95} weight={0.85} exposure={0.85} clampMax={1} blur /> : <></>}
    {ao > 0 ? <N8AO aoRadius={PC ? 0.8 : 0.6} distanceFalloff={0.6} intensity={ao} quality={PC ? 'high' : 'medium'} halfRes={!PC} /> : <></>}
    {focusDist && PC ? <DepthOfField worldFocusDistance={focusDist} worldFocusRange={Math.max(1.6, focusDist * 0.55)} bokehScale={blur} /> : <></>}
    <Bloom intensity={bloom} luminanceThreshold={0.93} luminanceSmoothing={0.2} mipmapBlur={PC} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <HueSaturation saturation={sat} />
    <BrightnessContrast brightness={bright} contrast={contrast} />
    <PPVignette offset={0.3} darkness={vignette} />
  </EffectComposer>
  );
};

/** Soft image-based light + reflections for the world's PBR materials (the 'real' look): a neutral room environment,
 *  the cheap stand-in for Blender's light probes. Characters keep their own toon materials. */
export const Env: React.FC<{ intensity?: number }> = ({ intensity = 0.45 }) => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = intensity;
    pm.dispose();
  }, [gl, scene, intensity]);
  return null;
};
