/**
 * troupe.ts — how every Filipino human is DRAWN (2026-12-07 rebuild, bible/PPS-STUDY.md §2).
 * One clean silhouette: a wide head inside a thick glossy hair cap, a bell body with no neck, noodle limbs with ball hands, small
 * features low on a big plain face. Bodies: BUILD. Costumes: wear(). Faces: FACES (eye/brow/mouth drawings that SWAP, never morph).
 * NexusFigure.tsx owns the skeleton, held props and effects, and calls these in order: backHair, limbs, body, head, hands.
 */
import type { Pose } from './puppet';
import type { CastDesign } from './NexusFigure';

type Ctx = CanvasRenderingContext2D;
type V = [number, number];
export const INK = '#23181A';
const TAU = Math.PI * 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const tint = (hex: string, k: number) => {   // k > 0 lighter, k < 0 darker
  const n = parseInt(hex.slice(1), 16), f = (c: number) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** s = shoulder half width, b = hem half width, h = torso height (figure units) */
export const BUILD = {
  standard: { s: 0.4, b: 0.6, h: 1.28 }, big: { s: 0.5, b: 0.82, h: 1.28 }, skinny: { s: 0.33, b: 0.46, h: 1.34 }, small: { s: 0.34, b: 0.5, h: 0.95 },
} as const;
export const LEG_K = 0.62;      // legs vs FIG length; blender/nexus/moves.py HIP follows
export const NECK = -0.1;       // no neck: the chin overlaps the collar
const LIMB = 0.105;

/** smooth curve through points */
function curve(ctx: Ctx, p: V[], closed = false) {
  const n = p.length, g = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) ctx.closePath();
}
const line = (ctx: Ctx, w: number, col = INK) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
const path = (ctx: Ctx, p: V[], closed = false) => { ctx.beginPath(); curve(ctx, p, closed); };
const poly = (ctx: Ctx, p: V[]) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
const dot = (ctx: Ctx, x: number, y: number, r: number, col: string) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };

// ── limbs ────────────────────────────────────────────────────────────────
export function limb(ctx: Ctx, [a, b, c]: V[]) {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]);
  ctx.bezierCurveTo(mix(a[0], b[0], 0.85), mix(a[1], b[1], 0.85), mix(c[0], b[0], 0.85), mix(c[1], b[1], 0.85), c[0], c[1]);
  line(ctx, LIMB);
}
/** a short flat sole; points forward when turned or walking, outward when standing front-on */
export function foot(ctx: Ctx, ankle: V, way: number) {
  ctx.beginPath(); ctx.moveTo(ankle[0], ankle[1]); ctx.lineTo(ankle[0] + way * 0.03, ankle[1] - 0.035); ctx.lineTo(ankle[0] + way * 0.22, ankle[1] - 0.04); line(ctx, LIMB * 0.95);
}
/** footwear over the noodle foot (beat fx 'slippers' | 'socks'; moves.Act.wear) */
export function footwear(ctx: Ctx, knee: V, ankle: V, way: number, fx: string[]) {
  if (fx.includes('socks')) {
    const a: V = [mix(knee[0], ankle[0], 0.45), mix(knee[1], ankle[1], 0.45)];
    for (const [w, c] of [[LIMB * 1.9, INK], [LIMB * 1.25, '#FBF8F0']] as [number, string][]) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ankle[0], ankle[1]); ctx.lineTo(ankle[0] + way * 0.2, ankle[1] - 0.02); line(ctx, w, c); }
    ctx.beginPath(); ctx.moveTo(a[0] - 0.06, a[1] - 0.04); ctx.lineTo(a[0] + 0.06, a[1] - 0.04); line(ctx, 0.03, '#D8483F');
  } else if (fx.includes('bare')) {   // bare skin foot with toes (a barefoot run)
    for (const [w, c] of [[0.2, INK], [0.13, '#D9A272']] as [number, string][]) { ctx.beginPath(); ctx.moveTo(ankle[0], ankle[1] + 0.06); ctx.lineTo(ankle[0], ankle[1] - 0.02); ctx.lineTo(ankle[0] + way * 0.22, ankle[1] - 0.03); line(ctx, w, c); }
    for (const k of [0, 1, 2]) dot(ctx, ankle[0] + way * (0.2 + k * 0.045), ankle[1] + 0.01 - k * 0.03, 0.032, '#D9A272');
  } else if (fx.includes('slippers')) {
    for (const [w, c] of [[0.13, INK], [0.08, '#2F7BEA']] as [number, string][]) { ctx.beginPath(); ctx.moveTo(ankle[0] - way * 0.07, ankle[1] - 0.085); ctx.lineTo(ankle[0] + way * 0.27, ankle[1] - 0.085); line(ctx, w, c); }
    ctx.beginPath(); ctx.moveTo(ankle[0] + way * 0.04, ankle[1] - 0.07); ctx.lineTo(ankle[0] + way * 0.13, ankle[1] + 0.03); ctx.lineTo(ankle[0] + way * 0.2, ankle[1] - 0.07); line(ctx, 0.035, '#8FC1FF');

  }
}
export function hand(ctx: Ctx, p: V, fore: V, mode: string) {
  dot(ctx, p[0], p[1], 0.11, INK);
  const l = Math.hypot(fore[0], fore[1]) || 1;
  if (mode === 'point') { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + (fore[0] / l) * 0.27, p[1] + (fore[1] / l) * 0.27); line(ctx, 0.08); }
}

// ── body + clothes ───────────────────────────────────────────────────────
type Shape = { s: number; b: number; h: number };
function bell(ctx: Ctx, { s, b, h }: Shape) {
  const m = mix(s, b, 0.5) * 1.08;
  ctx.beginPath(); ctx.moveTo(-s * 0.5, h);
  ctx.bezierCurveTo(-s * 0.9, h, -s * 1.02, h - 0.1, -s * 1.07, h - 0.28); ctx.bezierCurveTo(-m, h * 0.5, -b, h * 0.3, -b, 0.16);
  ctx.bezierCurveTo(-b, -0.06, -b * 0.86, -0.14, -b * 0.6, -0.15); ctx.quadraticCurveTo(0, -0.19, b * 0.6, -0.15);
  ctx.bezierCurveTo(b * 0.86, -0.14, b, -0.06, b, 0.16); ctx.bezierCurveTo(b, h * 0.3, m, h * 0.5, s * 1.07, h - 0.28);
  ctx.bezierCurveTo(s * 1.02, h - 0.1, s * 0.9, h, s * 0.5, h); ctx.closePath();
}

/** print() draws the cloth pattern in the current clip */
export function body(ctx: Ctx, d: CastDesign, col: string, sh: Shape, accent: string, skin: string, back: boolean, print: () => void) {
  const { s, b, h } = sh, pants = d.pants ?? '#3A3A42', g = d.garment, skirt = g === 'duster' || g === 'toga';
  const sideShade = () => {
    const q = ctx.createLinearGradient(-b, 0, b, 0); q.addColorStop(0, 'rgba(255,245,225,0.16)'); q.addColorStop(0.45, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(40,10,50,0.3)');
    ctx.fillStyle = q; ctx.fillRect(-b * 1.3, -0.7, b * 2.6, h + 1);
  };
  if (skirt) {   // the skirt shows under the top: pleats + a hem
    const y0 = 0.1, y1 = -0.5, w = b * 1.08;
    const sk = () => { ctx.beginPath(); ctx.moveTo(-b * 0.93, y0); ctx.lineTo(-w, y1); ctx.quadraticCurveTo(0, y1 - 0.07, w, y1); ctx.lineTo(b * 0.93, y0); ctx.closePath(); };
    sk(); ctx.fillStyle = col; ctx.fill(); ctx.save(); sk(); ctx.clip(); ctx.translate(0.07, -0.42); print(); ctx.translate(-0.07, 0.42); sideShade();
    ctx.fillStyle = 'rgba(30,5,40,0.25)'; ctx.fillRect(-w, -0.24, w * 2, 0.3);
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * b * 0.25, y0); ctx.lineTo(i * b * 0.29, y1 - 0.1); line(ctx, 0.018, tint(col, -0.42)); }
    ctx.restore(); sk(); line(ctx, 0.07);
  }
  bell(ctx, sh); ctx.fillStyle = col; ctx.fill();
  ctx.save(); bell(ctx, sh); ctx.clip(); print();
  if (!back) wear(ctx, d, col, sh, accent, skin);
  else { path(ctx, [[-s * 0.95, h - 0.2], [0, h - 0.3], [s * 0.95, h - 0.2]]); line(ctx, 0.026, tint(col, -0.45)); }   // yoke seam
  if (!skirt) {   // waist of the trousers under the hem
    const hem: V[] = [[-b * 1.1, 0.07], [0, 0.02], [b * 1.1, 0.07]];
    path(ctx, hem); ctx.lineTo(b * 1.2, -0.4); ctx.lineTo(-b * 1.2, -0.4); ctx.closePath(); ctx.fillStyle = pants; ctx.fill(); path(ctx, hem); line(ctx, 0.035);
    if (!back) { ctx.beginPath(); ctx.moveTo(-0.01, 0); ctx.lineTo(-0.045, -0.1); ctx.moveTo(0.01, 0); ctx.lineTo(0.04, -0.1); line(ctx, 0.016, tint(pants, 0.6)); }
  }
  const q = ctx.createRadialGradient(0, h + 0.1, 0.05, 0, h + 0.1, s * 1.25); q.addColorStop(0, 'rgba(40,10,40,0.42)'); q.addColorStop(1, 'rgba(40,10,40,0)'); ctx.fillStyle = q; ctx.fillRect(-b, h - 0.7, b * 2, 0.9);   // the head's shade
  sideShade();
  const m = (k: number) => mix(s, b, k) * 0.9;   // thin gloss down the lit side, one cloth fold
  path(ctx, [[-b * 0.86, 0.24], [-b * 0.85, h * 0.36], [-m(0.55), h * 0.6]]); line(ctx, 0.028, 'rgba(255,255,255,0.75)'); path(ctx, [[-m(0.4), h * 0.68], [-m(0.3), h * 0.73]]); line(ctx, 0.028, 'rgba(255,255,255,0.75)');
  path(ctx, [[b * 0.5, 0.2], [b * 0.62, 0.27], [b * 0.68, 0.38]]); line(ctx, 0.016, tint(col, -0.4));
  ctx.restore(); bell(ctx, sh); line(ctx, 0.075);
}

