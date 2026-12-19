/**
 * AnimalFigure — 2D cartoon animals (cow, lion) for the Blender pipeline (v4.6).
 *  .
 * Same look as our people: flat colour, thick dark ink outline (slightly wobbly = hand drawn), black-dot stickman eyes.
 * One card per animal; Blender maps the PNG sequence onto a lit, shadow-casting camera-facing card (cast.py).
 *
 * state (per frame, computed in Python):  { mood:'neutral'|'fierce'|'scared'|'smug', pupil, pitch, crouch, gait, tail, blink,
 *   reveal, dx, dz, yaw }   spec: { kind:'cow'|'lion', coat, mark:'none'|'eyes'|'cross', tag, cap, napkin, seed }
 * view: [dir, turn, back, dist, cosv, side]  (cosv>0 = facing the camera)
 */
import { NEXUS_CANVAS } from './NexusFigure';

export interface AnimalSpec { kind: 'cow' | 'lion' | 'trophy' | 'chicken' | 'horse' | 'dog' | 'gull'; headless?: boolean; bow?: boolean; coat?: string; mark?: 'none' | 'eyes' | 'cross'; tag?: boolean; cap?: boolean; napkin?: boolean; seed?: number }
export interface AnimalState { mood?: string; pupil?: number; pitch?: number; crouch?: number; gait?: number; tail?: number; blink?: number; reveal?: number; dx?: number; dz?: number; yaw?: number; cap?: number; napkin?: number }

const INK = '#2B1810';
const COATS: Record<string, [string, string]> = { holstein: ['#F6F1E6', '#2A2523'], brown: ['#9A6240', '#F1E4CC'], tan: ['#D2AA78', '#8A5E3A'], zebra: ['#F6F1E6', '#1A1A1E'] };
const PINK = '#F4A9A4', HORN = '#F5EBCF';

type Ctx = CanvasRenderingContext2D;

const rnd = (seed: number, i: number) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Fill shapes with a shared thick outline: stroke them all first (2x width), then fill them all (union outline). */
function ink(ctx: Ctx, shapes: ((c: Ctx) => void)[], fill: string, lw: number, strokeOnly = false) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = lw * 2;
  for (const s of shapes) { ctx.beginPath(); s(ctx); ctx.stroke(); }
  if (strokeOnly) return;
  ctx.fillStyle = fill;
  for (const s of shapes) { ctx.beginPath(); s(ctx); ctx.fill(); }
}
const ell = (x: number, y: number, rx: number, ry: number, rot = 0) => (c: Ctx) => { c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
const poly = (pts: [number, number][]) => (c: Ctx) => { c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); };

function dot(ctx: Ctx, x: number, y: number, r: number, col = INK) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
function brow(ctx: Ctx, x: number, y: number, w: number, tilt: number, lw: number) { // tilt>0 raises the OUTER end (fierce: inner end down)
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - tilt * w * 0.5); ctx.lineTo(x + w / 2, y + tilt * w * 0.5);
  ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.6; ctx.lineCap = 'round'; ctx.stroke();
}
const browTilt = (mood?: string) => (mood === 'fierce' ? 0.75 : mood === 'scared' ? -0.6 : mood === 'smug' ? 0.2 : 0);

function leg(ctx: Ctx, hx: number, hy: number, len: number, w: number, ang: number, fur: string, hoof: string, paw: string | null, lw: number) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
  const sh = poly([[-w * 0.55, 0.05], [w * 0.55, 0.05], [w * 0.42, -len * 0.86], [-w * 0.42, -len * 0.86]]);
  ink(ctx, [sh, ell(0, 0.02, w * 0.55, w * 0.4)], fur, lw);
  const h = ell(w * 0.12, -len * 0.9, w * 0.62, paw ? w * 0.4 : w * 0.3);
  ink(ctx, [h], paw ?? hoof, lw);
  ctx.restore();
}

export function drawAnimal(ctx: Ctx, spec: AnimalSpec, st: AnimalState, view: number[], t: number, res: number) {
  const W = NEXUS_CANVAS.w * res, H = NEXUS_CANVAS.h * res;
  const U = 160 * res;
  ctx.clearRect(0, 0, W, H);
  const [dir, , , dist, cosv = 0, side = 1] = view;
  ctx.save();
  ctx.translate(W / 2, H - 40 * res); ctx.scale(U, -U);   // y up, units = figure units, ground at y=0
  const lw = 0.055;
  const kind = spec.kind;
  const sgn = (dir ?? 1) >= 0 ? 1 : -1;
  const gait = st.gait ?? 0;
  const ph = (dist ?? 0) * 1.5;
  const c = cosv;
  const mode: 'front' | 'rear' | 'side' = c > 0.62 ? 'front' : c < -0.62 ? 'rear' : 'side';
  const threeQ = mode === 'side' && c > 0.12;   // side body + head turned to the viewer
  if (mode === 'side') ctx.scale(sgn, 1);
  if (mode === 'rear') ctx.translate(sgn * 0.12 * (1 + c) * 2, 0);
  if (kind === 'cow') cow(ctx, spec, st, mode, threeQ, ph, gait, t, lw, c);
  else if (kind === 'chicken') chicken(ctx, spec, st, mode, ph, gait, t, lw);
  else if (kind === 'dog') dog(ctx, spec, st, mode, ph, gait, t, lw);
  else if (kind === 'gull') gull(ctx, spec, st, mode, ph, gait, t, lw);
  else if (kind === 'horse' && (spec.coat ?? '').startsWith('mule')) mule(ctx, spec, st, mode, ph, gait, t, lw);
  else if (kind === 'horse') horse(ctx, spec, st, mode, ph, gait, t, lw);
  else lion(ctx, spec, st, mode, threeQ, ph, gait, t, lw, c);
  ctx.restore();
}


