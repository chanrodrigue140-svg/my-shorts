/**
 * Person3D — the house troupe drawing given real volume (phone pack, 2026-12-16).
 * Same look as troupe.ts: bell body, no neck, wide head in a glossy hair cap, dark noodle limbs with ball hands, ink outline.
 * Every part is a lit 3D shape (cel shaded + inverted-hull ink); the garment and the face + hair front are the SAME troupe
 * drawings painted onto the body and the head, so clothes keep their detail and faces still SWAP (expression, blink, talk).
 * Motion comes from puppet.ts (poseFromTrack): the same actions as the Blender pack (bible/ACTIONS.md), read in 3D:
 * arm angles swing sideways like the cards, walk swings and leg steps go forward (+z), lean / tilt / lift / squash / shake.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gradientMap } from './toon';
import { INK, BUILD, LEG_K, drawFace, hairCap, body as drawBody } from './troupe';
import { drawPrint } from './NexusFigure';
import { FIG, poseFromTrack, type Pose, type Track } from './puppet';
import type { CastDesign } from './NexusFigure';
import { PC } from '../film/quality';
import { buildHair, hairTex } from './hair3d';
import { CHANNEL_BODY } from './look';
import { torsoOf, skullSize, warpHead } from './shapes';

type V3 = [number, number, number];
const R = FIG.headR * 0.85 * 0.74;        // head radius in figure units (FIG.headR × cast scale × TROUPE_FIT.head)
const LIMB = 0.105, UP = FIG.upper * 0.76, FO = FIG.fore * 0.76, TH_ = FIG.thigh * LEG_K, SH_ = FIG.shin * LEG_K;
const INK_W = 0.05;                       // character outline (owner 2026-12-16: bold on people, thin on the world)

/** Ink outline for any geometry: back faces pushed out along the normals. One shared program per width. */
const inkCache = new Map<string, THREE.Material>();
const LineCtx = React.createContext({ w: 1, c: INK });   // a person's own line: width multiplier + colour (design.line)
/** the richer finish of the user's own cast (design.plus, 2026-12-24): sleeves, skin hands with a thumb, real shoes, more light and shade, no burnt-out faces */
const PlusCtx = React.createContext(false);
const inkMat = (w: number, c = INK) => {
  let m = inkCache.get(w + c);
  if (!m) {
    const mm = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
    mm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * INKW;').replace('void main() {', `#define INKW ${w.toFixed(4)}\nvoid main() {`); };
    mm.customProgramCacheKey = () => `ink${w}`;
    inkCache.set(w + c, (m = mm));
  }
  return m;
};
// characters keep their DRAWN colours in every light (owner 2026-12-16: "sobrang dilim at dark red-orange ang mukha"): most of the
// colour comes from self-light (emissive = the drawing itself), the set's light only adds soft cel shading on top, so the strong
// key and the ACES grade can't burn skin into red-orange. Shadows on the floor still come from the 3D body.
const LIT = 0.3, SELF = 1.35;
const toon = (color: string, map?: THREE.Texture, plus = false) => {
  const ink = color === INK;
  const lit = new THREE.Color(map ? '#ffffff' : color).multiplyScalar(ink ? 1 : plus ? 0.42 : LIT);
  const m = new THREE.MeshToonMaterial({ color: lit, map: map ?? null, gradientMap: gradientMap(),
    emissive: map ? '#ffffff' : color, emissiveMap: map ?? null, emissiveIntensity: ink ? 0 : plus ? 0.98 : SELF });
  if ((PC || plus) && !ink) {   // v2: an anime rim light (fresnel) on every character edge: warm, soft, separates them from the set
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rimK = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.6);
        totalEmissiveRadiance += vec3(1.0, 0.86, 0.66) * rimK * 0.38;`);
    };
    m.customProgramCacheKey = () => 'p3d-rim';
  }
  return m;
};

export const Part: React.FC<{ geo: THREE.BufferGeometry; color: string; map?: THREE.Texture; pos?: V3; rot?: V3; scale?: V3; ink?: number }> = ({ geo, color, map, pos, rot, scale, ink: ink0 = INK_W }) => {
  const pen = React.useContext(LineCtx), plus = React.useContext(PlusCtx), ink = +(ink0 * pen.w).toFixed(3);
  const mat = useMemo(() => toon(color, map, plus), [color, map, plus]);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {ink > 0 && <mesh geometry={geo} material={inkMat(ink, pen.c)} />}
    </group>
  );
};

/** a noodle through points (arm or leg) */
function noodle(pts: V3[], r: number) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(c, 20, r, 10, false);
}

const NEUTRAL = { expression: 'neutral', look: [0.3, 0], pupil: 1, fx: [], hairLag: 0, lean: 0, headTilt: 0, lift: 0, squash: 1, shake: 0,
  armL: { s: 0.08, e: 0.1 }, armR: { s: 0.08, e: 0.1 }, legL: { h: 0, k: 0 }, legR: { h: 0, k: 0 } } as unknown as Pose;

export interface Person3DProps {
  design: CastDesign; skin: string; color: string; pants?: string;
  pos?: V3; rotY?: number; height?: number;        // height in metres (default 1.55)
  pose?: Partial<Pose>;                             // a full puppet pose, or just the face (expression, look, blink, talk …)
  track?: Track; frame?: number;                    // OR: acted by puppet.ts like the Blender cast (beats → pose each frame)
  tOffset?: number;                                 // idle clock offset so two people never breathe in sync
  reachL?: V3; reachR?: V3;                         // hand targets in figure units (x right, y up from the ground, z forward)
  inHandL?: React.ReactNode; inHandR?: React.ReactNode;   // a prop held in that hand (metres, origin = the ball hand): it follows every action
  noArm?: 'L' | 'R';                                // leave one arm off (a film draws its own, e.g. the long roulette arm)
  hat?: 'straw' | 'santa' | 'cap';                                    // a 3D hat on the head (straw: wide brim + red band)
  path?: (f: number) => V3;                         // a walk: the position on every frame (wins over pos); the legs stride with the distance covered
}

export const Person3D: React.FC<Person3DProps> = ({ design, skin, color, pants = '#2E3A4E', pos: pos0 = [0, 0, 0], rotY = 0, height = 1.55, pose, track, frame = 0, tOffset = 0, reachL, reachR, path, inHandL, inHandR, hat, noArm }) => {
  // distance walked so far (metres) → figure units, so the walk cycle's feet plant without sliding (puppet.ts stride-matched walk)
  const d = useMemo(() => ({ ...CHANNEL_BODY, ...design }) as CastDesign, [design]);
  let walked = 0;
  if (path) { let prev = path(0); for (let i = 2; i <= frame; i += 2) { const p = path(i); walked += Math.hypot(p[0] - prev[0], p[2] - prev[2]); prev = p; } }
  const pos = path ? path(frame) : pos0;
  const kFig = height / (FIG.headR * 0.85 * 0.74 * 1.24 + 0.78 * FIG.headR * 0.85 * 0.74 + (FIG.thigh + FIG.shin) * LEG_K * 0.98 + 1.28);   // ≈ metres per figure unit
  const P: Pose = { ...NEUTRAL, ...(track ? poseFromTrack(track, frame, 30, walked / kFig) : {}), ...(pose ?? {}) } as Pose;
  // hair bounce (rules/threejs_environment_master.md §5): the hair lags the head on a damped spring — every change of head angle,
  // lift or squash over the last 18 frames rings the spring (overshoot, then settle). Frames render independently, so the
  // spring is a sum over past frames (an impulse response), not a stored state.
  let hairSwing = 0, hairBob = 0;
  if (track) {
    const headAt = (fr: number) => { const q = poseFromTrack(track, Math.max(0, fr), 30, walked / kFig); return [-(q.headTilt ?? 0) - (q.lean ?? 0) * 0.3, (q.lift ?? 0) + ((q.squash ?? 1) - 1) * 0.5] as const; };
    let prev = headAt(frame - 18);
    for (let i = 17; i >= 0; i--) {
      const cur = headAt(frame - i), resp = -Math.exp(-i / 5) * Math.cos(i * 0.75);
      hairSwing += (cur[0] - prev[0]) * resp * 2.2; hairBob += (cur[1] - prev[1]) * resp * 1.6; prev = cur;
    }
    if (path) hairBob += Math.abs(Math.sin(walked / kFig * 2.1)) * 0.012;   // walking bounce
    hairSwing = Math.max(-0.35, Math.min(0.35, hairSwing)); hairBob = Math.max(-0.08, Math.min(0.08, hairBob));
  }
  const t = frame / 30 + tOffset;
  const b = BUILD[(d.troupe as keyof typeof BUILD) ?? 'standard'] ?? BUILD.standard;
  const hip = TH_ + SH_ * 0.98, top = hip + b.h, skull = (d as any).skull as string | undefined, [faceX, faceY] = skullSize(skull), HY = R * 0.78 * faceY, headY = top + HY;
  const k = height / (headY + R * 1.24 * faceY);
  const torso = useMemo(() => torsoOf((d as any).torso, b), [(d as any).torso, b]), line = { w: (d as any).line?.w ?? 1, c: (d as any).line?.c ?? INK };
  const plus = !!(d as any).plus, bare = d.garment === 'sando', long = d.garment === 'blazer' || d.garment === 'barong', darkSkin = useMemo(() => '#' + new THREE.Color(skin).multiplyScalar(0.9).getHexString(), [skin]);
  const hairC = d.hairColor ?? '#1F1A17';

  // bell body: a lathe from the hem up over round shoulders (flattened front to back), painted with the troupe garment drawing
  const skirt = d.garment === 'duster' || d.garment === 'toga';
  const { body, bodyTex } = useMemo(() => {
    const y0 = skirt ? -0.5 : -0.15, p: THREE.Vector2[] = [new THREE.Vector2(0.001, y0)];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, y = y0 + u * (b.h - 0.28 - y0);
      p.push(new THREE.Vector2(torso ? (skirt ? Math.max(torso.at(u), b.b * 1.06 * (1 - u)) : torso.at(u)) : (skirt && y < 0.1 ? b.b * 1.06 : b.b) + (b.s * 1.07 - b.b) * Math.pow(u, 1.6), y));
    }
    for (let i = 1; i <= 7; i++) { const a = (i / 7) * Math.PI / 2; const q = 1 / (torso?.corner ?? 1); p.push(new THREE.Vector2(Math.max(0.001, (torso?.top ?? b.s * 1.07) * Math.cos(a) ** q), b.h - 0.28 + 0.3 * Math.sin(a) ** q)); }
    // front half and back half, each with its own drawing: no collar, buttons, pockets or ID on anyone's back
    const X = b.b * 1.35, Y0 = -0.65, Y1 = b.h + 0.4;
    const g = mergeGeometries([0, 1].map((side) => {
      const q = new THREE.LatheGeometry(p, 24, side ? Math.PI / 2 : -Math.PI / 2, Math.PI), ps = q.attributes.position, uv = q.attributes.uv;
      for (let i = 0; i < ps.count; i++) uv.setXY(i, ((ps.getX(i) + X) / (2 * X) + side) / 2, (ps.getY(i) - Y0) / (Y1 - Y0));
      return q;
    }));
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = Math.round(1024 * (Y1 - Y0) / (2 * X));
    const ctx = cv.getContext('2d')!; ctx.fillStyle = color; ctx.fillRect(0, 0, cv.width, cv.height);
    const plain = { ...d, garment: 'back', kLogo: undefined, necklace: undefined, schoolId: undefined, patch: undefined, stain: undefined, pen: undefined, apron: undefined } as unknown as CastDesign;
    [d, plain].forEach((dd, side) => {
      ctx.save(); ctx.beginPath(); ctx.rect(side * 1024, 0, 1024, cv.height); ctx.clip();
      ctx.translate(512 + side * 1024, cv.height * Y1 / (Y1 - Y0)); ctx.scale(1024 / (2 * X), -1024 / (2 * X));
      drawBody(ctx, dd, color, torso?.draw ?? b, '#F2C230', skin, false, () => { (d as any).ownPrint?.(ctx, b); if (d.print) drawPrint(ctx, d.print, d.printColor ?? '#FFFFFF', (torso?.draw.b ?? b.b) * 2, b.h); });
      (d as any).ownOver?.(ctx, b, side === 1);   // a channel's own outfit, painted over the shirt
      ctx.restore();
    });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    return { body: g, bodyTex: tx };
  }, [b, d, color, skin, torso]);

  // head: the troupe skull as an ellipsoid; the front carries the face + hair-cap drawing (redrawn when the face changes)
  const { head, faceTex, faceCtx } = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 48);
    const W = 1.4 * R, ps = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < ps.count; i++) {
      const x = ps.getX(i) * 1.14 * R, y = ps.getY(i) * 0.94 * R, z = ps.getZ(i) * 0.86 * R;
      ps.setXYZ(i, x, y, z);
      if (z > -0.25 * R) uv.setXY(i, x / (2 * W) + 0.5, y / (2 * W) + 0.5); else uv.setXY(i, 0.01, 0.99);   // back = the hair corner
    }
    g.computeVertexNormals();
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    return { head: warpHead(skull, R, g), faceTex: tx, faceCtx: cv.getContext('2d')! };
  }, [skull]);
  const weep = P.expression === 'crying' || P.expression === 'teary', drip = weep ? Math.floor(t * 8) % 8 : 0;   // tears run in 8 held steps
  const faceKey = JSON.stringify([drip, P.expression, P.look, P.blink, P.talk, P.face, P.fx, P.pupil, d, skin]);
  useMemo(() => {
    const ctx = faceCtx, W = 1.4 * R;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = skin; ctx.fillRect(0, 0, 1024, 1024);
    ctx.save(); ctx.translate(512, 512); ctx.scale(512 / W, -512 / W);
    ctx.save(); ctx.scale(1 / faceX, 1 / faceY); drawFace(ctx, d, P, R, skin, 0); ctx.restore();   // the face keeps its drawing on every head shape
    if (weep) for (const k of [-1, 1]) {   // wet tracks + a drop running down each cheek
      const x = k * R * 0.36, y = -R * 0.14;
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(120,200,245,0.75)'; ctx.lineWidth = R * 0.085; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * R * 0.05, y - R * 0.42); ctx.stroke();
      const q = ((drip + (k > 0 ? 4 : 0)) % 8) / 8, dy = y - R * (0.08 + 0.4 * q), s = R * 0.085;
      ctx.beginPath(); ctx.moveTo(x, dy + s * 1.8); ctx.quadraticCurveTo(x + s * 1.6, dy - s, x, dy - s * 1.1); ctx.quadraticCurveTo(x - s * 1.6, dy - s, x, dy + s * 1.8); ctx.closePath();
      ctx.fillStyle = '#BFE7FA'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.022; ctx.stroke();
    }
    if ((d as any).faceShadow) {   // a face kept in shadow (someone not shown): the features are hidden, the light stops at the chin with a clean cel edge
      const c = new THREE.Color(skin).lerp(new THREE.Color('#1E1A3A'), 0.93).getStyle();
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-W, W); ctx.lineTo(W, W); ctx.lineTo(W, -R * 0.3); ctx.quadraticCurveTo(R * 0.2, -R * 0.72, -W, -R * 0.62); ctx.closePath(); ctx.fill();
    }
    hairCap(ctx, d, R, 0, false);
    ctx.restore();
    ctx.fillStyle = d.hair === 'bald' || d.hair === 'none' ? skin : hairC; ctx.fillRect(0, 0, 40, 40);   // the back of the skull
    faceTex.needsUpdate = true;
  }, [faceKey]);

  const H = useMemo(() => {
    const h = buildHair((d as any).hair3 ?? d.hair ?? 'short', R, d.accent), w = <T extends THREE.BufferGeometry | undefined>(g: T) => (g ? warpHead(skull, R, g) : g);
    return { top: w(h.top), back: w(h.back), tail: w(h.tail), shell: w(h.shell), curls: w(h.curls), tailPivot: warpHead(skull, R, h.tailPivot), extras: h.extras.map((e) => ({ ...e, geo: warpHead(skull, R, e.geo) })) };
  }, [(d as any).hair3, d.hair, d.accent, skull]);
  const hTex = hairTex(hairC);
  const hatGeo = useMemo(() => ({ brim: new THREE.CylinderGeometry(R * 2.05, R * 2.1, R * 0.07, 40), crown: new THREE.CylinderGeometry(R * 0.85, R * 1.0, R * 0.6, 32), band: new THREE.CylinderGeometry(R * 1.01, R * 1.02, R * 0.16, 32) }), []);
  const capGeo = useMemo(() => { const dome = new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(R * 1.24, R * 0.92, R * 1.0); const bill = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); bill.scale(R * 0.78, R * 0.1, R * 0.62); const rim = new THREE.CylinderGeometry(1, 1, R * 0.17, 40, 1, true); rim.scale(R * 1.25, 1, R * 1.01); return { dome, bill, rim }; }, []);
  const ball = useMemo(() => new THREE.SphereGeometry(0.12, 20, 14), []);
  const foot = useMemo(() => { const g = new THREE.SphereGeometry(0.12, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.7, 1.6); return g; }, []);

  // ── skeleton (figure units: x right, y up, z forward) ──
  const breathe = Math.sin(t * Math.PI * 2 * 0.25) * 0.012;
  const lift = P.lift ?? 0, sq = P.squash ?? 1;
  const legs = ([[-1, P.legL], [1, P.legR]] as const).map(([side, L]) => {
    const knee: V3 = [side * 0.17, hip - Math.cos(L.h) * TH_, Math.sin(L.h) * TH_];
    const sa = L.h - L.k, ft: V3 = [side * 0.17, knee[1] - Math.cos(sa) * SH_, knee[2] + Math.sin(sa) * SH_];
    return { geo: noodle([[side * 0.16, hip + 0.05, 0], knee, ft], LIMB * 0.6), ft };
  });
  const ground = Math.min(...legs.map((l) => l.ft[1]));   // lowest foot sits on the floor
  const arms = ([[-1, P.armL, reachL], [1, P.armR, reachR]] as const).map(([side, A, reach]) => {
    let arm = { ...A };
    if (!reach) { const out = 0.42 * Math.max(0, 1 - Math.abs(arm.s) / 0.8); arm = { s: arm.s + out, e: arm.e + out * 1.25 }; }   // troupe: arms hang off the body edge
    const sw = P.swing?.[side < 0 ? 0 : 1] ?? 0;
    const sh: V3 = [side * (torso ? torso.top * 0.93 : b.s), b.h - 0.2, 0];
    let el: V3, hd: V3;
    if (reach) {   // 2-bone IK to the target (relative to the shoulder in body space)
      const tgt: V3 = [reach[0], reach[1] - hip, reach[2]], v = new THREE.Vector3(tgt[0] - sh[0], tgt[1] - sh[1], tgt[2] - sh[2]);
      const dd = Math.min(v.length(), (UP + FO) * 0.99), dir = v.clone().normalize(), mid = new THREE.Vector3(...sh).addScaledVector(dir, dd / 2);
      const bend = Math.sqrt(Math.max(0, UP * UP - (dd / 2) * (dd / 2))), outv = new THREE.Vector3(side, -0.6, -0.2).normalize();
      outv.addScaledVector(dir, -outv.dot(dir)).normalize();
      el = mid.addScaledVector(outv, bend).toArray() as V3; hd = new THREE.Vector3(...sh).addScaledVector(dir, dd).toArray() as V3;
    } else {
      const fz = (a: number) => sw * Math.cos(a) * 0.9;   // walk swing goes forward/back
      const d1: V3 = [side * Math.sin(arm.s), -Math.cos(arm.s), fz(arm.s) + Math.max(0, Math.sin(arm.s)) * 0.15];
      const th = arm.s - arm.e, d2: V3 = [side * Math.sin(th), -Math.cos(th), fz(th) + Math.max(0, -arm.e) * 0.35 + 0.1];
      const n1 = Math.hypot(...d1), n2 = Math.hypot(...d2);
      el = [sh[0] + d1[0] / n1 * UP, sh[1] + d1[1] / n1 * UP, sh[2] + d1[2] / n1 * UP];
      hd = [el[0] + d2[0] / n2 * FO, el[1] + d2[1] / n2 * FO, el[2] + d2[2] / n2 * FO];
    }
    if (!plus) return { geo: noodle([sh, el, hd], LIMB / 2), hd, sleeve: null, cuff: null, rot: 0 };
    const V = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const inn: V3 = [sh[0] - side * 0.1, sh[1] + 0.02, sh[2]], end = long ? V(el, hd, 0.72) : V(sh, el, 0.8);
    return { geo: noodle([inn, el, hd], LIMB * 0.62), hd, sleeve: bare ? null : noodle(long ? [inn, el, end] : [inn, V(sh, el, 0.4), end], LIMB * (long ? 0.86 : 1.02)), cuff: end, rot: Math.atan2(hd[1] - el[1], hd[0] - el[0]) };
  });

  return (
    <PlusCtx.Provider value={plus}><LineCtx.Provider value={line}>
    <group position={pos} rotation={[0, rotY, 0]} scale={k}>
      <group position={[(P.shake ?? 0), lift - ground, 0]} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
        {legs.map((l, i) => <Part key={i} geo={l.geo} color={skirt ? line.c : pants} ink={0.02} />)}
        {legs.map((l, i) => <Part key={i} geo={foot} ink={(d as any).line ? 0.018 : INK_W} color={plus ? (d as any).shoe ?? '#3A2A26' : '#2A2220'} pos={[l.ft[0], l.ft[1] + (plus ? 0.03 : 0), l.ft[2] + 0.06]} />)}
        {plus && legs.map((l, i) => <Part key={i} geo={foot} ink={0.03} color="#F4EEE2" pos={[l.ft[0], l.ft[1], l.ft[2] + 0.06]} scale={[1.08, 0.38, 1.05]} />)}
        <group position={[0, hip, 0]} rotation={[0, 0, -(P.lean ?? 0) * 0.6]} scale={[1 + breathe, 1 - breathe * 0.5, 1]}>
          <Part geo={body} color={color} map={bodyTex} scale={[1, 1, 0.62]} />
          {arms.map((a, i) => (noArm === 'LR'[i] ? null : <Part key={i} geo={a.geo} color={plus ? darkSkin : line.c} ink={plus ? 0.032 : 0.02} />))}
          {arms.map((a, i) => (noArm === 'LR'[i] || !a.sleeve ? null : <group key={i}><Part geo={a.sleeve} color={color} ink={0.034} /><Part geo={ball} color={color} pos={a.cuff!} scale={long ? [0.76, 0.76, 0.76] : [0.9, 0.9, 0.9]} ink={0.034} /></group>))}
          {arms.map((a, i) => (noArm === 'LR'[i] ? null : <Part key={i} geo={ball} color={plus ? darkSkin : line.c} pos={a.hd} ink={plus ? 0.034 : 0.02} />))}
          {plus && arms.map((a, i) => (noArm === 'LR'[i] ? null : <Part key={i} geo={ball} color={darkSkin} pos={[a.hd[0] + Math.cos(a.rot + (i ? 1 : -1)) * 0.115, a.hd[1] + Math.sin(a.rot + (i ? 1 : -1)) * 0.115, a.hd[2] + 0.05]} scale={[0.42, 0.42, 0.42]} ink={0.05} />))}
          {inHandL && <group position={arms[0].hd} scale={1 / k}>{inHandL}</group>}
          {inHandR && <group position={arms[1].hd} scale={1 / k}>{inHandR}</group>}
          <group position={[0, b.h + HY - 0.02, 0.02]} rotation={[0, 0, -(P.headTilt ?? 0) - (P.lean ?? 0) * 0.3]}>
            {/* 3D hair (hair3d.ts): the cap + top locks ride the head, the long locks and the tail swing on the hair spring; a breeze keeps it alive */}
            {H.shell && <Part geo={H.shell} color={hairC} ink={0.02} />}
            {H.curls && <Part geo={H.curls} color={hairC} map={hTex} ink={0.014} />}
            <group position={[0, R * 0.9, 0]} rotation={[hairBob * 0.4, 0, hairSwing * 0.15 + Math.sin(t * 1.7) * 0.006]}>
              {H.top && <group position={[0, -R * 0.9, 0]}><Part geo={H.top} color={hairC} map={hTex} ink={0.014} /></group>}
            </group>
            <group position={[0, R * 0.9, 0]} rotation={[hairBob * 1.5 + Math.sin(t * 1.3) * 0.012, 0, hairSwing * 0.6 + Math.sin(t * 1.1 + 1) * 0.015]}>
              {H.back && <group position={[0, -R * 0.9, 0]}><Part geo={H.back} color={hairC} map={hTex} ink={0.014} /></group>}
            </group>
            <group position={H.tailPivot.toArray()} rotation={[hairBob * 4 + Math.sin(t * 1.4) * 0.04, 0, hairSwing * 1.6 + Math.sin(t * 1.2) * 0.05]}>
              {H.tail && <group position={H.tailPivot.clone().negate().toArray()}><Part geo={H.tail} color={hairC} map={hTex} ink={0.014} /></group>}
            </group>
            {H.extras.map((e, i) => <Part key={i} geo={e.geo} color={e.color || hairC} map={e.color ? undefined : hTex} ink={0.025} />)}
            <Part geo={head} color={skin} map={faceTex} ink={0.05} />
            {hat === 'santa' && <group position={[0, R * 0.72, 0]} rotation={[-0.12, 0, -0.1]}>
              <mesh castShadow><sphereGeometry args={[R * 0.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#D8202E" roughness={0.7} /></mesh>
              <mesh position={[R * 0.3, R * 0.78, 0]} rotation={[0, 0, -0.75]} castShadow><coneGeometry args={[R * 0.5, R * 1.1, 28]} /><meshStandardMaterial color="#D8202E" roughness={0.7} /></mesh>
              <mesh position={[R * 0.86, R * 1.02, 0]} castShadow><sphereGeometry args={[R * 0.22, 20, 14]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[R * 0.88, R * 0.15, 14, 40]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
            </group>}
            {(d as any).moustache && <group position={[0, -R * 0.2, R * 0.86]}>{[-1, 1].map((q) => <Part key={q} geo={ball} color={(d as any).moustache} pos={[q * R * 0.17, 0, 0]} rot={[0, 0, -q * 0.3]} scale={[1.75, 0.62, 0.5]} ink={0.03} />)}</group>}
            {hat === 'cap' && <group position={[0, R * 0.3, -R * 0.02]} rotation={[-0.16, 0, 0]}>
              <Part geo={capGeo.dome} color="#D8302A" ink={0.04} /><Part geo={capGeo.bill} color="#B8221E" pos={[0, R * 0.06, -R * 1.0]} rot={[0.12, 0, 0]} ink={0.035} />
              <Part geo={capGeo.rim} color="#B8221E" pos={[0, R * 0.05, 0]} ink={0.03} /><Part geo={ball} color="#B8221E" pos={[0, R * 0.92, 0]} scale={[0.6, 0.4, 0.6]} ink={0.03} />
            </group>}
            {hat === 'straw' && <group position={[0, R * 0.62, -0.02]} rotation={[-0.08, 0, 0.04]}>
              <Part geo={hatGeo.brim} color="#E8C46A" />
              <Part geo={hatGeo.crown} color="#E3BC5E" pos={[0, R * 0.32, 0]} />
              <Part geo={hatGeo.band} color="#C8302A" pos={[0, R * 0.12, 0]} ink={0.015} />
            </group>}
          </group>
        </group>
      </group>
    </group>
    </LineCtx.Provider></PlusCtx.Provider>
  );
};