function wear(ctx: Ctx, d: CastDesign, col: string, { s, b, h }: Shape, accent: string, skin: string) {
  const dk = tint(col, -0.28), lt = tint(col, 0.22), inner = d.inner ?? '#FBF8F0', T = h + 0.06, fine = 0.026, g = d.garment;
  const scoop = (w: number, dep: number, fill: string) => { path(ctx, [[-w, T], [-w * 0.72, h - dep * 0.72], [0, h - dep], [w * 0.72, h - dep * 0.72], [w, T]]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); line(ctx, fine); };
  const pocket = (x: number, y: number, w = 0.22, t = 0.2) => {
    poly(ctx, [[x - w / 2, y + t / 2], [x + w / 2, y + t / 2], [x + w * 0.46, y - t * 0.38], [x, y - t * 0.55], [x - w * 0.46, y - t * 0.38]]); ctx.fillStyle = dk; ctx.fill(); line(ctx, 0.022);
    ctx.setLineDash([0.025, 0.035]); ctx.beginPath(); ctx.moveTo(x - w * 0.4, y + t * 0.3); ctx.lineTo(x + w * 0.4, y + t * 0.3); line(ctx, 0.012, tint(col, 0.5)); ctx.setLineDash([]);
  };
  const btn = (x: number, y: number, r = 0.028) => { dot(ctx, x, y, r, INK); dot(ctx, x, y, r * 0.64, '#FFFDF5'); };
  if (g === 'duster') {   // house dress: lace neckline, patch pocket
    scoop(s * 0.74, 0.28, skin);
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; btn(-Math.cos(a) * s * 0.76, h + 0.02 - Math.pow(Math.sin(a), 0.8) * 0.3, 0.048); }
    if (!(d as any).noPocket) pocket(b * 0.45, h * 0.34, 0.26, 0.24);
  } else if (g === 'blazer') {
    poly(ctx, [[-s * 0.62, T], [s * 0.62, T], [0, h * 0.3]]); ctx.fillStyle = inner; ctx.fill(); line(ctx, fine);
    for (let i = 0; i < 3; i++) btn(0, h * 0.74 - i * 0.16);
    for (const k of [-1, 1]) { poly(ctx, [[k * s * 0.5, T], [k * s * 1.02, h - 0.12], [k * s * 0.86, h * 0.7], [k * s, h * 0.63], [0, h * 0.27]]); ctx.fillStyle = dk; ctx.fill(); line(ctx, fine); }
    ctx.beginPath(); ctx.moveTo(0, h * 0.27); ctx.lineTo(0, -0.2); line(ctx, fine); pocket(b * 0.52, h * 0.36, 0.26, 0.24);
  } else if (g === 'polo') {
    poly(ctx, [[-0.055, h], [0.055, h], [0.055, h * 0.46], [-0.055, h * 0.46]]); ctx.fillStyle = lt; ctx.fill(); line(ctx, 0.022); btn(0, h * 0.72); btn(0, h * 0.58);
    for (const k of [-1, 1]) { poly(ctx, [[0, h - 0.14], [k * s * 0.42, T], [k * s * 0.98, h - 0.06], [k * s * 0.66, h - 0.34]]); ctx.fillStyle = lt; ctx.fill(); line(ctx, fine); }
    if (!d.kLogo) pocket(b * 0.46, h * 0.55);   // the badge sits there
  } else if (g === 'blouse') {   // round neck, beads, two patch pockets
    scoop(s * 0.5, 0.16, skin);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; btn(-Math.cos(a) * s * 0.78, h - 0.08 - Math.sin(a) * 0.2, 0.038); }
    pocket(-b * 0.46, h * 0.3); pocket(b * 0.46, h * 0.3);
  } else if (g === 'cardigan') {   // open knit over a blouse: ribbed edges, buttons, pocket
    const w = Math.max(0.1, s * 0.34);
    for (let x = -b; x < b; x += 0.1) { ctx.beginPath(); ctx.moveTo(x, 0.1); ctx.lineTo(x * 0.8, h * 0.8); line(ctx, 0.012, tint(col, -0.18)); }
    poly(ctx, [[-s * 0.6, T], [s * 0.6, T], [w, h * 0.62], [w, -0.3], [-w, -0.3], [-w, h * 0.62]]); ctx.fillStyle = inner; ctx.fill();
    if (d.innerCheck) { ctx.save(); ctx.clip(); for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) { const x = -0.4 + j * 0.07, y = -0.3 + i * 0.07; poly(ctx, [[x, y], [x + 0.045, y], [x + 0.09, y + 0.045], [x + 0.07, y + 0.07], [x + 0.025, y + 0.07]]); ctx.fillStyle = d.innerCheck; ctx.fill(); } ctx.restore(); }
    else for (let i = 0; i < 9; i++) dot(ctx, i % 2 ? 0.05 : -0.05, 0.15 + i * 0.1, 0.01, '#C9B79C');
    scoop(s * 0.42, 0.1, skin);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * s * 0.6, T); ctx.lineTo(k * w, h * 0.62); ctx.lineTo(k * w, -0.3); line(ctx, 0.12); line(ctx, 0.07, lt); }
    for (let i = 0; i < 4; i++) btn(w, h * 0.56 - i * 0.17);
    pocket(-b * 0.62, h * 0.24, 0.2, 0.2);
  } else if (g === 'barong') {   // sheer pina cloth over a white shirt: embroidered front panel, pointed collar, dark buttons, a flag pin
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-s * 0.9, 0.1, s * 1.8, h * 0.72);
    const th = tint(col, -0.3), W = s * 0.62;
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * W, h - 0.1); ctx.lineTo(k * W, -0.1); line(ctx, 0.016, th); }
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const x = k * W * 0.56, y = 0.18 + i * 0.16; ctx.beginPath(); for (let a = 0; a < 4; a++) { const q = a * TAU / 4; ctx.moveTo(x, y); ctx.ellipse(x + Math.cos(q) * 0.034, y + Math.sin(q) * 0.034, 0.032, 0.018, q, 0, TAU); } line(ctx, 0.012, th); path(ctx, [[x - 0.05, y + 0.06], [x, y + 0.085], [x + 0.05, y + 0.06]]); line(ctx, 0.012, th); }
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.4); line(ctx, 0.018, th); for (let i = 0; i < 4; i++) dot(ctx, 0, h * 0.8 - i * 0.15, 0.026, INK);
    for (const k of [-1, 1]) { poly(ctx, [[0, h - 0.12], [k * s * 0.42, T], [k * s * 0.98, h - 0.04], [k * s * 0.6, h - 0.36]]); ctx.fillStyle = lt; ctx.fill(); line(ctx, fine); }
    const fx = s * 0.86, fy = h * 0.6; poly(ctx, [[fx - 0.08, fy + 0.05], [fx + 0.08, fy + 0.05], [fx + 0.08, fy], [fx - 0.08, fy]]); ctx.fillStyle = '#1F4FA8'; ctx.fill(); poly(ctx, [[fx - 0.08, fy], [fx + 0.08, fy], [fx + 0.08, fy - 0.05], [fx - 0.08, fy - 0.05]]); ctx.fillStyle = '#C8102E'; ctx.fill(); poly(ctx, [[fx - 0.08, fy + 0.05], [fx - 0.02, fy], [fx - 0.08, fy - 0.05]]); ctx.fillStyle = '#FFFFFF'; ctx.fill(); poly(ctx, [[fx - 0.08, fy + 0.05], [fx + 0.08, fy + 0.05], [fx + 0.08, fy - 0.05], [fx - 0.08, fy - 0.05]]); line(ctx, 0.016);
  } else if (g === 'sando') {   // ribbed tank, the belly line, a gold chain
    scoop(s * 0.72, 0.3, skin);
    for (let x = -b; x < b; x += 0.085) { ctx.beginPath(); ctx.moveTo(x * 0.75, h * 0.7); ctx.lineTo(x, 0.05); line(ctx, 0.01, tint(col, -0.14)); }
    path(ctx, [[-b * 0.62, 0.18], [-b * 0.5, h * 0.4], [0, h * 0.52], [b * 0.5, h * 0.4], [b * 0.62, 0.18]]); line(ctx, 0.018, tint(col, -0.4));
    path(ctx, [[-s * 0.62, h], [-s * 0.3, h - 0.2], [0, h - 0.27], [s * 0.3, h - 0.2], [s * 0.62, h]]); line(ctx, 0.055); line(ctx, 0.032, '#F2C230'); dot(ctx, 0, h - 0.32, 0.06, INK); dot(ctx, 0, h - 0.32, 0.042, '#F2C230');
  } else if (g === 'toga') {   // gown: zip, white collar, honour stole
    ctx.beginPath(); ctx.moveTo(0, h * 0.7); ctx.lineTo(0, -0.2); line(ctx, 0.018, tint(col, 0.3));
    poly(ctx, [[-s * 0.3, T], [s * 0.3, T], [0, h * 0.76]]); ctx.fillStyle = '#FFFDF6'; ctx.fill(); line(ctx, fine);
    for (const k of [-1, 1]) { poly(ctx, [[k * s * 0.3, T], [k * s * 0.85, T], [k * s * 0.8, h * 0.2], [k * s * 0.52, h * 0.1], [k * s * 0.24, h * 0.2], [0, h * 0.76]]); ctx.fillStyle = accent; ctx.fill(); line(ctx, fine); ctx.beginPath(); ctx.moveTo(k * s * 0.3, h * 0.32); ctx.lineTo(k * s * 0.76, h * 0.32); line(ctx, 0.03, '#FFFDF6'); }
  } else if (g === 'hoodie') {
    path(ctx, [[-s, h - 0.04], [-s * 0.6, h - 0.26], [0, h - 0.34], [s * 0.6, h - 0.26], [s, h - 0.04]]); ctx.lineTo(0, T + 0.1); ctx.closePath(); ctx.fillStyle = dk; ctx.fill(); line(ctx, fine);
    for (const k of [-1, 1]) { path(ctx, [[k * s * 0.3, h - 0.3], [k * s * 0.34, h - 0.48], [k * s * 0.28, h - 0.6]]); line(ctx, 0.045); line(ctx, 0.024, '#FFFDF6'); }
    poly(ctx, [[-b * 0.42, h * 0.38], [b * 0.42, h * 0.38], [b * 0.66, 0.12], [-b * 0.66, 0.12]]); ctx.fillStyle = dk; ctx.fill(); line(ctx, fine);
  } else { scoop(s * 0.5, 0.13, skin); path(ctx, [[-s * 0.62, T], [-s * 0.42, h - 0.14], [0, h - 0.21], [s * 0.42, h - 0.14], [s * 0.62, T]]); line(ctx, 0.02, dk); }   // crew-neck tee
  {   // small cloth detail on every garment : armpit folds, a waist crease, stitching along the hem
    const fold = tint(col, -0.26);
    for (const k of [-1, 1]) {
      path(ctx, [[k * s * 0.98, h * 0.8], [k * s * 0.78, h * 0.7], [k * s * 0.6, h * 0.71]]); line(ctx, 0.016, fold);
      path(ctx, [[k * b * 0.62, 0.34], [k * b * 0.48, 0.26]]); line(ctx, 0.014, fold);
    }
    ctx.setLineDash([0.03, 0.03]); path(ctx, [[-b * 0.9, 0.12], [-b * 0.6, -0.06], [0, -0.1], [b * 0.6, -0.06], [b * 0.9, 0.12]]); line(ctx, 0.011, tint(col, 0.4)); ctx.setLineDash([]);
  }
  if (d.apron) {   // kitchen bib apron : neck strap, bib, waist ties, a pocket
    const ac = d.apron === true ? '#FBF6EC' : d.apron, ad = tint(ac, -0.22);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * s * 0.3, h * 0.76); ctx.lineTo(k * s * 0.5, T); line(ctx, 0.05); line(ctx, 0.028, ac); }
    const bib = () => { poly(ctx, [[-s * 0.5, h * 0.8], [s * 0.5, h * 0.8], [s * 0.56, 0.38], [b * 0.9, 0.28], [b * 0.96, -0.12], [0, -0.17], [-b * 0.96, -0.12], [-b * 0.9, 0.28], [-s * 0.56, 0.38]]); };
    bib(); ctx.fillStyle = ac; ctx.fill();
    ctx.save(); bib(); ctx.clip(); ctx.fillStyle = 'rgba(224,90,110,0.55)'; for (let x = -b; x < b; x += 0.08) ctx.fillRect(x, -0.17, 0.04, 0.1); ctx.fillRect(-b, -0.13, b * 2, 0.035);   // a gingham hem band
    ctx.fillStyle = 'rgba(120,70,40,0.12)'; ctx.beginPath(); ctx.ellipse(b * 0.3, 0.05, 0.12, 0.08, 0.5, 0, TAU); ctx.fill(); ctx.restore();   // a wash-water mark
    bib(); line(ctx, fine);
    ctx.beginPath(); ctx.moveTo(-b * 1.1, 0.3); ctx.lineTo(b * 1.1, 0.3); line(ctx, 0.06); line(ctx, 0.034, ac);   // the waist tie
    poly(ctx, [[-0.13, 0.12], [0.13, 0.12], [0.12, -0.06], [-0.12, -0.06]]); ctx.fillStyle = ad; ctx.fill(); line(ctx, 0.02);
    for (const k of [-1, 1]) { path(ctx, [[k * b * 0.4, 0.26], [k * b * 0.46, -0.1]]); line(ctx, 0.014, ad); }   // cloth folds
  }
  if (d.waistBelt) { ctx.fillStyle = d.waistBelt === true ? '#3A2A22' : d.waistBelt; ctx.fillRect(-b * 1.2, -0.02, b * 2.4, 0.11); ctx.beginPath(); ctx.moveTo(-b * 1.2, 0.09); ctx.lineTo(b * 1.2, 0.09); ctx.moveTo(-b * 1.2, -0.02); ctx.lineTo(b * 1.2, -0.02); line(ctx, 0.016);
    ctx.beginPath(); (ctx as any).roundRect(-0.075, -0.035, 0.15, 0.14, 0.02); ctx.fillStyle = '#E8C14A'; ctx.fill(); line(ctx, 0.016); ctx.fillStyle = '#B8902A'; ctx.fillRect(-0.03, 0.0, 0.06, 0.07); }   // tucked-in shirt + belt and buckle
  if (d.stain) { const sc = d.stain === true ? tint(col, -0.35) : d.stain; ctx.beginPath(); ctx.ellipse(-b * 0.3, h * 0.42, 0.07, 0.05, 0.4, 0, TAU); ctx.ellipse(-b * 0.3 + 0.07, h * 0.42 - 0.04, 0.03, 0.025, 0, 0, TAU); ctx.fillStyle = sc; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1; dot(ctx, -b * 0.3 - 0.08, h * 0.42 + 0.05, 0.015, sc); }   // a food stain
  if (d.patch) { const x = b * 0.3, y = h * 0.22; poly(ctx, [[x - 0.1, y + 0.09], [x + 0.11, y + 0.1], [x + 0.1, y - 0.1], [x - 0.11, y - 0.09]]); ctx.fillStyle = d.patch === true ? tint(col, 0.3) : d.patch; ctx.fill(); line(ctx, 0.016);
    ctx.setLineDash([0.02, 0.02]); poly(ctx, [[x - 0.08, y + 0.07], [x + 0.09, y + 0.08], [x + 0.08, y - 0.08], [x - 0.09, y - 0.07]]); line(ctx, 0.01, INK); ctx.setLineDash([]); }   // a sewn-on patch (a worn shirt)
  if (d.necklace) { const nc = d.necklace === true ? '#E8C14A' : d.necklace; path(ctx, [[-s * 0.5, h + 0.02], [-s * 0.25, h - 0.17], [0, h - 0.22], [s * 0.25, h - 0.17], [s * 0.5, h + 0.02]]); line(ctx, 0.016, nc);
    ctx.beginPath(); ctx.moveTo(0, h - 0.22); ctx.lineTo(0, h - 0.36); ctx.moveTo(-0.045, h - 0.27); ctx.lineTo(0.045, h - 0.27); line(ctx, 0.04); line(ctx, 0.022, nc); }   // a thin chain with a small cross
  if (d.pen && g === 'polo') { const x = b * 0.46 + 0.05, y = h * 0.55 + 0.08; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 0.16); line(ctx, 0.05); line(ctx, 0.03, d.pen === true ? '#1F4FA8' : d.pen); ctx.beginPath(); ctx.moveTo(x + 0.025, y + 0.15); ctx.lineTo(x + 0.025, y + 0.04); line(ctx, 0.012, '#D8DCE2'); }   // a ballpen clipped in the chest pocket
  if (d.towel) {   // bimpo over the shoulder
    const x = -s * 0.78, cloth = () => poly(ctx, [[x - 0.14, T + 0.05], [x + 0.14, T + 0.05], [x + 0.15, h * 0.5], [x - 0.16, h * 0.47]]);
    cloth(); ctx.fillStyle = '#F7C4B8'; ctx.fill(); for (const y of [0.6, 0.67, 0.86]) { ctx.beginPath(); ctx.moveTo(x - 0.15, y * h - 0.01); ctx.lineTo(x + 0.15, y * h); line(ctx, 0.022, '#FFF8F2'); } cloth(); line(ctx, fine);
  }
  if (d.schoolId) {
    ctx.beginPath(); ctx.moveTo(-s * 0.6, T); ctx.lineTo(0, h * 0.56); ctx.lineTo(s * 0.6, T); line(ctx, 0.062); line(ctx, 0.036, accent);
    const y = h * 0.4; poly(ctx, [[-0.12, y + 0.17], [0.12, y + 0.17], [0.12, y - 0.15], [-0.12, y - 0.15]]); ctx.fillStyle = '#FFFDF6'; ctx.fill(); line(ctx, 0.03);
    ctx.fillStyle = accent; ctx.fillRect(-0.1, y + 0.09, 0.2, 0.06); ctx.fillStyle = skin; ctx.fillRect(-0.08, y - 0.07, 0.07, 0.1); ctx.fillStyle = '#9AA0A8'; for (const k of [0, 1, 2]) ctx.fillRect(0.02, y - 0.06 + k * 0.04, 0.07, 0.014);
  }
  if (d.kLogo) {   // the mascot badge
    ctx.save(); ctx.translate(b * 0.36, h * 0.66); ctx.rotate(0.18); dot(ctx, 0, 0, 0.15, INK); dot(ctx, 0, 0, 0.125, '#E0342B'); ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, TAU); line(ctx, 0.018, '#FFD23F');
    ctx.beginPath(); ctx.moveTo(-0.04, 0.06); ctx.lineTo(-0.04, -0.06); ctx.moveTo(0.045, 0.06); ctx.lineTo(-0.035, 0); ctx.lineTo(0.05, -0.06); line(ctx, 0.034, '#FFFFFF'); ctx.restore();
  }
}