// ── CHICKEN — bean body, orange legs, stump neck when headless ─────
function chicken(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, ph: number, gait: number, t: number, lw: number) {
  const sd = spec.seed ?? 1;
  const body = '#F4E9D2', wing = '#E6D2AC', LEG = '#F29A2E', COMB = '#E5483A';
  const bob = Math.abs(Math.sin(ph)) * 0.06 * gait;
  const breathe = Math.sin(t * 2.6) * 0.02;
  const peck = Math.max(0, st.pitch ?? 0);                          // pecking dip
  const strut = Math.sin(ph) * 0.35 * gait;
  const tailW = Math.sin(t * 3 + sd) * 0.05;
  const legs = (xs: number[]) => xs.forEach((x, k) => {
    const a = (k % 2 ? -1 : 1) * strut;
    ctx.save(); ctx.translate(x, 0.95); ctx.rotate(a);
    ink(ctx, [poly([[-0.045, 0], [0.045, 0], [0.04, -0.85], [-0.04, -0.85]])], LEG, lw * 0.8);
    ink(ctx, [poly([[-0.2, -0.9], [0.12, -0.9], [0.3, -0.84], [0.12, -0.8], [-0.2, -0.82]])], LEG, lw * 0.8);
    ctx.restore();
  });
  const cartoonEye = (x: number, y: number, r: number) => { dot(ctx, x, y, r, '#111'); };
  ctx.save(); ctx.translate(0, bob);
  if (mode === 'side') {
    legs([-0.12, 0.28]);
    ctx.save(); ctx.translate(-0.78, 1.9); ctx.rotate(0.15 + tailW);   // tail feathers
    for (const [a, col] of [[-0.35, wing], [0.0, '#C98A4B'], [0.35, wing]] as [number, string][]) { ctx.save(); ctx.rotate(a); ink(ctx, [ell(-0.28, 0.2, 0.42, 0.16, 0.6)], col, lw); ctx.restore(); }
    ctx.restore();
    ink(ctx, [ell(0, 1.55 + breathe, 0.95, 0.72 + breathe, 0.12)], body, lw);              // body
    ink(ctx, [ell(-0.12, 1.5, 0.52, 0.34, 0.3 + tailW * 0.5)], wing, lw);                    // wing
    ctx.save(); ctx.translate(0.55, 1.95 - peck * 0.7); ctx.rotate(-peck * 0.7);
    if (spec.headless) {                                                                      // neck stump: flat cap, no gore
      ink(ctx, [poly([[-0.2, -0.1], [0.2, -0.1], [0.17, 0.42], [-0.17, 0.42]])], body, lw);
      ink(ctx, [ell(0, 0.42, 0.18, 0.07)], '#E8776A', lw * 0.8);
      if (spec.bow) bow(ctx, 0, 0.12, lw);
    } else {
      ink(ctx, [poly([[-0.2, -0.1], [0.2, -0.1], [0.16, 0.5], [-0.16, 0.5]])], body, lw);
      ink(ctx, [ell(0.05, 0.72, 0.36, 0.34)], body, lw);
      ink(ctx, [ell(0.0, 1.06, 0.1, 0.12), ell(0.12, 1.04, 0.1, 0.13)], COMB, lw * 0.9);
      ink(ctx, [poly([[0.34, 0.76], [0.68, 0.7], [0.34, 0.6]])], '#F6B42A', lw * 0.9);
      cartoonEye(0.2, 0.82, 0.055);
    }
    ctx.restore();
    ctx.restore(); return;
  }
  legs([-0.28, 0.28]);                                                                         // front / rear view
  ctx.save(); if (mode === 'rear') { for (const [a, col] of [[-0.5, wing], [0, '#C98A4B'], [0.5, wing]] as [number, string][]) { ctx.save(); ctx.translate(0, 1.7); ctx.rotate(a + tailW); ink(ctx, [ell(0, 0.5, 0.17, 0.46)], col, lw); ctx.restore(); } } ctx.restore();
  ink(ctx, [ell(0, 1.55 + breathe, 0.8, 0.78 + breathe)], body, lw);
  ink(ctx, [ell(-0.62, 1.5, 0.2, 0.42, 0.25), ell(0.62, 1.5, 0.2, 0.42, -0.25)], wing, lw);
  ctx.save(); ctx.translate(0, 2.1 - peck * 0.6);
  if (spec.headless) {
    ink(ctx, [poly([[-0.22, -0.15], [0.22, -0.15], [0.18, 0.36], [-0.18, 0.36]])], body, lw);
    ink(ctx, [ell(0, 0.36, 0.2, 0.08)], '#E8776A', lw * 0.8);
    if (spec.bow) bow(ctx, 0, 0.08, lw);
  } else {
    ink(ctx, [ell(0, 0.35, 0.4, 0.38)], body, lw);
    ink(ctx, [ell(0, 0.75, 0.1, 0.14), ell(-0.14, 0.7, 0.09, 0.12), ell(0.14, 0.7, 0.09, 0.12)], COMB, lw * 0.9);
    ink(ctx, [poly([[-0.1, 0.3], [0.1, 0.3], [0, 0.12]])], '#F6B42A', lw * 0.9);
    cartoonEye(-0.17, 0.4, 0.05); cartoonEye(0.17, 0.4, 0.05);
  }
  ctx.restore();
  ctx.restore();
}
function bow(ctx: Ctx, x: number, y: number, lw: number) {
  ink(ctx, [poly([[x, y], [x - 0.26, y + 0.14], [x - 0.26, y - 0.14]]), poly([[x, y], [x + 0.26, y + 0.14], [x + 0.26, y - 0.14]])], '#E5483A', lw * 0.8);
  ink(ctx, [ell(x, y, 0.07, 0.07)], '#B52A20', lw * 0.8);
}

// ── COW (v2, 2026-11-24: brand-new design — chunky, big head, rounded, blob patches) ─────────────────
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number) => (c: Ctx) => {
  c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.quadraticCurveTo(x1, y0, x1, y0 + r); c.lineTo(x1, y1 - r); c.quadraticCurveTo(x1, y1, x1 - r, y1);
  c.lineTo(x0 + r, y1); c.quadraticCurveTo(x0, y1, x0, y1 - r); c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0); c.closePath();
};
/** hand-drawn blob (wobbly circle) for coat patches */
function blob(c: Ctx, cx: number, cy: number, r: number, sd: number, k: number) {
  const n = 9; c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, rr = r * (0.72 + 0.5 * rnd(sd, k * 31 + (i % n)));
    const x = cx + Math.cos(a) * rr * 1.15, y = cy + Math.sin(a) * rr * 0.9;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath();
}
const dark2 = (f: string) => shadeHex(f, -0.12);

function cow(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, threeQ: boolean, ph: number, gait: number, t: number, lw: number, c: number) {
  const [base, spot] = COATS[spec.coat ?? 'holstein'];
  const fur = base, dark = shadeHex(base, -0.16);
  const sw = (o: number) => Math.sin(ph + o) * 0.5 * gait;
  const breathe = Math.sin(t * 2.4) * 0.018;
  const tail = (st.tail ?? 0) + Math.sin(t * 2.2 + (spec.seed ?? 0)) * 0.14;
  const sd = spec.seed ?? 1;
  const hasSpots = (spec.coat ?? 'holstein') !== 'tan';
  const patches = (clip: (c: Ctx) => void, x0: number, x1: number, y0: number, y1: number, n: number) => {
    if (!hasSpots) return;
    ctx.save(); ctx.beginPath(); clip(ctx); ctx.clip();
    if (spec.coat === 'zebra') {   // v4.9: bold stripes instead of blobs
      ctx.strokeStyle = spot; ctx.lineCap = 'round';
      const step = Math.max(0.2, (x1 - x0) / (n * 1.4));
      for (let xx = x0 - 0.2; xx < x1 + 0.4; xx += step) { ctx.lineWidth = 0.1 + 0.07 * rnd(sd, Math.round(xx * 10)); ctx.beginPath(); ctx.moveTo(xx, y1 + 0.2); ctx.lineTo(xx + 0.22, (y0 + y1) / 2); ctx.lineTo(xx - 0.05, y0 - 0.2); ctx.stroke(); }
      ctx.restore(); return;
    }
    for (let i = 0; i < n; i++) {
      blob(ctx, x0 + rnd(sd, i) * (x1 - x0), y0 + rnd(sd, i + 9) * (y1 - y0), 0.26 + rnd(sd, i + 3) * 0.3, sd, i);
      ctx.fillStyle = spot; ctx.fill();
    }
    ctx.restore();
  };
  const hoofLeg = (x: number, y: number, len: number, w: number, a: number, col: string) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ink(ctx, [rrect(-w / 2, -len, w / 2, 0.1, w * 0.3)], col, lw);
    ink(ctx, [rrect(-w * 0.58, -len - 0.02, w * 0.58, -len + 0.2, w * 0.2)], '#3A2A24', lw * 0.9);
    ctx.restore();
  };
  if (mode === 'side') {
    const bob = Math.abs(Math.sin(ph)) * 0.05 * gait;
    ctx.save(); ctx.translate(0, bob);
    hoofLeg(0.55, 1.25, 1.25, 0.4, sw(Math.PI), dark); hoofLeg(-1.05, 1.25, 1.25, 0.42, sw(0), dark);
    ctx.save(); ctx.translate(-1.68, 2.3); ctx.rotate(0.5 + tail);
    ink(ctx, [poly([[-0.05, 0], [0.05, 0], [0.04, -1.05], [-0.04, -1.05]])], fur, lw);
    ink(ctx, [ell(0, -1.18, 0.16, 0.26)], spot === '#2A2523' ? '#2A2523' : '#5A3A22', lw);
    ctx.restore();
    const body = rrect(-1.75, 1.05 - breathe, 1.5, 2.62 + breathe, 0.72);
    ink(ctx, [body], fur, lw);
    patches(body, -1.7, 1.4, 1.2, 2.5, 6);
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(-1.8, 1.0, 3.4, 0.4); ctx.restore();
    ink(ctx, [ell(-0.5, 1.02, 0.3, 0.17)], PINK, lw);
    for (const x of [-0.6, -0.4]) ink(ctx, [ell(x, 0.84, 0.05, 0.1)], PINK, lw * 0.8);
    hoofLeg(0.95, 1.25, 1.25, 0.4, sw(0), fur); hoofLeg(-0.55, 1.25, 1.25, 0.42, sw(Math.PI), fur);
    const pitch = st.pitch ?? 0;
    ink(ctx, [ell(1.45, 2.2, 0.6, 0.55, -0.3)], fur, lw);
    ctx.save(); ctx.translate(1.95, 2.28 - pitch * 0.6); ctx.rotate(-pitch * 0.9);
    cowHead(ctx, spec, st, true, lw, fur, t);
    ctx.restore();
    ctx.restore();
  } else if (mode === 'front') {
    hoofLeg(-0.52, 1.2, 1.2, 0.42, sw(0), fur); hoofLeg(0.52, 1.2, 1.2, 0.42, sw(Math.PI), fur);
    const body = rrect(-1.05, 1.0, 1.05, 2.5 + breathe, 0.7);
    ink(ctx, [body], fur, lw); patches(body, -1.0, 1.0, 1.1, 2.4, 4);
    ink(ctx, [ell(0, 1.02, 0.28, 0.14)], PINK, lw);
    ctx.save(); ctx.translate(0, 2.35 - (st.pitch ?? 0) * 0.3); cowHead(ctx, spec, st, false, lw, fur, t); ctx.restore();
  } else {  // rear: a big round rump with the painted marks
    hoofLeg(-0.55, 1.15, 1.15, 0.44, sw(0), dark); hoofLeg(0.55, 1.15, 1.15, 0.44, sw(Math.PI), dark);
    ink(ctx, [ell(-0.78, 2.72, 0.28, 0.16, 0.5), ell(0.78, 2.72, 0.28, 0.16, -0.5)], fur, lw);
    const body = (cc: Ctx) => { cc.ellipse(0, 1.85, 1.15, 1.0, 0, 0, Math.PI * 2); };
    ink(ctx, [body, ell(0, 1.4, 1.0, 0.72)], fur, lw);
    patches(body, -0.9, 0.9, 1.2, 2.6, 5);
    ink(ctx, [ell(0, 1.02, 0.3, 0.17)], PINK, lw);
    const rv = spec.mark === 'none' || !spec.mark ? 0 : (st.reveal ?? 1);
    if (spec.mark === 'eyes') for (const s2 of [-1, 1]) {
      const k = Math.max(0, Math.min(1, rv * 2 - (s2 < 0 ? 0 : 1)));
      if (k <= 0) continue;
      ctx.save(); ctx.translate(s2 * 0.47, 1.98); ctx.scale(k, k * (1 - (st.blink ?? 0) * 0.92));
      ink(ctx, [ell(0, 0, 0.34, 0.38)], '#FFFFFF', lw * 1.1);
      dot(ctx, (st.dx ?? 0) * 0.6, (st.dz ?? 0) * 0.6, 0.16);
      brow(ctx, 0, 0.48, 0.52, s2 * -0.5 * (st.mood === 'smug' ? 0.4 : 0.8) * -1, lw);
      ctx.restore();
    }
    if (spec.mark === 'cross') {
      const k = Math.max(0, Math.min(1, rv));
      ctx.save(); ctx.translate(0, 1.95); ctx.scale(k, k);
      ink(ctx, [ell(0, 0, 0.6, 0.56)], '#FFFFFF', lw);
      ctx.strokeStyle = INK; ctx.lineWidth = 0.17; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.37, -0.35); ctx.lineTo(0.37, 0.35); ctx.moveTo(0.37, -0.35); ctx.lineTo(-0.37, 0.35); ctx.stroke();
      ctx.restore();
    }
    ctx.save(); ctx.translate(0, 2.45); ctx.rotate(tail * 0.6);
    ink(ctx, [poly([[-0.05, 0], [0.05, 0], [0.04, -1.0], [-0.04, -1.0]])], fur, lw);
    ink(ctx, [ell(0, -1.12, 0.15, 0.26)], spot === '#2A2523' ? '#2A2523' : '#5A3A22', lw);
    ctx.restore();
  }
}

