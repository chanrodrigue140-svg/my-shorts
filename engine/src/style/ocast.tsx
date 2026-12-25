/** ocast — the user's ORIGINAL cast (white bean heads, thick ink; src/original/*.ts from the expensive-cartoon-style skill) as 2D cards in the 3D world.
 *  <O k="bea" v={1} p={[x,y,z]} f={f} b={[[frame, expression, { R, L, pose, yaw, back }], ...]} talk={[[a, b]]} walk={{ a, b, from }} hand={...} />
 *  Cards face the camera given by CamCtx. 1 card pixel = PXM metres; adults come out about 1.6 m tall. */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { drawChar } from '../original/cast';

export type V3 = [number, number, number];
export const PXM = 0.00199, PI = Math.PI;
export const CamCtx = React.createContext<V3>([0, 1.4, 5]);
export const VoiceCtx = React.createContext<number[] | undefined>(undefined);
export type Opt = { R?: string; L?: string; pose?: string; yaw?: number; back?: boolean; face?: -1 | 0 | 1; tilt?: number; look?: number; sit?: boolean };
export type Beat = [number, string, Opt?];
const cl = (x: number) => Math.max(0, Math.min(1, x));

export const O: React.FC<{ k: string; v?: number; p: V3; f: number; b: Beat[]; s?: number; seed?: number; talk?: [number, number][]; walk?: { a: number; b: number; from: V3; run?: boolean }; tint?: string; opacity?: number; hand?: React.ReactNode; handL?: React.ReactNode; top?: React.ReactNode; res?: number; shake?: number; noShadow?: boolean; rotZ?: number; wave?: boolean }> =
  ({ k, v = 0, p, f, b, s = 1, seed = 7, talk, walk, tint = '#F6F4F2', opacity = 1, hand, handL, top, res = 1.1, shake = 0, noShadow, rotZ = 0, wave }) => {
    const cam = React.useContext(CamCtx), voice = React.useContext(VoiceCtx);
    let i = 0; for (let j = 0; j < b.length; j++) if (b[j][0] <= f) i = j;
    const [bf, ex, o = {}] = b[i], prev = i > 0 ? b[i - 1] : null, d = f - bf, po = prev?.[2] ?? {};
    const mv = walk && f >= walk.a && f < walk.b, u = walk ? cl((f - walk.a) / (walk.b - walk.a)) : 1, e = u * 0.8 + 0.2 * u * u * (3 - 2 * u);
    const pos: V3 = walk ? [walk.from[0] + (p[0] - walk.from[0]) * e, walk.from[1] + (p[1] - walk.from[1]) * e, walk.from[2] + (p[2] - walk.from[2]) * e] : p;
    const dist = walk ? Math.hypot(p[0] - walk.from[0], p[2] - walk.from[2]) * e : 0;
    const toCam = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
    // which way the body goes, as the camera sees it
    let yaw = o.yaw, back = o.back;
    if (mv) { const dir = Math.atan2(p[0] - walk!.from[0], p[2] - walk!.from[2]) - toCam, y = (Math.atan2(Math.sin(dir), Math.cos(dir)) * 180) / PI; yaw = y; back = Math.abs(y) > 130; }
    const act = (() => { const now = o.R || o.L, old = po.R || po.L; if (old && d < 4 && i > 0 && (po.R !== o.R || po.L !== o.L)) return { R: po.R ?? 'hang', L: po.L ?? 'hang', k: 1 - d / 5, t: f / 30 }; if (!now) return undefined; const same = i > 0 && po.R === o.R && po.L === o.L, q = same ? 1 : cl((d - (old ? 3 : 0)) / 7); return { R: o.R ?? 'hang', L: o.L ?? 'hang', k: q * q * (3 - 2 * q), t: f / 30 }; })();
    const speaking = !!talk?.some(([x, y]) => f >= x && f < y), open = speaking ? cl((voice?.[f] ?? 0.4) * 1.15) : -1;
    const bl = (f + seed * 17) % (62 + (seed % 5) * 9), blink = ex === 'creepy' ? 0 : bl < 2 ? bl / 2 : bl < 3 ? 1 : bl < 6 ? 1 - (bl - 3) / 3 : 0, ph = f * 0.07 + seed;
    const spec: any = { kind: k, v, seed, expr: ex, facing: o.face ?? 0, light: -2.27, blink, look: o.look ?? Math.sin(Math.floor(f / 24 + seed) * 2.3) * 0.35,
      exprFrom: prev && d < 7 ? prev[1] : undefined, exprK: prev && d < 7 ? d / 7 : 1, mouthOpen: open, mouthWide: 0.5, act, pose: o.pose ?? (wave ? 'wave2' : undefined), wave: Math.sin(f * 0.35), yaw, back,
      mode: mv ? (walk!.run ? 'march' : 'stroll') : o.sit ? 'sit' : 'stand', phase: mv ? dist / (walk!.run ? 1.5 : 0.95) : 0, lift: mv && walk!.run ? 95 : undefined,
      tilt: (o.tilt ?? 0) + (mv && walk!.run ? 7 * Math.sign(yaw ?? 0) : 0) + Math.sin(ph) * 0.7, headTilt: Math.sin(ph * 0.8 + 1) * 1.6 + (speaking ? Math.sin(f * 1.0) * 2.2 : 0), bnc: i > 0 && d < 15 ? d / 30 : undefined, bncA: 0.7 };
    (globalThis as any).__seenFromBehind = !!back; const r = drawChar(spec, res); (globalThis as any).__seenFromBehind = false;
    const { tex, ctx, mat, depth } = useMemo(() => { const cv = document.createElement('canvas'); cv.width = 600 * res; cv.height = 1000 * res; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      return { tex: t, ctx: cv.getContext('2d')!, mat: new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide }), depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }) }; }, [res]);
    ctx.clearRect(0, 0, 9999, 9999); ctx.drawImage(r.cv, 0, 0); tex.needsUpdate = true; mat.color.set(tint); mat.opacity = opacity; mat.alphaTest = opacity < 1 ? 0.02 : 0.45; mat.depthWrite = opacity >= 1;
    const m = PXM * s, at = (h: number[]): V3 => [(h[0] - 300) * m, (975 - h[1]) * m, 0.05], sh = shake ? Math.sin(f * 2.7) * shake : 0, br = 1 + Math.sin(f * 0.1 + seed) * 0.004;
    return <group position={[pos[0] + sh, pos[1], pos[2]]} rotation={[0, toCam, rotZ]}>
      <mesh position={[0, 475 * m * br, 0]} scale={[1, br, 1]} material={mat} customDepthMaterial={depth} castShadow={!noShadow && opacity >= 1}><planeGeometry args={[600 * m, 1000 * m]} /></mesh>
      {!noShadow && <mesh position={[0, 0.016, 0.02]} rotation={[-PI / 2, 0, 0]} scale={[1, 0.5, 1]}><circleGeometry args={[0.32 * s, 24]} /><meshBasicMaterial color="#150C1C" transparent opacity={0.36 * opacity} depthWrite={false} /></mesh>}
      {top && <group position={[0, (975 - r.crown) * m, 0.05]}>{top}</group>}{hand && <group position={at(r.hands.R)}>{hand}</group>}{handL && <group position={at(r.hands.L)}>{handL}</group>}
    </group>;
  };