// ── head + hair (head space: centre 0,0, y up) ───────────────────────────
export const RY = 0.94;
const HEADS = { standard: [1, 1], big: [1.07, 0.98], skinny: [0.9, 1.05], small: [1.03, 1] } as const;   // each build has its own head shape
function skull(ctx: Ctx, R: number) {   // wider than tall, full cheeks, a little hand wobble
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / 2.25, w = 1 + 0.007 * Math.sin(a * 3 + 0.8);
    const y = Math.sign(s) * Math.pow(Math.abs(s), e), x = Math.sign(c) * Math.pow(Math.abs(c), e) * (1 - 0.06 * y);
    i ? ctx.lineTo(x * 1.14 * R * w, y * RY * R * w) : ctx.moveTo(x * 1.14 * R * w, y * RY * R * w);
  }
  ctx.closePath();
}
/** the face opening in the hair: 8 points from the left jaw over the hairline to the right jaw; a turn blends to the 3/4 opening */
const OPEN: Record<string, V[]> = {
  side: [[-1.04, -0.5], [-1.03, -0.05], [-0.93, 0.25], [-0.62, 0.62], [-0.1, 0.6], [0.52, 0.36], [0.96, 0.12], [1.06, -0.5]],
  short: [[-1.06, -0.36], [-1.02, 0.0], [-0.9, 0.34], [-0.52, 0.66], [0.05, 0.7], [0.58, 0.54], [0.96, 0.2], [1.08, -0.36]],
  centre: [[-0.98, -0.72], [-0.98, -0.2], [-0.84, 0.2], [-0.46, 0.48], [0, 0.76], [0.46, 0.48], [0.84, 0.2], [0.98, -0.72]],
  swept: [[-1.04, -0.34], [-1.0, 0.04], [-0.86, 0.34], [-0.5, 0.58], [0, 0.66], [0.5, 0.58], [0.88, 0.32], [1.05, -0.34]],
  bob: [[-0.98, -0.86], [-0.98, -0.3], [-0.9, 0.16], [-0.72, 0.5], [-0.42, 0.78], [0.2, 0.56], [0.86, 0.2], [0.9, -0.86]],
  pomp: [[-1.06, -0.3], [-1.02, 0.12], [-0.98, 0.46], [-0.74, 0.72], [-0.2, 0.84], [0.42, 0.8], [0.94, 0.5], [1.07, -0.3]],
  receding: [[-1.06, -0.36], [-1.02, 0.0], [-0.9, 0.5], [-0.56, 0.86], [0, 0.74], [0.56, 0.86], [0.92, 0.5], [1.08, -0.36]],   // a tito's receding temples
  bald: [[-0.98, -0.34], [-0.95, 0.1], [-0.86, 0.52], [-0.6, 0.84], [0, 0.99], [0.6, 0.84], [0.88, 0.5], [0.99, -0.34]],
  turned: [[-0.92, -0.66], [-0.5, -0.5], [-0.22, -0.12], [-0.2, 0.22], [0.14, 0.54], [0.62, 0.66], [1.02, 1.0], [1.6, -0.5]],
  sideTurned: [[-0.92, -0.62], [-0.56, -0.46], [-0.34, -0.1], [-0.36, 0.2], [0.0, 0.36], [0.6, 0.5], [1.02, 0.98], [1.6, -0.5]],
  shortTurned: [[-0.98, -0.5], [-0.72, -0.3], [-0.42, -0.16], [-0.4, 0.28], [-0.06, 0.62], [0.6, 0.74], [1.02, 1.02], [1.6, -0.5]],
  pompTurned: [[-0.98, -0.46], [-0.72, -0.26], [-0.5, -0.06], [-0.5, 0.36], [-0.1, 0.76], [0.6, 0.86], [1.02, 1.04], [1.6, -0.5]],
  baldTurned: [[-0.92, -0.5], [-0.62, -0.34], [-0.5, 0.0], [-0.56, 0.42], [-0.44, 0.8], [0.3, 1.02], [1.2, 0.9], [1.5, -0.5]],
};
const HAIRLINE: Record<string, string> = { side: 'side', spiky: 'side', short: 'short', buzz: 'short', curly: 'swept', bun: 'swept', long: 'centre', bob: 'bob', pomp: 'pomp', bald: 'bald',
  // 2026-12-15 : new styles, same glossy cap
  receding: 'receding', shaggy: 'short', undercut: 'side', pixie: 'swept', wavy: 'bob', ponytail: 'swept', claw: 'swept', perm: 'swept', updo: 'swept' };