/** one big cartoon head: side (profile, facing +x) or front */
function cowHead(ctx: Ctx, spec: AnimalSpec, st: AnimalState, side: boolean, lw: number, fur: string, t: number) {
  const bl = st.blink ?? 0, pup = st.pupil ?? 1;
  const spotCol = spec.coat === 'zebra' ? '#1A1A1E' : spec.coat === 'brown' ? '#F1E4CC' : spec.coat === 'tan' ? '#8A5E3A' : '#2A2523';
  const hasSpot = spec.coat !== 'tan';
  const zeb = spec.coat === 'zebra';
  const NOSE = zeb ? '#4A4A52' : PINK;
  const flop = Math.sin(t * 3 + (spec.seed ?? 0)) * 0.05;
  if (side) {
    if (spec.coat === 'zebra') ink(ctx, [poly([[-0.2, 0.4], [0.02, 0.46], [-0.02, 0.9], [-0.22, 0.8]])], '#1A1A1E', lw * 0.9); else ink(ctx, [poly([[-0.05, 0.42], [0.2, 0.46], [0.12, 0.98], [-0.2, 0.86]])], HORN, lw * 0.9);
    ink(ctx, [ell(-0.34, 0.12 + flop, 0.34, 0.17, 0.55 + flop)], dark2(fur), lw);
    ink(ctx, [ell(-0.36, 0.1 + flop, 0.2, 0.08, 0.55 + flop)], zeb ? '#2A2A30' : PINK, lw * 0.5);
    ink(ctx, [ell(0, 0, 0.66, 0.56)], fur, lw);
    if (hasSpot && spec.coat === 'zebra') { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.66, 0.56, 0, 0, Math.PI * 2); ctx.clip(); ctx.strokeStyle = spotCol; ctx.lineWidth = 0.1; for (const xx of [-0.45, -0.2, 0.05]) { ctx.beginPath(); ctx.moveTo(xx, 0.6); ctx.lineTo(xx + 0.12, -0.6); ctx.stroke(); } ctx.restore(); }
    else if (hasSpot) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.66, 0.56, 0, 0, Math.PI * 2); ctx.clip(); blob(ctx, -0.12, 0.2, 0.3, spec.seed ?? 1, 2); ctx.fillStyle = spotCol; ctx.fill(); ctx.restore(); }
    ink(ctx, [rrect(0.3, -0.5, 1.0, 0.08, 0.26)], NOSE, lw);
    dot(ctx, 0.9, -0.12, 0.04); dot(ctx, 0.76, -0.14, 0.035);
    ctx.beginPath(); ctx.moveTo(0.52, -0.37); ctx.quadraticCurveTo(0.72, -0.46, 0.9, -0.36); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.9; ctx.stroke();
    dot(ctx, 0.22, 0.14, 0.1 * pup * (1 - bl * 0.85));
    brow(ctx, 0.22, 0.33, 0.32, browTilt(st.mood) * -1, lw);
    if (spec.tag) ink(ctx, [poly([[-0.5, 0.0], [-0.34, 0.0], [-0.34, -0.2], [-0.5, -0.2]])], '#F5C518', lw * 0.6);
    if (spec.cap || (st.cap ?? 0) > 0.5) dunce(ctx, 0.0, 0.5, lw);
  } else {
    for (const s2 of [-1, 1]) {
      ink(ctx, [poly([[s2 * 0.3, 0.46], [s2 * 0.5, 0.42], [s2 * 0.62, 0.98], [s2 * 0.36, 0.88]])], HORN, lw * 0.9);
      ink(ctx, [ell(s2 * 0.78, 0.1 + flop * s2, 0.34, 0.16, s2 * (0.35 + flop))], dark2(fur), lw);
      ink(ctx, [ell(s2 * 0.78, 0.1 + flop * s2, 0.2, 0.08, s2 * (0.35 + flop))], zeb ? '#2A2A30' : PINK, lw * 0.5);
    }
    ink(ctx, [ell(0, 0.04, 0.7, 0.62)], fur, lw);
    if (hasSpot && !zeb) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0.04, 0.7, 0.62, 0, 0, Math.PI * 2); ctx.clip(); blob(ctx, 0.3, 0.22, 0.3, spec.seed ?? 1, 3); ctx.fillStyle = spotCol; ctx.fill(); ctx.restore(); }
    if (zeb) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0.04, 0.7, 0.62, 0, 0, Math.PI * 2); ctx.clip(); ctx.strokeStyle = '#1A1A1E'; ctx.lineWidth = 0.1; for (const xx of [-0.5, -0.25, 0.25, 0.5]) { ctx.beginPath(); ctx.moveTo(xx, 0.6); ctx.lineTo(xx * 0.8, -0.6); ctx.stroke(); } ctx.restore(); ink(ctx, [poly([[-0.14, 0.55], [0.14, 0.55], [0.1, 1.0], [0, 0.85], [-0.1, 1.0]])], '#1A1A1E', lw * 0.8); }
    ink(ctx, [ell(0, -0.36, 0.48, 0.34)], NOSE, lw);
    dot(ctx, -0.16, -0.32, 0.045); dot(ctx, 0.16, -0.32, 0.045);
    ctx.beginPath(); ctx.moveTo(-0.24, -0.5); ctx.quadraticCurveTo(0, -0.58, 0.24, -0.5); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.9; ctx.stroke();
    for (const s2 of [-1, 1]) {
      dot(ctx, s2 * 0.3, 0.14, 0.1 * pup * (1 - bl * 0.85));
      brow(ctx, s2 * 0.3, 0.34, 0.3, browTilt(st.mood) * s2 * -1 * -1, lw);
    }
    if (spec.tag) ink(ctx, [poly([[0.58, 0.28], [0.72, 0.28], [0.72, 0.12], [0.58, 0.12]])], '#F5C518', lw * 0.6);
    if (spec.cap || (st.cap ?? 0) > 0.5) dunce(ctx, 0, 0.6, lw);
  }
}