/** many copies of one shape, placed anew every frame: [x, y, z, scale, rx, ry, rz, colour index] */
export type It = [number, number, number, number, number?, number?, number?, number?];
export const Inst: React.FC<{ geo: () => THREE.BufferGeometry; mat: () => THREE.Material; items: It[]; colors?: string[]; cast?: boolean }> = ({ geo, mat, items, colors, cast }) => {
  const n = items.length, mesh = useMemo(() => { const q = new THREE.InstancedMesh(geo(), mat(), n); q.frustumCulled = false; return q; }, [n]);
  const h = useMemo(() => new THREE.Object3D(), []), C = useMemo(() => (colors ?? []).map((c) => new THREE.Color(c)), [colors?.join()]);
  items.forEach((t, i) => { h.position.set(t[0], t[1], t[2]); h.scale.setScalar(Math.max(0.0001, t[3])); h.rotation.set(t[4] ?? 0, t[5] ?? 0, t[6] ?? 0); h.updateMatrix(); mesh.setMatrixAt(i, h.matrix); if (C.length) mesh.setColorAt(i, C[(t[7] ?? i) % C.length]); });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.castShadow = !!cast;
  return <primitive object={mesh} />;
};
let _halo: THREE.CanvasTexture | null = null;
const halo = () => { if (_halo) return _halo; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.75)'); r.addColorStop(0.45, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (_halo = new THREE.CanvasTexture(c)); };
/** soft lights (fireflies, memories): one draw call. [x, y, z, colour index, strength] */
export const Lights2: React.FC<{ pts: [number, number, number, number, number][]; size: number; colors?: string[]; opacity?: number }> = ({ pts, size, colors = ['#FFD36A', '#FFB84A', '#FFE9A0', '#9AE0FF', '#FFA6C8'], opacity = 0.9 }) => {
  const n = pts.length, o = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: halo(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false })); p.frustumCulled = false; return p; }, [n]);
  const C = useMemo(() => colors.map((c) => new THREE.Color(c)), [colors.join()]), P = o.geometry.attributes.position as THREE.BufferAttribute, K = o.geometry.attributes.color as THREE.BufferAttribute;
  pts.forEach(([x, y, z, c, a], i) => { P.setXYZ(i, x, y, z); const q = C[c % C.length]; K.setXYZ(i, q.r * a, q.g * a, q.b * a); }); P.needsUpdate = true; K.needsUpdate = true;
  (o.material as THREE.PointsMaterial).size = size; (o.material as THREE.PointsMaterial).opacity = opacity;
  return <primitive object={o} />;
};
export const jarGeo = () => new THREE.LatheGeometry([[0.001, 0], [0.07, 0], [0.082, 0.012], [0.085, 0.03], [0.085, 0.135], [0.078, 0.158], [0.058, 0.172], [0.058, 0.19]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
export const lidGeo = () => { const g = new THREE.CylinderGeometry(0.064, 0.064, 0.028, 14); g.translate(0, 0.2, 0); return g; };
export const glassMat = () => new THREE.MeshStandardMaterial({ color: '#F0B860', emissive: '#FF9420', emissiveIntensity: 0.42, transparent: true, opacity: 0.36, roughness: 0.08, metalness: 0.1, depthWrite: false });
export const stdMat = (c = '#FFFFFF', r = 0.6, m = 0) => () => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