const TURNED: Record<string, string> = { bald: 'baldTurned', pomp: 'pompTurned', side: 'sideTurned', spiky: 'sideTurned', undercut: 'sideTurned', short: 'shortTurned', buzz: 'shortTurned', receding: 'shortTurned', shaggy: 'shortTurned' };

function hairShape(ctx: Ctx, style: string, R: number) {
  ctx.beginPath();
  if (style === 'curly') {   // a cloud of curls
    const N = 17, A = Math.PI + 1.24;
    for (let i = 0; i <= N; i++) { const a = -0.62 + (i / N) * A, x = Math.cos(a) * 1.27 * R, y = (Math.sin(a) * 1.12 + 0.07) * R, m = a - A / N / 2; if (i) ctx.quadraticCurveTo(Math.cos(m) * 1.52 * R, (Math.sin(m) * 1.36 + 0.07) * R, x, y); else ctx.moveTo(x, y); }
    ctx.closePath(); return;
  }
  const bald = style === 'bald', buzz = style === 'buzz', tight = style === 'pixie' || style === 'ponytail' || style === 'claw' || style === 'updo';
  const rx = bald ? 1.23 : buzz || tight || style === 'receding' ? 1.19 : style === 'wavy' ? 1.42 : style === 'perm' ? 1.32 : 1.26, top = bald ? 0.985 : buzz || tight || style === 'receding' ? 1.04 : style === 'wavy' ? 1.3 : style === 'perm' ? 1.18 : 1.12;
  const low = style === 'long' || style === 'bob' || style === 'wavy' ? -1.02 : style === 'shaggy' ? -0.82 : bald || tight ? -0.52 : -0.68;
  const P = ([[-rx * 0.9, low], [-rx, low * 0.35], [-rx * 0.97, 0.28], [-rx * 0.74, 0.76], [-rx * 0.34, top * 0.97], [0.04, top], [rx * 0.4, top * 0.94], [rx * 0.76, 0.73], [rx * 0.97, 0.26], [rx, low * 0.35], [rx * 0.9, low]] as V[]).map(([x, y]) => [x * R, y * R] as V);
  if (style === 'pomp') {   // a full wave lifted from the side part
    P.splice(3, 5, ...([[-0.98, 0.78], [-0.66, 1.16], [-0.16, 1.36], [0.42, 1.34], [0.94, 1.06]] as V[]).map(([x, y]) => [x * R, y * R] as V)); curve(ctx, P);
  } else if (style === 'spiky') {
    ctx.moveTo(...P[0]); ctx.lineTo(...P[1]); ctx.lineTo(...P[2]);
    for (const [x, y] of [[-1.2, 0.86], [-0.84, 0.84], [-0.72, 1.3], [-0.36, 1.06], [-0.1, 1.5], [0.2, 1.08], [0.54, 1.36], [0.72, 0.92], [1.14, 0.98], [1.16, 0.4]]) ctx.lineTo(x * R, y * R);
    ctx.lineTo(...P[9]); ctx.lineTo(...P[10]);
  } else if (style === 'undercut') {   // a long top flopping over to the right
    P.splice(3, 5, ...([[-1.02, 0.78], [-0.72, 1.2], [0.1, 1.36], [0.92, 1.2], [1.36, 0.7], [1.18, 0.36]] as V[]).map(([x, y]) => [x * R, y * R] as V)); curve(ctx, P);
  } else if (style === 'shaggy') {   // soft uneven layers all round
    ctx.moveTo(...P[0]); for (let i = 1; i <= 10; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; ctx.quadraticCurveTo((x0 + x1) / 2 * 1.12, (y0 + y1) / 2 * 1.1, x1, y1); }
  } else curve(ctx, P);
  ctx.quadraticCurveTo(0, low * 1.35 * R, P[0][0], P[0][1]); ctx.closePath();
}
/** the long curtain, drawn before the body */
export function backHair(ctx: Ctx, d: CastDesign, R: number, sway: number) {
  if (d.hair === 'wavy') {   // a salon blow-out: full to the shoulders, the ends rolled in big waves
    const c = d.hairColor ?? '#1F1A17', W = [-1.5, -1.0, -0.4, 0.4, 1.0, 1.5];
    ctx.beginPath(); ctx.moveTo(-1.3 * R, 0.5 * R); ctx.quadraticCurveTo(-1.75 * R, -0.3 * R, -1.5 * R, -1.15 * R);
    for (let i = 1; i < W.length; i++) ctx.quadraticCurveTo((W[i - 1] + W[i]) / 2 * R + sway * R, -1.5 * R, W[i] * R, -1.15 * R);
    ctx.quadraticCurveTo(1.75 * R, -0.3 * R, 1.3 * R, 0.5 * R); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); line(ctx, 0.08);
    for (const k of [-1, 1]) for (const j of [0, 1]) { path(ctx, [[k * (1.2 + j * 0.16) * R, 0], [k * (1.42 + j * 0.1) * R, -0.5 * R], [k * (1.2 + j * 0.16) * R, -0.95 * R]]); line(ctx, 0.03, tint(c, 0.32)); }
    return;
  }
  if (d.hair !== 'long' && d.hair !== 'bob') return;
  if (d.hair === 'bob') {   // ends just under the jaw, curving in
    const c = d.hairColor ?? '#1F1A17'; path(ctx, [[-1.14 * R, 0.4 * R], [-1.34 * R, -0.5 * R], [-1.3 * R, -1.02 * R], [-0.9 * R, -1.2 * R], [0, -1.1 * R], [0.9 * R, -1.2 * R], [1.3 * R, -1.02 * R], [1.34 * R, -0.5 * R], [1.14 * R, 0.4 * R]]); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); line(ctx, 0.08);
    for (const x of [-1.16, -1.0, 1.02, 1.18]) { path(ctx, [[x * R, -0.3 * R], [x * 1.04 * R, -0.75 * R], [x * 0.96 * R, -1.05 * R]]); line(ctx, 0.03, tint(c, 0.3)); }
    return;
  }
  const hc = d.hairColor ?? '#1F1A17', k = sway * 0.9, at = (x: number, y: number, w = 0): V => [(x + k * w) * R, y * R];
  ctx.save(); ctx.translate(0, R * 0.2); ctx.rotate(sway * 0.5); ctx.translate(0, -R * 0.2);
  path(ctx, [at(-1.12, 0.5), at(-1.24, -0.5), at(-1.2, -1.5, 1), at(-1.08, -1.98, 1), at(-0.62, -1.86, 1), at(0, -1.94, 1), at(0.6, -1.84, 1), at(1.08, -1.96, 1), at(1.2, -1.5, 1), at(1.24, -0.5), at(1.12, 0.5)]); ctx.closePath();
  ctx.fillStyle = hc; ctx.fill(); line(ctx, 0.08);
  for (const x of [-1.05, -0.86, 0.9, 1.07]) { path(ctx, [at(x, -0.5), at(x, -1.2, 0.6), at(x * 0.95, -1.7, 1)]); line(ctx, 0.03, tint(hc, 0.3)); }
  ctx.restore();
}
function bun(ctx: Ctx, d: CastDesign, R: number, sway: number) {   // a smooth knot with a comb + a coloured tie
  const hc = d.hairColor ?? '#1F1A17', y = R * 1.28, r = R * 0.27;
  ctx.save(); ctx.translate(r * 0.75, y + r * 0.55); ctx.rotate(-0.7 - sway * 0.4);   // a plastic comb tucked into the knot
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.6 + i * r * 0.3, 0); ctx.lineTo(-r * 0.6 + i * r * 0.3, -r * 0.6); line(ctx, 0.03); }
  ctx.beginPath(); ctx.moveTo(-r * 0.72, r * 0.1); ctx.lineTo(r * 0.72, r * 0.1); line(ctx, 0.16); line(ctx, 0.09, d.accent ?? '#F08A9B'); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, y, r * 1.15, r * 0.95, 0, 0, TAU); ctx.fillStyle = hc; ctx.fill(); line(ctx, 0.075); path(ctx, [[-r * 0.6, y + r * 0.2], [-r * 0.1, y + r * 0.55], [r * 0.5, y + r * 0.35]]); line(ctx, 0.028, tint(hc, 0.5));
  ctx.beginPath(); ctx.moveTo(-r * 0.95, R * 1.1); ctx.lineTo(r * 0.95, R * 1.1); line(ctx, 0.15); line(ctx, 0.085, d.accent ?? '#F08A9B');
}