function dunce(ctx: Ctx, x: number, y: number, lw: number) {
  ink(ctx, [poly([[x - 0.26, y], [x + 0.26, y], [x + 0.05, y + 0.7]])], '#F5C518', lw * 0.8);
  ctx.beginPath(); ctx.moveTo(x - 0.2, y + 0.12); ctx.lineTo(x + 0.2, y + 0.12); ctx.strokeStyle = '#E53935'; ctx.lineWidth = 0.09; ctx.stroke();
  dot(ctx, x + 0.06, y + 0.72, 0.07, '#E53935');
}

// ── LION ────────────────────────────────────────────────────────────────────
function lion(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, threeQ: boolean, ph: number, gait: number, t: number, lw: number, c: number) {
  const fur = '#EDA94A', dark = shadeHex(fur, -0.2), belly = '#F7DFAA', mane = '#8F4B1F', mane2 = '#BA6A2C';
  const crouch = st.crouch ?? 0;
  const sw = (o: number) => Math.sin(ph + o) * 0.5 * gait;
  const tail = (st.tail ?? 0) + Math.sin(t * 2.0) * 0.14;
  const drop = crouch * 0.42;
  const breathe = Math.sin(t * 3) * 0.015;
  const sunburst = (cx: number, cy: number, R: number) => {
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; ink(ctx, [poly([[cx + Math.cos(a - 0.2) * R * 0.8, cy + Math.sin(a - 0.2) * R * 0.8], [cx + Math.cos(a) * R * 1.28, cy + Math.sin(a) * R * 1.28], [cx + Math.cos(a + 0.2) * R * 0.8, cy + Math.sin(a + 0.2) * R * 0.8]])], mane, lw); }
    for (let k = 0; k < 14; k++) { const a = ((k + 0.5) / 14) * Math.PI * 2; ink(ctx, [poly([[cx + Math.cos(a - 0.2) * R * 0.7, cy + Math.sin(a - 0.2) * R * 0.7], [cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12], [cx + Math.cos(a + 0.2) * R * 0.7, cy + Math.sin(a + 0.2) * R * 0.7]])], mane2, lw); }
    ink(ctx, [ell(cx, cy, R * 0.92, R * 0.92)], mane, lw);
  };
  const face = (cx: number, cy: number, front: boolean) => {
    ink(ctx, [ell(cx, cy, 0.55, 0.52)], fur, lw);
    for (const sd of [-1, 1]) ink(ctx, [ell(cx + sd * 0.26, cy - 0.16, 0.2, 0.17)], belly, lw * 0.7);
    for (const sd of [-1, 1]) { ink(ctx, [ell(cx + sd * 0.46, cy + 0.46, 0.15, 0.13)], fur, lw * 0.8); }
    for (const sd of [-1, 1]) {
      dot(ctx, cx + sd * 0.2, cy + 0.1, 0.075 * (st.pupil ?? 1) * (1 - (st.blink ?? 0) * 0.8));
      brow(ctx, cx + sd * 0.2, cy + 0.27, 0.3, browTilt(st.mood) * sd * -1 * -1, lw);
    }
    ink(ctx, [poly([[cx - 0.1, cy - 0.04], [cx + 0.1, cy - 0.04], [cx, cy - 0.15]])], '#3A1E14', lw * 0.5);
    ctx.beginPath(); ctx.moveTo(cx, cy - 0.15); ctx.lineTo(cx, cy - 0.26); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 0.22, cy - 0.3); ctx.quadraticCurveTo(cx, cy - 0.22, cx + 0.22, cy - 0.3); ctx.stroke();
    if (st.mood !== 'scared') for (const sd of [-1, 1]) ink(ctx, [poly([[cx + sd * 0.1, cy - 0.27], [cx + sd * 0.19, cy - 0.27], [cx + sd * 0.14, cy - 0.42]])], '#FFFFFF', lw * 0.5);
    ctx.beginPath(); ctx.moveTo(cx + 0.18, cy + 0.34); ctx.lineTo(cx + 0.3, cy + 0.02); ctx.strokeStyle = '#F6E3C0'; ctx.lineWidth = 0.035; ctx.stroke();   // scar
    void front;
  };
  if (mode === 'side') {
    ctx.save(); ctx.translate(0, -drop + breathe);
    leg(ctx, 0.62, 1.3, 1.25, 0.3, sw(Math.PI) - crouch * 0.4, dark, '#2B2220', belly, lw);
    leg(ctx, -0.95, 1.3, 1.25, 0.32, sw(0) + crouch * 0.4, dark, '#2B2220', belly, lw);
    ctx.save(); ctx.translate(-1.75, 1.7 - 0.1 * crouch); ctx.rotate(0.3 + tail - crouch * 0.4);
    ink(ctx, [poly([[-0.05, 0], [0.05, 0], [0.04, -1.1], [-0.04, -1.1]]), ell(0, -1.2, 0.14, 0.26)], fur, lw);
    ink(ctx, [ell(0, -1.24, 0.15, 0.24)], mane, lw);
    ctx.restore();
    const body = [ell(-0.25, 1.72, 1.5, 0.62), ell(-1.15, 1.65, 0.6, 0.6), ell(0.85, 1.78, 0.62, 0.68)];
    ink(ctx, body, fur, lw);
    ink(ctx, [ell(-0.1, 1.25, 1.1, 0.2)], belly, lw * 0.7);
    leg(ctx, 0.95, 1.3, 1.25, 0.3, sw(0) - crouch * 0.4, fur, '#2B2220', belly, lw);
    leg(ctx, -0.55, 1.3, 1.25, 0.32, sw(Math.PI) + crouch * 0.4, fur, '#2B2220', belly, lw);
    const pitch = st.pitch ?? 0;
    ctx.save(); ctx.translate(1.6, 2.05 - pitch * 0.2 - crouch * 0.1); ctx.rotate(-pitch * 0.7);
    sunburst(0, 0, 0.78); face(0.08, 0, false);
    ctx.restore();
    ctx.restore();
  } else if (mode === 'front') {
    ctx.save(); ctx.translate(0, -drop + breathe);
    leg(ctx, -0.34, 1.2, 1.2, 0.32, sw(0), fur, '#2B2220', belly, lw);
    leg(ctx, 0.34, 1.2, 1.2, 0.32, sw(Math.PI), fur, '#2B2220', belly, lw);
    ink(ctx, [ell(0, 1.6, 0.95, 0.82)], fur, lw);
    ink(ctx, [ell(0, 1.3, 0.55, 0.45)], belly, lw * 0.7);
    ctx.save(); ctx.translate(0, 2.25 - (st.pitch ?? 0) * 0.25);
    sunburst(0, 0, 1.0); face(0, 0, true);
    ctx.restore();
    if (st.napkin || spec.napkin) ink(ctx, [poly([[-0.3, 1.65], [0.3, 1.65], [0.22, 1.2], [-0.22, 1.2]])], '#F5F5F5', lw * 0.7);
    ctx.restore();
  } else { // rear
    ctx.save(); ctx.translate(0, -drop + breathe);
    ink(ctx, [ell(0, 2.2, 0.9, 0.8)], mane, lw);
    for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + 0.8 * k / 8); ink(ctx, [poly([[Math.cos(a - 0.14) * 0.8, 2.2 + Math.sin(a - 0.14) * 0.7], [Math.cos(a) * 1.15, 2.2 + Math.sin(a) * 1.0], [Math.cos(a + 0.14) * 0.8, 2.2 + Math.sin(a + 0.14) * 0.7]])], k % 2 ? mane2 : mane, lw); }
    leg(ctx, -0.4, 1.15, 1.15, 0.34, sw(0), dark, '#2B2220', belly, lw);
    leg(ctx, 0.4, 1.15, 1.15, 0.34, sw(Math.PI), dark, '#2B2220', belly, lw);
    ink(ctx, [ell(0, 1.6, 0.92, 0.82)], fur, lw);
    ctx.save(); ctx.translate(0, 1.9); ctx.rotate(tail * 0.5);
    ink(ctx, [poly([[-0.05, 0], [0.05, 0], [0.04, -0.9], [-0.04, -0.9]]), ell(0, -1.0, 0.14, 0.24)], fur, lw);
    ink(ctx, [ell(0, -1.02, 0.15, 0.23)], mane, lw);
    ctx.restore();
    ctx.restore();
  }
}