function ponytail(ctx: Ctx, d: CastDesign, R: number, sway: number) {   // a high tail swinging behind the head, a scrunchie at the root
  const c = d.hairColor ?? '#1F1A17', s = sway * R;
  path(ctx, [[0.5 * R, 1.08 * R], [1.2 * R + s * 0.3, 1.3 * R], [1.62 * R + s * 0.6, 0.5 * R], [1.5 * R + s, -0.55 * R], [1.66 * R + s * 1.2, -0.85 * R], [1.24 * R + s, -0.3 * R], [1.16 * R + s * 0.5, 0.42 * R], [0.62 * R, 0.82 * R]], true);
  ctx.fillStyle = c; ctx.fill(); line(ctx, 0.075);
  for (const j of [0, 1]) { path(ctx, [[(0.9 + j * 0.12) * R, 1.06 * R], [(1.38 + j * 0.06) * R + s * 0.5, 0.4 * R], [(1.4 + j * 0.02) * R + s, -0.3 * R]]); line(ctx, 0.026, tint(c, 0.3)); }
  ctx.beginPath(); ctx.ellipse(0.66 * R, 1.0 * R, 0.16 * R, 0.13 * R, 0.6, 0, TAU); ctx.fillStyle = d.accent ?? '#E07A9A'; ctx.fill(); line(ctx, 0.05);
}
function claw(ctx: Ctx, d: CastDesign, R: number, sway: number) {   // hair twisted up the back, held by a big claw clip, ends sticking out on top
  const c = d.hairColor ?? '#1F1A17'; ctx.save(); ctx.translate(0.18 * R, 1.12 * R); ctx.rotate(-0.25 + sway * 0.3);
  ctx.beginPath(); ctx.ellipse(0, -0.05 * R, 0.46 * R, 0.24 * R, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); line(ctx, 0.07);
  ctx.beginPath(); (ctx as any).roundRect(-0.42 * R, -0.12 * R, 0.84 * R, 0.24 * R, 0.08 * R); ctx.fillStyle = d.accent ?? '#7A4A2A'; ctx.fill(); line(ctx, 0.05);
  for (const x of [-0.3, -0.1, 0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(x * R, -0.12 * R); ctx.lineTo(x * R, -0.26 * R); line(ctx, 0.05); }
  ctx.restore();
}

let LAYER: OffscreenCanvas | null = null;
/** the hair cap on its own layer: full shape, shine, then the face opening is cut out of it */
function hairCap(ctx: Ctx, d: CastDesign, R: number, turn: number, back: boolean) {
  const style = d.hair ?? 'short'; if (style === 'none') return;
  const hc = d.hairColor ?? '#1F1A17', cv = ctx.canvas, bald = style === 'bald';
  if (!LAYER || LAYER.width !== cv.width || LAYER.height !== cv.height) LAYER = new OffscreenCanvas(cv.width, cv.height);
  const o = LAYER.getContext('2d')! as unknown as Ctx; o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, cv.width, cv.height); o.setTransform(ctx.getTransform());
  hairShape(o, style, R); o.fillStyle = hc; o.fill();
  o.save(); hairShape(o, style, R); o.clip();
  if (style === 'curly') for (let i = 0; i < 34; i++) { const a = i * 2.399, r = 0.45 + 0.8 * Math.sqrt((i % 17) / 17); o.beginPath(); o.arc(Math.cos(a) * r * R * 1.12, (Math.sin(a) * r + 0.08) * R, R * 0.12, 0.4, 3.9); line(o, 0.026, tint(hc, i % 3 ? 0.2 : 0.45)); }
  else if (!bald && style !== 'buzz') {   // grey strands combed from the crown, one thin white edge, dark cuts between the locks
    const mid = ['long', 'bun', 'wavy', 'perm', 'ponytail', 'claw', 'updo'].includes(style), cx = mid ? 0 : -0.3;
    const strand = (k: number, r: number, a: number, w: number, c: string) => { path(o, [[(cx + k * a) * R, r * R], [(cx + k * (a + 0.36)) * R, (r - 0.07) * R], [(cx + k * (a + 0.66)) * R, (r - 0.28) * R]]); line(o, w, c); };
    for (const k of mid ? [-1, 1] : [1]) { strand(k, 0.94, 0.16, 0.075, tint(hc, 0.3)); strand(k, 0.8, 0.22, 0.05, tint(hc, 0.24)); strand(k, 1.02, 0.28, 0.024, 'rgba(255,255,255,0.9)'); }
    if (style === 'pomp') for (const j of [0, 1, 2, 3]) { path(o, [[(-0.72 + j * 0.2) * R, (0.8 + j * 0.02) * R], [(-0.5 + j * 0.26) * R, (1.1 + j * 0.02) * R], [(0.0 + j * 0.28) * R, (1.22 - j * 0.04) * R], [(0.5 + j * 0.2) * R, (1.1 - j * 0.1) * R]]); line(o, j % 2 ? 0.03 : 0.05, tint(hc, j % 2 ? 0.42 : 0.24)); }
    path(o, [[cx * R, 1.2 * R], [(cx + 0.03) * R, 0.9 * R], [(cx - 0.03) * R, 0.64 * R]]); line(o, 0.045); path(o, [[(cx + 0.75) * R, 1.06 * R], [(cx + 0.86) * R, 0.78 * R], [(cx + 0.84) * R, 0.56 * R]]); line(o, 0.034);
  }
  if (style === 'undercut') { o.fillStyle = tint(hc, 0.32); o.fillRect(-2 * R, -2 * R, 4 * R, 2.42 * R); path(o, [[-1.3 * R, 0.42 * R], [1.3 * R, 0.42 * R]]); line(o, 0.04); }   // shaved sides
  if (style === 'receding') for (const k of [-1, 1]) { o.beginPath(); o.ellipse(k * 1.1 * R, 0.1 * R, 0.32 * R, 0.5 * R, 0, 0, TAU); o.fillStyle = tint(hc, 0.55); o.fill(); }   // salt-and-pepper temples
  if (style === 'perm') for (let j = 0; j < 5; j++) for (let x = -1.1 + (j % 2) * 0.17; x < 1.15; x += 0.34) { o.beginPath(); o.arc(x * R, (1.02 - j * 0.24) * R, 0.13 * R, 3.6, 5.8); line(o, 0.024, tint(hc, -0.25)); }   // a neat salon set: soft rows of waves
  if (back && bald) { o.beginPath(); o.ellipse(0, R * 0.5, R * 0.8, R * 0.62, 0, 0, TAU); o.fillStyle = d.headColor ?? '#D9A272'; o.fill(); line(o, 0.05); }
  else if (back) for (const x of [-0.6, -0.2, 0.25, 0.62]) { path(o, [[x * 0.5 * R, 0.5 * R], [x * R, 0], [x * 1.1 * R, -0.5 * R]]); line(o, 0.026, tint(hc, 0.22)); }
  for (const k of [-1, 1]) for (const j of [0, 1]) { o.beginPath(); o.moveTo(k * (1.12 + j * 0.055) * R, -0.2 * R); o.lineTo(k * (1.1 + j * 0.055) * R, (-0.36 - j * 0.02) * R); line(o, 0.022, 'rgba(255,255,255,0.85)'); }
  o.restore(); hairShape(o, style, R); line(o, 0.1);
  if (!back) {
    const k = Math.min(1, turn / 0.6), B = OPEN[TURNED[style] ?? 'turned'], P = OPEN[HAIRLINE[style] ?? 'short'].map((p, i) => [mix(p[0], B[i][0], k) * R, mix(p[1], B[i][1], k) * R] as V);
    o.globalCompositeOperation = 'destination-out'; path(o, P.slice(0, turn > 0.1 ? 7 : 8)); if (turn > 0.1) o.lineTo(3, P[6][1]); o.lineTo(turn > 0.1 ? 3 : P[7][0] + 0.1, -3);   // turned: nothing hangs in front of the face
     o.lineTo(P[0][0] - 0.02, -3); o.closePath(); o.fillStyle = '#000'; o.fill();
    o.globalCompositeOperation = 'source-atop'; path(o, P); line(o, 0.07);
    o.globalCompositeOperation = 'source-over'; const ox = turn * 0.6, fill = (q: number[][]) => { path(o, q.map(([x, y]) => [(x + ox) * R, y * R] as V), true); o.fillStyle = hc; o.fill(); line(o, 0.05); };
    if (style === 'shaggy') for (const x of [-0.5, -0.12, 0.28]) fill([[x - 0.2, 0.74], [x + 0.04, 0.4], [x + 0.22, 0.74]]);   // a ragged fringe
    if (style === 'pixie') fill([[-0.98, 0.3], [-0.7, 0.62], [0.1, 0.74], [0.72, 0.52], [0.1, 0.5], [-0.62, 0.28]]);   // the side-swept crop fringe
    if (style === 'claw') for (const k of [-1, 1]) { path(o, [[k * (0.82 + ox) * R, 0.42 * R], [k * (0.98 + ox) * R, 0.0], [k * (0.9 + ox) * R, -0.38 * R]]); line(o, 0.05); line(o, 0.028, hc); }   // two loose strands by the cheeks

  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(LAYER, 0, 0); ctx.restore();
}

const LADY = (d: CastDesign) => ['long', 'bun', 'bob', 'wavy', 'ponytail', 'claw', 'perm', 'pixie', 'updo'].includes(d.hair ?? '');
// ── faces: drawings that swap ────────────────────────────────────────────
type Eye = 'half' | 'dot' | 'wide' | 'joy' | 'shut';
type Mouth = 'smile' | 'smirk' | 'flat' | 'frown' | 'small-o' | 'open' | 'grin' | 'teeth' | 'wavy' | 'gasp' | 'plead';
/** [eyes, brow inner lift, brow outer lift, mouth] */
const FACES: Record<string, [Eye, number, number, Mouth]> = {
  neutral: ['half', 0.02, 0, 'smile'], happy: ['joy', 0.07, 0.03, 'smile'], excited: ['wide', 0.1, 0.05, 'open'], hyped: ['wide', 0.12, 0.06, 'open'], laughing: ['joy', 0.09, 0.04, 'grin'],
  proud: ['half', 0, 0.07, 'grin'], smug: ['half', -0.05, 0.08, 'smirk'], deadpan: ['half', 0, 0, 'flat'], thinking: ['dot', 0.05, 0.1, 'flat'], confused: ['dot', 0.02, 0.1, 'wavy'],
  sad: ['dot', 0.12, -0.05, 'frown'], embarrassed: ['dot', 0.1, -0.03, 'wavy'], scared: ['wide', 0.13, -0.03, 'teeth'], panic: ['wide', 0.13, -0.03, 'teeth'], shocked: ['wide', 0.14, 0.1, 'small-o'],
  worried: ['dot', 0.11, -0.04, 'frown'], tired: ['half', 0.07, -0.05, 'frown'],   // 2026-12-07: low without tears; 'sad' (tears) is kept for the peaks
  asleep: ['shut', 0.02, 0, 'small-o'], shut: ['shut', 0.12, -0.04, 'flat'], clenched: ['half', 0.12, -0.05, 'teeth'],   // tetano 2026-12-07: sleeping · eyes squeezed shut · a jaw that won't open
  horrified: ['wide', 0.16, 0.02, 'gasp'], mindblow: ['wide', 0.14, 0.12, 'gasp'], angry: ['half', -0.12, 0.1, 'frown'],
  // 2026-12-15 : a forced smile, a smile through tears, sobbing,
  // a nervous teeth grin, bitter, an eye-roll, a big toothy beam
  forced: ['joy', 0.14, -0.07, 'smile'], teary: ['joy', 0.13, -0.06, 'wavy'], crying: ['shut', 0.17, -0.07, 'plead'], nervous: ['dot', 0.13, -0.03, 'wavy'],
  bitter: ['half', -0.07, 0.02, 'frown'], eyeroll: ['half', 0.03, 0.1, 'flat'], beam: ['joy', 0.09, 0.06, 'open'],
};
function drawMouth(ctx: Ctx, m: Mouth, R: number, y: number) {
  const w = R * 0.2, ink = 0.055, DARK = '#3A1218', TONGUE = '#C9485B';
  const jaw = (W: number, H: number, tongue: boolean) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(-W, y + H * 0.3); ctx.quadraticCurveTo(0, y + H * 0.14, W, y + H * 0.3); ctx.bezierCurveTo(W * 0.95, y - H * 0.75, -W * 0.95, y - H * 0.75, -W, y + H * 0.3); ctx.closePath(); };
    p(); ctx.fillStyle = DARK; ctx.fill(); ctx.save(); p(); ctx.clip();
    if (tongue) { ctx.beginPath(); ctx.ellipse(0, y - H * 0.5, W * 0.62, H * 0.3, 0, 0, TAU); ctx.fillStyle = TONGUE; ctx.fill(); }
    ctx.fillStyle = '#FFFEFA'; ctx.fillRect(-W, y + H * 0.03, W * 2, H); ctx.restore(); p(); line(ctx, ink);
  };
  const stroke = (p: V[]) => { path(ctx, p); line(ctx, ink); };
  switch (m) {
    case 'smile': stroke([[-w * 0.85, y + 0.03], [0, y - 0.045], [w * 0.85, y + 0.03]]); break;
    case 'smirk': stroke([[-w * 0.8, y - 0.01], [0.02, y - 0.04], [w * 0.8, y + 0.06]]); break;
    case 'flat': stroke([[-w * 0.7, y], [w * 0.7, y + 0.008]]); break;
    case 'frown': stroke([[-w * 0.85, y - 0.05], [0, y + 0.035], [w * 0.85, y - 0.05]]); break;
    case 'wavy': stroke([[-w, y], [-w * 0.5, y + 0.04], [0, y - 0.02], [w * 0.5, y + 0.035], [w, y - 0.01]]); break;
    case 'small-o': ctx.beginPath(); ctx.ellipse(0, y, w * 0.48, w * 0.4, 0, 0, TAU); ctx.fillStyle = DARK; ctx.fill(); line(ctx, ink * 0.8); break;
    case 'gasp': ctx.beginPath(); ctx.ellipse(0, y - 0.03, w * 0.75, w * 0.95, 0, 0, TAU); ctx.fillStyle = DARK; ctx.fill(); line(ctx, ink); ctx.beginPath(); ctx.ellipse(0, y - 0.15, w * 0.42, w * 0.25, 0, 0, TAU); ctx.fillStyle = TONGUE; ctx.fill(); break;
    case 'plead': { // sad or scared talking: the corners hang down, never a grin
      const W = w * 0.95, H = R * 0.15; ctx.beginPath(); ctx.moveTo(-W, y - H * 0.8); ctx.bezierCurveTo(-W * 0.8, y + H * 1.2, W * 0.8, y + H * 1.2, W, y - H * 0.8); ctx.quadraticCurveTo(0, y - H * 0.35, -W, y - H * 0.8); ctx.closePath(); ctx.fillStyle = DARK; ctx.fill(); line(ctx, ink); break;
    }
    case 'open': jaw(w * 1.35, R * 0.36, true); break;
    case 'grin': jaw(w * 1.45, R * 0.23, false); break;
    case 'teeth': { const W = w * 1.1, H = R * 0.12; ctx.beginPath(); (ctx as any).roundRect(-W, y - H, W * 2, H * 2, 0.06); ctx.fillStyle = '#FFFEFA'; ctx.fill(); line(ctx, ink); ctx.beginPath(); ctx.moveTo(-W, y); ctx.lineTo(W, y); for (const k of [-0.5, 0, 0.5]) { ctx.moveTo(k * W, y - H); ctx.lineTo(k * W, y + H); } line(ctx, 0.022); }
  }
}
/** talking = one of 4 mouths picked from the voice level (held 2+ frames by puppet.ts), never a sliding jaw */
const talkMouth = (open: number, mood: string, rest: Mouth): Mouth => (open < 0.12 ? (['open', 'grin', 'gasp'].includes(rest) ? 'smile' : rest) : open < 0.34 ? 'small-o' : mood !== 'angry' && ['frown', 'wavy', 'teeth'].includes(rest) ? 'plead' : open < 0.6 ? (mood === 'angry' ? 'teeth' : 'grin') : 'open');