function shadeHex(hex: string, k: number) {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** A mounted lion head on a wooden plaque (the farmers' trophy wall). Static card. */
export function drawTrophy(ctx: Ctx, st: AnimalState, t: number, res: number) {
  const W = NEXUS_CANVAS.w * res, H = NEXUS_CANVAS.h * res, U = 160 * res, lw = 0.055;
  ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H - 40 * res); ctx.scale(U, -U);
  const cy = 2.2;
  ink(ctx, [poly([[-1.35, cy - 1.35], [1.35, cy - 1.35], [1.35, cy + 1.35], [-1.35, cy + 1.35]])], '#7A4C2A', lw * 1.2);
  ink(ctx, [poly([[-1.15, cy - 1.15], [1.15, cy - 1.15], [1.15, cy + 1.15], [-1.15, cy + 1.15]])], '#A06A3C', lw * 0.8);
  const fur = '#EDA94A', belly = '#F7DFAA', mane = '#8F4B1F', mane2 = '#BA6A2C';
  const R = 0.78;
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; ink(ctx, [poly([[Math.cos(a - 0.2) * R * 0.8, cy + Math.sin(a - 0.2) * R * 0.8], [Math.cos(a) * R * 1.22, cy + Math.sin(a) * R * 1.22], [Math.cos(a + 0.2) * R * 0.8, cy + Math.sin(a + 0.2) * R * 0.8]])], mane, lw); }
  for (let k = 0; k < 14; k++) { const a = ((k + 0.5) / 14) * Math.PI * 2; ink(ctx, [poly([[Math.cos(a - 0.2) * R * 0.7, cy + Math.sin(a - 0.2) * R * 0.7], [Math.cos(a) * R * 1.08, cy + Math.sin(a) * R * 1.08], [Math.cos(a + 0.2) * R * 0.7, cy + Math.sin(a + 0.2) * R * 0.7]])], mane2, lw); }
  ink(ctx, [ell(0, cy, R * 0.92, R * 0.92)], mane, lw);
  ink(ctx, [ell(0, cy, 0.5, 0.47)], fur, lw);
  for (const sd of [-1, 1]) ink(ctx, [ell(sd * 0.24, cy - 0.15, 0.18, 0.15)], belly, lw * 0.7);
  for (const sd of [-1, 1]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 0.05; ctx.lineCap = 'round';   // dead-pan X eyes: it is a trophy
    ctx.beginPath(); ctx.moveTo(sd * 0.2 - 0.07, cy + 0.03); ctx.lineTo(sd * 0.2 + 0.07, cy + 0.17); ctx.moveTo(sd * 0.2 + 0.07, cy + 0.03); ctx.lineTo(sd * 0.2 - 0.07, cy + 0.17); ctx.stroke();
  }
  ink(ctx, [poly([[-0.09, cy - 0.03], [0.09, cy - 0.03], [0, cy - 0.14]])], '#3A1E14', lw * 0.5);
  ctx.beginPath(); ctx.moveTo(-0.2, cy - 0.27); ctx.quadraticCurveTo(0, cy - 0.2, 0.2, cy - 0.27); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.8; ctx.stroke();
  ctx.restore();
  void st; void t;
}


// ── MULE — organic shapes: barrel body, arched neck, long head with a
// soft muzzle, two LONG ears, short upright mane, brass-studded collar + traces; side, front and rear views ─────────────────
function mule(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, ph: number, gait: number, t: number, lw: number) {
  const [fur, mane] = HORSE_COATS[spec.coat ?? 'mule'] ?? HORSE_COATS.mule;
  const dark = shadeHex(fur, -0.2), belly = shadeHex(fur, 0.28), muzzle = '#D8C8B0';
  const LEATHER = '#4A2A14', BRASS = '#D4A72C';
  const sw = (o: number) => Math.sin(ph + o) * 0.4 * gait;
  const breathe = Math.sin(t * 2.2) * 0.02;
  const pitch = st.pitch ?? 0;
  const tail = (st.tail ?? 0) + Math.sin(t * 1.9 + (spec.seed ?? 0)) * 0.14;
  const bl = st.blink ?? 0;
  const tilt = browTilt(st.mood);
  const leg = (x: number, y: number, len: number, w: number, a: number, col: string) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ink(ctx, [poly([[-w * 0.55, 0.1], [w * 0.55, 0.1], [w * 0.38, -len * 0.55], [w * 0.42, -len], [-w * 0.42, -len], [-w * 0.38, -len * 0.55]])], col, lw);
    ink(ctx, [rrect(-w * 0.5, -len - 0.05, w * 0.5, -len + 0.12, w * 0.18)], '#2A1E18', lw * 0.9);
    ctx.restore();
  };
  const eye = (x: number, y: number) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 - bl * 0.9); dot(ctx, 0, 0, 0.07 * (st.pupil ?? 1)); ctx.restore();
    brow(ctx, x, y + 0.16, 0.22, -tilt, lw);
  };
  const ears = (x: number, y: number, a: number, len: number) => {
    for (const k of [0, 1]) {
      ctx.save(); ctx.translate(x - k * 0.12, y); ctx.rotate(a + (k ? 0.25 : -0.05) + Math.sin(t * 2.5 + k) * 0.05);
      ink(ctx, [poly([[-0.12, 0], [-0.06, len * 0.6], [0.0, len], [0.07, len * 0.6], [0.13, 0]])], k ? dark : fur, lw * 0.9);
      ink(ctx, [poly([[-0.05, 0.08], [0.0, len * 0.8], [0.05, 0.08]])], belly, lw * 0.4);
      ctx.restore();
    }
  };
  if (mode === 'side') {
    const bob = Math.abs(Math.sin(ph)) * 0.05 * gait;
    ctx.save(); ctx.translate(0, bob);
    leg(0.8, 1.55, 1.45, 0.26, sw(Math.PI), dark); leg(-0.95, 1.55, 1.45, 0.3, sw(0), dark);
    ctx.save(); ctx.translate(-1.45, 2.45); ctx.rotate(0.45 + tail);                                         // thin tail with a tuft
    ink(ctx, [poly([[-0.05, 0.05], [0.05, 0.05], [0.06, -0.8], [-0.06, -0.8]])], fur, lw * 0.8);
    ink(ctx, [ell(0, -0.95, 0.12, 0.25)], mane, lw * 0.8);
    ctx.restore();
    ink(ctx, [ell(-0.55, 2.08, 0.98, 0.66 + breathe), ell(0.45, 2.12, 0.85, 0.64 + breathe), ell(-1.15, 2.2, 0.42, 0.5)], fur, lw);   // barrel + rump
    ctx.save(); ctx.beginPath(); ell(-0.1, 1.72, 1.15, 0.28)(ctx); ctx.fillStyle = belly; ctx.fill(); ctx.restore();      // pale belly
    ink(ctx, [rrect(-0.35, 1.45, -0.18, 2.78, 0.05), rrect(-1.45, 2.25, 1.0, 2.38, 0.05)], LEATHER, lw * 0.7);          // girth + trace
    leg(1.0, 1.55, 1.45, 0.26, sw(0), fur); leg(-0.7, 1.55, 1.45, 0.3, sw(Math.PI), fur);
    // neck: an arched, tapering shape from the withers up to the poll (head pivots on pitch)
    ctx.save(); ctx.translate(0.95, 2.4); ctx.rotate(-pitch * 0.5);
    ink(ctx, [(c: Ctx) => { c.moveTo(-0.45, -0.35); c.quadraticCurveTo(0.1, 0.9, 0.85, 1.25); c.lineTo(1.15, 0.95); c.quadraticCurveTo(0.75, 0.2, 0.4, -0.4); c.closePath(); }], fur, lw);
    for (let i = 0; i < 6; i++) ink(ctx, [rrect(-0.32 + i * 0.2, 0.15 + i * 0.2, -0.2 + i * 0.2, 0.42 + i * 0.2, 0.04)], mane, lw * 0.5);   // short upright mane
    ink(ctx, [ell(0.15, 0.05, 0.45, 0.28, 0.9)], LEATHER, lw); for (let i = 0; i < 4; i++) dot(ctx, -0.05 + i * 0.12, -0.12 + i * 0.12, 0.03, BRASS);   // collar
    ctx.save(); ctx.translate(1.0, 1.1); ctx.rotate(-0.7);
    ink(ctx, [(c: Ctx) => { c.moveTo(-0.25, 0.28); c.quadraticCurveTo(0.3, 0.38, 1.05, 0.12); c.quadraticCurveTo(1.28, -0.02, 1.15, -0.24); c.quadraticCurveTo(0.6, -0.36, -0.15, -0.3); c.quadraticCurveTo(-0.4, 0.0, -0.25, 0.28); c.closePath(); }], fur, lw);   // long head
    ink(ctx, [ell(1.0, -0.06, 0.24, 0.2)], muzzle, lw * 0.8);
    dot(ctx, 1.12, 0.02, 0.03);
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.moveTo(0.9, -0.2); ctx.quadraticCurveTo(1.02, -0.25, 1.16, -0.19); ctx.stroke();
    ink(ctx, [rrect(0.45, -0.3, 0.55, 0.32, 0.03), rrect(0.1, 0.1, 0.9, 0.18, 0.03)], LEATHER, lw * 0.6);                // bridle
    ears(-0.1, 0.25, 0.35, 0.95);
    eye(0.38, 0.06);
    ctx.restore(); ctx.restore(); ctx.restore(); return;
  }
  if (mode === 'front') {
    leg(-0.38, 1.45, 1.4, 0.26, sw(0), fur); leg(0.38, 1.45, 1.4, 0.26, sw(Math.PI), fur);
    ink(ctx, [ell(0, 2.0, 0.85, 0.75 + breathe)], fur, lw);
    ink(ctx, [ell(0, 2.55, 0.62, 0.3)], LEATHER, lw); for (let i = -2; i <= 2; i++) dot(ctx, i * 0.2, 2.5, 0.035, BRASS);
    ctx.save(); ctx.translate(0, 2.85 - pitch * 0.35);
    ink(ctx, [(c: Ctx) => { c.moveTo(-0.32, 1.05); c.quadraticCurveTo(-0.38, 0.4, -0.22, -0.05); c.quadraticCurveTo(0, -0.18, 0.22, -0.05); c.quadraticCurveTo(0.38, 0.4, 0.32, 1.05); c.quadraticCurveTo(0, 1.22, -0.32, 1.05); c.closePath(); }], fur, lw);
    ink(ctx, [ell(0, 0.02, 0.24, 0.17)], muzzle, lw * 0.8);
    dot(ctx, -0.09, 0.03, 0.03); dot(ctx, 0.09, 0.03, 0.03);
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 0.2, 1.0); ctx.rotate(sd * -0.35); ink(ctx, [poly([[-0.11, 0], [0, 0.95], [0.11, 0]])], fur, lw * 0.9); ink(ctx, [poly([[-0.05, 0.08], [0, 0.75], [0.05, 0.08]])], belly, lw * 0.4); ctx.restore(); }
    ink(ctx, [rrect(-0.14, 0.95, 0.14, 1.2, 0.05)], mane, lw * 0.7);
    eye(-0.2, 0.68); eye(0.2, 0.68);
    ctx.restore(); return;
  }
  // rear: rump + tail + the two hind legs; the neck, head top and both long ears show above the back
  leg(-0.42, 1.45, 1.4, 0.3, sw(0), dark); leg(0.42, 1.45, 1.4, 0.3, sw(Math.PI), dark);
  ctx.save(); ctx.translate(0, 3.0 - pitch * 0.3);
  ink(ctx, [ell(0, 0.05, 0.34, 0.42)], dark, lw);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 0.16, 0.35); ctx.rotate(sd * -0.3); ink(ctx, [poly([[-0.11, 0], [0, 0.9], [0.11, 0]])], dark, lw * 0.9); ctx.restore(); }
  ink(ctx, [rrect(-0.1, 0.25, 0.1, 0.5, 0.04)], mane, lw * 0.6);
  ctx.restore();
  ink(ctx, [ell(0, 2.55, 0.62, 0.22)], LEATHER, lw * 0.9);
  ink(ctx, [ell(-0.3, 2.05, 0.6, 0.72), ell(0.3, 2.05, 0.6, 0.72)], fur, lw);                                            // the two halves of the rump
  ctx.strokeStyle = shadeHex(fur, -0.3); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, 2.7); ctx.lineTo(0, 1.55); ctx.stroke();
  ink(ctx, [rrect(-0.75, 2.25, 0.75, 2.36, 0.04)], LEATHER, lw * 0.6);                                                    // breeching strap
  ctx.save(); ctx.translate(0, 2.55); ctx.rotate(tail * 0.6);
  ink(ctx, [poly([[-0.05, 0.05], [0.05, 0.05], [0.06, -0.85], [-0.06, -0.85]])], fur, lw * 0.8);
  ink(ctx, [ell(0, -1.0, 0.12, 0.26)], mane, lw * 0.8);
  ctx.restore();
}

// ── HORSE (v6.2, 2026-11-30 mailbank: wagon team) — chunky cartoon draft horse, dark mane, harness collar (spec.tag), dot eyes ─────
const HORSE_COATS: Record<string, [string, string]> = { bay: ['#9A5B34', '#2E1C14'], chestnut: ['#B8693A', '#6B3418'], grey: ['#C9C4BC', '#4A4644'], black: ['#3A3230', '#151010'], mule: ['#8A7460', '#3A2E26'], mule2: ['#6E5A48', '#2A201A'] };
function horse(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, ph: number, gait: number, t: number, lw: number) {
  const [fur, mane] = HORSE_COATS[spec.coat ?? 'bay'] ?? HORSE_COATS.bay;
  const dark = shadeHex(fur, -0.18), muzzle = shadeHex(fur, 0.22);
  const LEATHER = '#5A3418', BRASS = '#D4A72C';
  const sw = (o: number) => Math.sin(ph + o) * 0.42 * gait;
  const breathe = Math.sin(t * 2.2) * 0.02;
  const pitch = st.pitch ?? 0;                       // + = head down (straining / grazing)
  const tail = (st.tail ?? 0) + Math.sin(t * 1.9 + (spec.seed ?? 0)) * 0.12;
  const bl = st.blink ?? 0;
  const tilt = browTilt(st.mood);
  const hoofLeg = (x: number, y: number, len: number, w: number, a: number, col: string) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ink(ctx, [rrect(-w / 2, -len, w / 2, 0.1, w * 0.35)], col, lw);
    ink(ctx, [rrect(-w * 0.62, -len - 0.04, w * 0.62, -len + 0.16, w * 0.2)], '#2A1E18', lw * 0.9);   // hoof
    ink(ctx, [rrect(-w * 0.6, -len + 0.16, w * 0.6, -len + 0.34, w * 0.2)], '#F1E4CC', lw * 0.8);      // white feathering
    ctx.restore();
  };
  const eye = (x: number, y: number) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 - bl * 0.9); dot(ctx, 0, 0, 0.075 * (st.pupil ?? 1)); ctx.restore();
    brow(ctx, x, y + 0.17, 0.24, -tilt, lw);
  };
  if (mode === 'side') {
    const bob = Math.abs(Math.sin(ph)) * 0.05 * gait;
    ctx.save(); ctx.translate(0, bob);
    hoofLeg(0.85, 1.5, 1.45, 0.3, sw(Math.PI), dark); hoofLeg(-1.0, 1.5, 1.45, 0.32, sw(0), dark);
    ctx.save(); ctx.translate(-1.55, 2.55); ctx.rotate(0.35 + tail);                         // tail
    ink(ctx, [poly([[-0.16, 0.05], [0.12, 0.05], [0.2, -1.1], [0.0, -1.3], [-0.22, -1.05]])], mane, lw);
    ctx.restore();
    const body = rrect(-1.65, 1.35 - breathe, 1.35, 2.75 + breathe, 0.68);
    ink(ctx, [body], fur, lw);
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(-1.7, 1.3, 3.2, 0.38); ctx.restore();
    if (spec.tag) {                                                                            // harness: back strap + belly band
      ink(ctx, [rrect(-0.2, 1.32, 0.12, 2.78, 0.05)], LEATHER, lw * 0.8);
      ink(ctx, [rrect(-1.5, 2.3, 1.2, 2.44, 0.05)], LEATHER, lw * 0.8);
    }
    hoofLeg(1.1, 1.5, 1.45, 0.3, sw(0), fur); hoofLeg(-0.75, 1.5, 1.45, 0.32, sw(Math.PI), fur);
    // neck + head (pivot at the withers)
    ctx.save(); ctx.translate(0.95, 2.45); ctx.rotate(-pitch * 0.55);
    const neck = poly([[-0.35, -0.35], [0.45, -0.25], [1.15, 0.95], [0.6, 1.25], [0.05, 0.6]]);
    ink(ctx, [neck], fur, lw);
    for (let i = 0; i < 5; i++) ink(ctx, [ell(0.05 + i * 0.14, 0.55 + i * 0.16, 0.16, 0.12, 0.8)], mane, lw * 0.7);   // mane tufts
    if (spec.tag) { ink(ctx, [ell(0.2, 0.05, 0.42, 0.24, 0.9)], LEATHER, lw); ink(ctx, [ell(0.2, 0.05, 0.3, 0.13, 0.9)], BRASS, lw * 0.7); }  // collar
    ctx.save(); ctx.translate(0.95, 1.05); ctx.rotate(-0.55);
    const head = rrect(-0.2, -0.28, 1.05, 0.3, 0.26);
    ink(ctx, [head, ell(1.02, -0.05, 0.3, 0.27)], fur, lw);
    ink(ctx, [ell(1.08, -0.08, 0.24, 0.21)], muzzle, lw * 0.8);
    dot(ctx, 1.18, 0.0, 0.035);                                                               // nostril
    ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.moveTo(0.92, -0.2); ctx.quadraticCurveTo(1.05, -0.24 - (st.mood === 'scared' ? 0.05 : 0), 1.2, -0.18); ctx.stroke();
    if ((spec.coat ?? '').startsWith('mule')) { ink(ctx, [poly([[-0.22, 0.2], [-0.3, 1.0], [-0.02, 0.22]])], dark, lw * 0.9); ink(ctx, [poly([[-0.05, 0.2], [0.05, 1.12], [0.24, 0.2]])], fur, lw * 0.9); }   // v6.3 mule: two long ears
    else ink(ctx, [poly([[-0.05, 0.22], [0.12, 0.62], [0.2, 0.2]])], fur, lw * 0.9);               // ear
    ink(ctx, [poly([[-0.25, 0.25], [0.05, 0.4], [0.3, 0.2], [0.1, 0.05]])], mane, lw * 0.8);  // forelock
    if (spec.tag) ink(ctx, [rrect(0.35, -0.3, 0.45, 0.3, 0.03)], LEATHER, lw * 0.7);          // bridle
    eye(0.42, 0.08);
    ctx.restore();
    ctx.restore();
    ctx.restore(); return;
  }
  if (mode === 'front') {
    hoofLeg(-0.42, 1.45, 1.4, 0.32, sw(0), fur); hoofLeg(0.42, 1.45, 1.4, 0.32, sw(Math.PI), fur);
    ink(ctx, [rrect(-0.85, 1.3, 0.85, 2.7 + breathe, 0.6)], fur, lw);
    if (spec.tag) { ink(ctx, [ell(0, 2.75, 0.62, 0.32)], LEATHER, lw); ink(ctx, [ell(0, 2.75, 0.46, 0.18)], BRASS, lw * 0.7); }
    ctx.save(); ctx.translate(0, 2.95 - pitch * 0.35);
    ink(ctx, [rrect(-0.36, -0.1, 0.36, 1.25, 0.3)], fur, lw);
    ink(ctx, [ell(0, 0.05, 0.34, 0.24)], muzzle, lw * 0.8);
    dot(ctx, -0.11, 0.05, 0.035); dot(ctx, 0.11, 0.05, 0.035);
    if ((spec.coat ?? '').startsWith('mule')) ink(ctx, [poly([[-0.3, 1.05], [-0.62, 2.0], [-0.12, 1.15]]), poly([[0.3, 1.05], [0.62, 2.0], [0.12, 1.15]])], fur, lw * 0.9);
    else ink(ctx, [poly([[-0.34, 1.05], [-0.42, 1.5], [-0.15, 1.15]]), poly([[0.34, 1.05], [0.42, 1.5], [0.15, 1.15]])], fur, lw * 0.9);
    ink(ctx, [poly([[-0.25, 1.15], [0, 0.85], [0.25, 1.15], [0, 1.3]])], mane, lw * 0.8);
    eye(-0.2, 0.75); eye(0.2, 0.75);
    ctx.restore(); return;
  }
  hoofLeg(-0.45, 1.4, 1.35, 0.34, sw(0), dark); hoofLeg(0.45, 1.4, 1.35, 0.34, sw(Math.PI), dark);       // rear
  ink(ctx, [ell(0, 2.1, 0.95, 0.85)], fur, lw);
  ctx.save(); ctx.translate(0, 2.6); ctx.rotate(tail * 0.6);
  ink(ctx, [poly([[-0.15, 0.05], [0.15, 0.05], [0.2, -1.15], [-0.2, -1.15]])], mane, lw);
  ctx.restore();
  ink(ctx, [ell(0, 3.1, 0.26, 0.3)], fur, lw);
}