function drawFace(ctx: Ctx, d: CastDesign, pose: Pose, R: number, skin: string, turn: number) {
  const [eye, bi, bo, m0] = FACES[pose.expression] ?? FACES.neutral, mood = pose.talk?.mood ?? '', crease = tint(skin, -0.38), lash = LADY(d);
  ctx.save(); ctx.translate(turn * R * 0.74, 0); ctx.scale(1 - 0.22 * turn, 1);
  const X = R * 0.33, r = R * 0.095, lim = (v: number) => Math.max(-1, Math.min(1, v)), lx = lim(pose.look[0] + turn * 0.8), ly = pose.expression === 'eyeroll' ? 1 : lim(pose.look[1]);
  for (const k of [-1, 1]) {
    if (eye === 'joy' || d.cheeks || pose.fx.includes('blush') || pose.expression === 'embarrassed') { const x = k * R * 0.6, y = -R * 0.24, g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.18); g.addColorStop(0, 'rgba(236,96,104,0.5)'); g.addColorStop(1, 'rgba(236,96,104,0)'); ctx.fillStyle = g; ctx.fillRect(x - R * 0.2, y - R * 0.2, R * 0.4, R * 0.4); }
    ctx.save(); ctx.translate(k * X, R * 0.03);
    if (eye === 'shut' || (pose.blink && eye !== 'joy')) { path(ctx, [[-r * 1.5, r * 0.15], [-r * 0.7, -r * 0.75], [0, -r * 0.95], [r * 0.7, -r * 0.75], [r * 1.5, r * 0.15]]); line(ctx, 0.052); }
    else if (eye === 'half') {
      const dx = lx * 0.03; ctx.beginPath(); ctx.moveTo(dx - r, 0); ctx.lineTo(dx + r, 0); ctx.bezierCurveTo(dx + r, -r * 2.1, dx - r, -r * 2.1, dx - r, 0); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 1.75, 0); ctx.lineTo(r * 1.75, 0); line(ctx, 0.052); path(ctx, [[-r * 1.1, -r * 2.25], [0, -r * 2.55], [r * 1.2, -r * 2.15]]); line(ctx, 0.018, crease);
    } else if (eye === 'dot') { ctx.beginPath(); ctx.ellipse(lx * 0.035, ly * 0.03 - 0.02, r * 0.75, r * 1.1, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
    else if (eye === 'wide') {   // owner 2026-12-18 "creepy eye when shocked": was a black ring + white + a tiny pupil (a target); now a soft oval, a big dark iris and a glint
      const w = r * 1.45, h = r * 1.85, ov = (x: number, y: number, a: number, b: number, c: string) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); };
      ov(0, 0, w, h, INK); ov(0, 0, w - 0.026, h - 0.026, '#FFFFFF');
      const px = lx * w * 0.3, py = ly * h * 0.25 - r * 0.15, pr = r * 1.0 * Math.min(1.3, pose.pupil);
      ov(px, py, pr, pr * 1.15, INK); dot(ctx, px + pr * 0.35, py + pr * 0.45, pr * 0.3, '#FFFFFF'); dot(ctx, px - pr * 0.3, py - pr * 0.4, pr * 0.13, '#FFFFFF');
      path(ctx, [[-r, h + r * 0.45], [0.02, h + r * 0.62], [r * 1.2, h + r * 0.4]]); line(ctx, 0.018, crease);
    }
    else { path(ctx, [[-r * 1.6, -r * 0.55], [-r * 0.8, r * 0.45], [0, r * 0.72], [r * 0.8, r * 0.45], [r * 1.6, -r * 0.55]]); line(ctx, 0.056); }
    if (lash) { ctx.beginPath(); ctx.moveTo(k * r * 2.1, r * 0.5); ctx.lineTo(k * r * 2.9, r * 1.1); ctx.moveTo(k * r * 2.2, 0); ctx.lineTo(k * r * 3.1, r * 0.25); line(ctx, 0.026); }
    const by = eye === 'wide' ? r * 3 : r * 2.1, i = mood === 'angry' ? -0.12 : bi, u = mood === 'angry' ? 0.1 : bo;
    path(ctx, [[-k * r * 1.2, by + i], [0, by + (i + u) / 2 + 0.035], [k * r * 1.4, by + u]]); line(ctx, 0.058);
    if (d.eyes === 'glasses' || d.spectacles) { ctx.beginPath(); (ctx as any).roundRect(-r * 2.5, -r * 2.2, r * 5, r * 4.2, 0.07); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); line(ctx, 0.042); if (k > 0) { ctx.beginPath(); ctx.moveTo(-r * 2.5, 0); ctx.lineTo(-2 * X + r * 2.5, 0); line(ctx, 0.042); } }
    if (d.catEye) { path(ctx, [[-k * r * 2.5, r * 1.0], [0, r * 1.45], [k * r * 2.75, r * 1.9], [k * r * 2.5, -r * 0.6], [k * r * 0.9, -r * 2.2], [-k * r * 1.5, -r * 2.0], [-k * r * 2.5, -r * 0.5]], true); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill(); line(ctx, 0.048); line(ctx, 0.024, d.catEye); if (k > 0) { ctx.beginPath(); ctx.moveTo(-r * 2.5, r * 0.5); ctx.quadraticCurveTo(-X, r * 1.2, -2 * X + r * 2.5, r * 0.5); line(ctx, 0.05); line(ctx, 0.026, d.catEye); } }
    ctx.restore();
  }
  if (pose.fx.includes('sweat')) for (const [x, y, s] of [[-0.5, 0.42, 1], [0.12, 0.5, 0.8], [0.62, 0.36, 1], [-0.68, -0.08, 0.85], [0.7, -0.12, 1.1]]) {   // beads running down the face
    const q = s * R * 0.085; ctx.beginPath(); ctx.moveTo(x * R, y * R + q * 1.7); ctx.quadraticCurveTo(x * R + q * 1.5, y * R - q * 0.9, x * R, y * R - q); ctx.quadraticCurveTo(x * R - q * 1.5, y * R - q * 0.9, x * R, y * R + q * 1.7); ctx.closePath(); ctx.fillStyle = '#BFE7FA'; ctx.fill(); line(ctx, 0.028);
  }
  if (d.lips) { const y = -R * 0.4, w = R * 0.2; path(ctx, [[-w, y + 0.03], [-w * 0.4, y + 0.085], [0, y + 0.055], [w * 0.4, y + 0.085], [w, y + 0.03], [w * 0.5, y - 0.085], [-w * 0.5, y - 0.085]], true); ctx.fillStyle = d.lips; ctx.fill(); }
  if (d.mole) dot(ctx, R * 0.31, -R * 0.27, 0.032, INK);
  if (d.stubble) for (let i = 0; i < 26; i++) { const a = Math.PI * (1.08 + 0.84 * ((i * 0.618) % 1)), r = R * (0.62 + 0.3 * ((i * 0.37) % 1)); dot(ctx, Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.95 - R * 0.05, 0.012, 'rgba(40,25,20,0.55)'); }   // refs 2026-12-15: stubble dots on jaw and chin
  if (d.eyeBags) for (const k of [-1, 1]) { path(ctx, [[k * X - r * 1.3, R * 0.03 - r * 2.2], [k * X, R * 0.03 - r * 2.9], [k * X + r * 1.3, R * 0.03 - r * 2.2]]); line(ctx, 0.016, tint(skin, -0.38)); }   // tired eyes (2026-12-15 details)
  if (d.freckles) for (const k of [-1, 1]) for (const [dx, dy] of [[0, 0], [0.09, 0.05], [-0.08, 0.06], [0.05, -0.07], [-0.04, -0.05]]) dot(ctx, k * R * (0.58 + dx), -R * (0.16 + dy), 0.011, tint(skin, -0.42));
  if (d.wrinkles) {   // the old: forehead lines + crow's feet
    for (const y of [0.5, 0.6]) { path(ctx, [[-R * 0.32, R * y], [0, R * (y + 0.03)], [R * 0.32, R * y]]); line(ctx, 0.014, tint(skin, -0.36)); }
    for (const k of [-1, 1]) for (const a of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.moveTo(k * (X + r * 2.1), R * 0.03 + a * r); ctx.lineTo(k * (X + r * 3.1), R * 0.03 + a * r * 2.2); line(ctx, 0.012, tint(skin, -0.36)); }
  }
  if (d.bandAid) { ctx.save(); ctx.translate(R * 0.52, R * 0.22); ctx.rotate(-0.5); ctx.beginPath(); (ctx as any).roundRect(-R * 0.2, -R * 0.065, R * 0.4, R * 0.13, R * 0.06); ctx.fillStyle = '#EFCB9A'; ctx.fill(); line(ctx, 0.016); ctx.fillStyle = '#F7E2C2'; ctx.fillRect(-R * 0.06, -R * 0.05, R * 0.12, R * 0.1); for (const x of [-0.13, 0.13]) dot(ctx, x * R, 0, 0.008, '#C9A274'); ctx.restore(); }
  if (d.goatee) { ctx.beginPath(); ctx.ellipse(0, -R * 0.74, R * 0.11, R * 0.09, 0, 0, TAU); ctx.fillStyle = d.hairColor ?? INK; ctx.fill(); }
  if (d.smileLines) for (const k of [-1, 1]) { path(ctx, [[k * R * 0.33, -R * 0.3], [k * R * 0.4, -R * 0.4], [k * R * 0.37, -R * 0.52]]); line(ctx, 0.022, crease); }
  drawMouth(ctx, pose.talk ? talkMouth(pose.talk.open, mood, m0) : m0, R, -R * (d.mustache ? 0.46 : 0.4));
  if (d.mustache) { const y = -R * 0.27, w = R * 0.3; path(ctx, [[-w, y - 0.07], [-w * 0.85, y + 0.04], [-w * 0.3, y + 0.09], [0, y + 0.05], [w * 0.3, y + 0.09], [w * 0.85, y + 0.04], [w, y - 0.07], [w * 0.5, y - 0.045], [0, y - 0.03], [-w * 0.5, y - 0.045]], true); ctx.fillStyle = INK; ctx.fill(); line(ctx, 0.035); path(ctx, [[-w * 0.6, y + 0.035], [-w * 0.25, y + 0.055]]); line(ctx, 0.016, 'rgba(255,255,255,0.45)'); }
  ctx.restore();
}