// ── DOG (christmas-drop 2026-12-02; kagat 2026-12-14 adds coat 'stray', moods 'sick' / 'dead' / 'fierce', crouch>0.5 in side view = lying on its side) ──
// brown-and-white island dog: white body, brown patch + ears, wagging tail; pitch<0 = barking up. 'sick' = head low, no wag, half-shut eyes, drool strings;
// 'dead' = lying still, eyes shut, a white foam blob at the mouth (no gore); 'fierce' = snarl (teeth + angry brows); stray = thin grey coat.
function dog(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, ph: number, gait: number, t: number, lw: number) {
  const stray = spec.coat === 'stray';
  const W = stray ? '#B8B2A6' : '#F6F1E6', B = stray ? '#6A655C' : '#8A5A34', NOSE = '#1E1410';
  const mood = st.mood ?? 'neutral', sick = mood === 'sick', dead = mood === 'dead', fierce = mood === 'fierce';
  const lying = (st.crouch ?? 0) > 0.5 || dead;
  const bob = Math.abs(Math.sin(ph)) * 0.08 * gait;
  const wag = sick || dead ? 0 : Math.sin(t * (fierce ? 22 : 14)) * (fierce ? 0.15 : 0.45);
  const up = Math.max(0, -(st.pitch ?? 0));                  // head tipped up at the sky
  const bark = up > 0.2 || fierce ? Math.max(0, Math.sin(t * 9)) : 0;
  const swing = Math.sin(ph) * 0.5 * gait;
  const thin = stray ? 0.78 : 1;                             // the stray's body is narrower
  const eyes = (x: number, y: number, r: number) => {        // open dots, or shut arcs (sick half, dead closed)
    if (dead || (st.blink ?? 0) > 0) { ctx.beginPath(); ctx.arc(x, y + r * 0.4, r * 1.1, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#111'; ctx.lineWidth = lw * 0.9; ctx.stroke(); return; }
    dot(ctx, x, y, r, '#111');
    if (sick) ink(ctx, [poly([[x - r * 1.4, y + r * 1.4], [x + r * 1.4, y + r * 1.4], [x + r * 1.4, y + r * 0.1], [x - r * 1.4, y + r * 0.1]])], W, lw * 0.4);   // heavy lids
  };
  const drool = (x: number, y: number) => {                  // two shiny strings that stretch and drip
    for (const [dx, k] of [[-0.04, 0], [0.05, 1.7]] as [number, number][]) {
      const L = 0.18 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.2 + k));
      ink(ctx, [ell(x + dx, y - L / 2, 0.022, L / 2)], '#E6F4FA', lw * 0.35);
      ink(ctx, [ell(x + dx, y - L - 0.03, 0.04, 0.045)], '#E6F4FA', lw * 0.35);
    }
  };
  const foam = (x: number, y: number) => ink(ctx, [ell(x, y, 0.13, 0.08), ell(x + 0.1, y - 0.04, 0.08, 0.06), ell(x - 0.06, y - 0.06, 0.07, 0.05)], '#FFFFFF', lw * 0.6);
  ctx.save(); ctx.translate(0, bob);
  if (mode === 'side' && lying) {                            // on its side on the ground, legs out, head down on the ground
    for (const x of [-0.5, -0.3, 0.42, 0.62]) { ctx.save(); ctx.translate(x, 0.36); ctx.rotate(-1.35); ink(ctx, [poly([[-0.09, 0], [0.09, 0], [0.07, -0.62], [-0.07, -0.62]]), ell(0, -0.66, 0.11, 0.08)], W, lw); ctx.restore(); }
    ctx.save(); ctx.translate(-0.88, 0.42); ctx.rotate(1.45); ink(ctx, [ell(0, 0.28, 0.07, 0.3)], W, lw); ctx.restore();
    ink(ctx, [ell(0.02, 0.42, 0.85, 0.34 * thin)], W, lw);
    if (!stray) ink(ctx, [ell(-0.25, 0.52, 0.3, 0.17, 0.2)], B, lw * 0.7);
    ctx.save(); ctx.translate(0.92, 0.34); ctx.rotate(-0.1);
    ink(ctx, [ell(0, 0, 0.34, 0.28), ell(0.34, -0.08, 0.2, 0.13)], W, lw);
    ink(ctx, [ell(-0.12, 0.12, 0.12, 0.26, 1.2)], B, lw);
    dot(ctx, 0.52, -0.06, 0.055, NOSE); eyes(0.12, 0.06, 0.045);
    if (dead) foam(0.5, -0.2); else if (sick) drool(0.42, -0.2);
    ctx.restore(); ctx.restore(); return;
  }
  const headDrop = sick ? 0.32 : 0;
  if (mode === 'side') {
    for (const [x, k] of [[-0.55, 0], [-0.35, 1], [0.45, 1], [0.65, 0]] as [number, number][]) leg(ctx, x, 0.95, 0.95, 0.2 * thin, (k ? -1 : 1) * swing, k ? W : (stray ? '#A39D91' : '#E9E2D2'), B, W, lw);
    ctx.save(); ctx.translate(-0.85, 1.25); ctx.rotate(sick ? 2.3 : 0.7 + wag);
    ink(ctx, [ell(0, 0.28, 0.08, 0.3)], W, lw); ctx.restore();
    ink(ctx, [ell(0.05, 1.2, 0.85, 0.38 * thin)], W, lw);
    if (!stray) ink(ctx, [ell(-0.25, 1.32, 0.3, 0.2, 0.2)], B, lw * 0.7);
    else for (const x of [-0.3, -0.12, 0.06]) { ctx.beginPath(); ctx.moveTo(x, 1.32); ctx.lineTo(x + 0.04, 1.1); ctx.strokeStyle = B; ctx.lineWidth = lw * 0.6; ctx.stroke(); }   // ribs
    ctx.save(); ctx.translate(0.8, 1.55 - headDrop); ctx.rotate(0.15 + up * 0.6 - headDrop * 1.2);
    ink(ctx, [ell(0, 0, 0.36, 0.32), ell(0.36, -0.06, 0.22, 0.15)], W, lw);
    ink(ctx, [ell(-0.12, 0.12, 0.13, 0.3, sick ? 1.0 : 0.35)], B, lw);    // ear (droops when sick)
    dot(ctx, 0.56, -0.02, 0.06, NOSE); eyes(0.12, 0.08, 0.05);
    if (fierce) { brow(ctx, 0.12, 0.2, 0.16, 0.75, lw * 0.7); ink(ctx, [poly([[0.26, -0.16], [0.56, -0.16], [0.52, -0.08], [0.46, -0.14], [0.4, -0.08], [0.34, -0.14], [0.3, -0.08]])], '#FFFFFF', lw * 0.5); }
    else if (bark) ink(ctx, [ell(0.42, -0.18, 0.1, 0.05 + bark * 0.07)], '#C0392B', lw * 0.6);
    if (sick) drool(0.4, -0.18);
    ctx.restore(); ctx.restore(); return;
  }
  leg(ctx, -0.28, 0.95, 0.95, 0.22 * thin, swing * 0.3, W, B, W, lw); leg(ctx, 0.28, 0.95, 0.95, 0.22 * thin, -swing * 0.3, W, B, W, lw);
  if (mode === 'rear') { ctx.save(); ctx.translate(0, 1.3); ctx.rotate(sick ? 2.8 : wag); ink(ctx, [ell(0, 0.3, 0.08, 0.32)], W, lw); ctx.restore(); }
  ink(ctx, [ell(0, 1.25, 0.55 * thin, 0.48)], W, lw);
  if (!stray) ink(ctx, [ell(0.22, 1.35, 0.22, 0.2)], B, lw * 0.7);
  if (mode === 'rear') { ctx.restore(); return; }
  ctx.save(); ctx.translate(0, 1.85 + up * 0.1 - headDrop);
  const ear = sick ? 0.9 : 0.4;
  ink(ctx, [ell(-0.36, 0.0, 0.14, 0.32, ear), ell(0.36, 0.0, 0.14, 0.32, -ear)], B, lw);
  ink(ctx, [ell(0, 0.05, 0.38, 0.34)], W, lw);
  if (!stray) ink(ctx, [ell(0.14, 0.14, 0.14, 0.13)], B, lw * 0.6);
  ink(ctx, [ell(0, -0.12, 0.18, 0.13)], W, lw * 0.8);
  dot(ctx, 0, -0.06, 0.06, NOSE); eyes(-0.14, 0.12, 0.05); eyes(0.14, 0.12, 0.05);
  if (fierce) { brow(ctx, -0.14, 0.24, 0.16, 0.75, lw * 0.7); brow(ctx, 0.14, 0.24, 0.16, -0.75, lw * 0.7); ink(ctx, [poly([[-0.14, -0.22], [0.14, -0.22], [0.1, -0.15], [0.05, -0.21], [0, -0.15], [-0.05, -0.21], [-0.1, -0.15]])], '#FFFFFF', lw * 0.5); }
  else if (bark) ink(ctx, [ell(0, -0.22, 0.08, 0.04 + bark * 0.06)], '#C0392B', lw * 0.6);
  if (sick) drool(0, -0.2);
  ctx.restore(); ctx.restore();
}

// ── SEAGULL (christmas-drop 2026-12-02) — white gull, grey wings, yellow beak; the deadpan stare. crouch>0 = wings up (the shrug) ──
function gull(ctx: Ctx, spec: AnimalSpec, st: AnimalState, mode: string, ph: number, gait: number, t: number, lw: number) {
  const W = '#FFFFFF', G = '#9AA3AD', Y = '#F6B42A', LEG = '#E8A23A';
  const tilt = (st.pitch ?? 0) * 0.5;                        // head tilt
  const wings = st.crouch ?? 0;
  ctx.save();
  for (const x of [-0.12, 0.12]) ink(ctx, [poly([[x - 0.03, 0], [x + 0.03, 0], [x + 0.03, 0.55], [x - 0.03, 0.55]])], LEG, lw * 0.7);
  if (mode === 'side') {
    ink(ctx, [poly([[-0.9, 1.2], [-0.4, 1.05], [-0.4, 1.35]])], G, lw);
    ink(ctx, [ell(0, 1.0, 0.55, 0.42, 0.1)], W, lw);
    ctx.save(); ctx.translate(-0.05, 1.1); ctx.rotate(-wings * 1.2); ink(ctx, [ell(-0.2, 0, 0.45, 0.2, 0.15)], G, lw); ctx.restore();
    ctx.save(); ctx.translate(0.42, 1.55); ctx.rotate(tilt);
    ink(ctx, [ell(0, 0, 0.27, 0.25)], W, lw);
    ink(ctx, [poly([[0.2, 0.0], [0.55, -0.04], [0.2, -0.1]])], Y, lw * 0.8);
    dot(ctx, 0.08, 0.06, 0.045, '#111');
    brow(ctx, 0.08, 0.15, 0.14, 0, lw * 0.7);                 // flat brow = deadpan
    ctx.restore(); ctx.restore(); return;
  }
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 0.38, 1.15); ctx.rotate(s * (0.1 + wings * 1.3)); ink(ctx, [ell(0, 0.05 + wings * 0.25, 0.16, 0.42)], G, lw); ctx.restore(); }
  ink(ctx, [ell(0, 1.0, 0.45, 0.48)], W, lw);
  if (mode === 'rear') { ctx.restore(); return; }
  ctx.save(); ctx.translate(0, 1.62); ctx.rotate(tilt);
  ink(ctx, [ell(0, 0, 0.3, 0.28)], W, lw);
  ink(ctx, [poly([[-0.08, -0.04], [0.08, -0.04], [0, -0.26]])], Y, lw * 0.8);
  dot(ctx, -0.12, 0.06, 0.045, '#111'); dot(ctx, 0.12, 0.06, 0.045, '#111');
  brow(ctx, -0.12, 0.15, 0.13, 0, lw * 0.7); brow(ctx, 0.12, 0.15, 0.13, 0, lw * 0.7);
  ctx.restore(); ctx.restore();
}