/** flush() tints the skin for a mood, inside the head clip */
export function head(ctx: Ctx, d: CastDesign, pose: Pose, R: number, skin: string, turn: number, back: boolean, flush: () => void) {
  const women = LADY(d);
  const [hx, hy] = HEADS[d.troupe ?? 'standard']; ctx.scale(hx, hy);
  if (d.hair === 'bun') bun(ctx, d, R, pose.hairLag * 0.25);
  if (d.hair === 'ponytail') ponytail(ctx, d, R, pose.hairLag * 0.3);
  if (d.hair === 'claw') claw(ctx, d, R, pose.hairLag * 0.2);
  skull(ctx, R); ctx.fillStyle = skin; ctx.fill();
  ctx.save(); skull(ctx, R); ctx.clip();   // soft light from the upper left, warm shade at the edge
  const g = ctx.createRadialGradient(-R * 0.25, R * 0.25, R * 0.35, -R * 0.1, R * 0.08, R * 1.3); g.addColorStop(0, tint(skin, 0.1)); g.addColorStop(0.55, skin); g.addColorStop(1, tint(skin, -0.3)); ctx.fillStyle = g; ctx.fillRect(-R * 2, -R * 2, R * 4, R * 4);
  flush(); ctx.restore(); skull(ctx, R); line(ctx, 0.085);   // refs 2026-12-14: outline ~25 % thinner (measured at the refs' 360 px)
  if (!back) drawFace(ctx, d, pose, R, skin, turn);
  hairCap(ctx, d, R, turn, back);
  const fx = pose.fx ?? [];
  if (fx.includes('bite') && !back && !fx.includes('hood')) for (const dx of [0, 0.17]) { dot(ctx, R * (0.66 + dx) - turn * R * 0.3, -R * (0.98 + dx * 0.25), 0.075, '#B0242A'); dot(ctx, R * (0.66 + dx) - turn * R * 0.3, -R * (0.98 + dx * 0.25), 0.04, '#E0505A'); }   // kagat: two red marks under the jaw
  if (fx.includes('scratch') && !back) for (const j of [0, 1, 2]) { const x = R * (0.5 + j * 0.13) - turn * R * 0.3; path(ctx, [[x, -R * 0.12], [x + R * 0.12, -R * 0.42]]); line(ctx, 0.05, '#C8323A'); }   // kagat: a small cat scratch on the cheek
  if (fx.includes('hood')) {   // kagat 2026-12-14: the hoodie's hood pulled UP over the head (beat fx 'hood' via moves.Act.wear), a soft ring framing the face, strings under the chin
    const hc = d.hoodColor ?? '#E0A526', ox = back ? 0 : turn * R * 0.32;
    ctx.beginPath(); ctx.ellipse(0, R * 0.1, R * 1.32, R * 1.3, 0, 0, TAU);
    if (!back) { ctx.moveTo(ox + R * 1.06, -R * 0.14); ctx.ellipse(ox, -R * 0.14, R * 1.06, R * 0.98, 0, 0, TAU, true); }
    ctx.fillStyle = hc; ctx.fill('evenodd'); line(ctx, 0.1);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, R * 0.1, R * 1.32, R * 1.3, 0, 0, TAU); ctx.clip();
    for (const k of [-1, 1]) { path(ctx, [[k * R * 1.18, R * 0.7], [k * R * 1.3, 0], [k * R * 1.12, -R * 0.8]]); line(ctx, 0.04, tint(hc, -0.25)); }   // fold lines
    path(ctx, [[-R * 0.6, R * 1.32], [0, R * 1.46], [R * 0.6, R * 1.32]]); line(ctx, 0.035, tint(hc, 0.35));
    ctx.restore();
    if (!back) { ctx.beginPath(); ctx.ellipse(ox, -R * 0.14, R * 1.06, R * 0.98, 0, 0, TAU); line(ctx, 0.12, tint(hc, -0.35)); line(ctx, 0.06, tint(hc, -0.1)); }
    if (!back) for (const k of [-1, 1]) { const x = ox + k * R * 0.34; path(ctx, [[x, -R * 0.98], [x + k * R * 0.04, -R * 1.3], [x, -R * 1.55]]); line(ctx, 0.06); line(ctx, 0.032, '#FFFDF6'); dot(ctx, x, -R * 1.58, 0.07, INK); dot(ctx, x, -R * 1.58, 0.045, '#FFFDF6'); }
  }
  if (d.headset) {   // band over the crown, ear cup, mic boom to the mouth
    const t = turn > 0.2, hs = d.headset, cx = t ? -R * 0.42 : R * 1.12, cy = -R * 0.12;
    const band = () => { ctx.beginPath(); ctx.moveTo(t ? -R * 0.42 : -R * 1.18, cy); ctx.bezierCurveTo(t ? -R * 0.5 : -R * 1.36, R * 1.0, t ? -R * 0.1 : -R * 0.8, R * 1.26, t ? R * 0.1 : 0, R * 1.2); if (!t) ctx.bezierCurveTo(R * 0.8, R * 1.26, R * 1.36, R * 1.0, R * 1.18, cy); };
    band(); line(ctx, 0.17); line(ctx, 0.095, hs);
    for (const x of t ? [cx] : [-cx, cx]) { ctx.beginPath(); ctx.ellipse(x, cy, R * 0.17, R * 0.25, 0, 0, TAU); ctx.fillStyle = hs; ctx.fill(); line(ctx, 0.07); ctx.beginPath(); ctx.ellipse(x, cy, R * 0.07, R * 0.13, 0, 0, TAU); ctx.fillStyle = tint(hs, 0.45); ctx.fill(); }
    if (!back) { const mx = t ? R * 0.36 : R * 0.42, my = -R * 0.62; ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.2); ctx.quadraticCurveTo(cx - (t ? -R * 0.1 : R * 0.04), my - R * 0.06, mx, my); line(ctx, 0.07); dot(ctx, mx, my, 0.075, INK); dot(ctx, mx, my, 0.045, hs); }
  }
  if (!back && (women || d.earrings) && d.earrings !== false) for (const k of turn > 0.2 ? [0] : [-1, 1]) {
    const x = k ? k * R * 1.1 : -R * 0.47, y = -R * 0.42, c = d.earrings || '#F2C230';
    if (d.earrings) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - R * 0.16); line(ctx, 0.05); line(ctx, 0.022, c); dot(ctx, x, y - R * 0.24, 0.09, INK); dot(ctx, x, y - R * 0.24, 0.066, c); dot(ctx, x - R * 0.025, y - R * 0.22, 0.022, '#FFF6C8'); }   // a gold drop on a short wire
    dot(ctx, x, y, 0.062, INK); dot(ctx, x, y, 0.042, c);
  }
}
export { drawFace, hairCap, skull, hairShape };   // phone pack: Person3D paints the face + hair onto the 3D head
