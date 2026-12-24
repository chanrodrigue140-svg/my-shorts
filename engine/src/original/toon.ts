// @ts-nocheck
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { richArm, richCloth, richFace, richHair, richLeg, richShoe, richCap, CAPS, HAIR, WOMEN } from "./upgrade";
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** body style: 'stick' = normal outfit shape on stick limbs (default), 'normal' = full body with volume, 'bean' = original */
  body?: "bean" | "normal" | "stick"; sleeve?: "long" | "short" | "none"; shorts?: string; skirtLen?: number;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  /** glossy finish for outlined costume shapes drawn with poly (off for the face) */
  autoGloss = false; light = -2.27;
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill();
      if (this.autoGloss && w > 0 && STYLE.finish === "gloss" && pts.length > 3 && fill[0] === "#") { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const Rr = Math.min(x1 - x0, y1 - y0) / 2; if (Rr >= 8) { this.gloss(pts, fill, mul(fill, SH_CLOTH), this.light, Rr, [(x1 - x0) / 2, (y1 - y0) / 2], 0.5); this.path(pts, true); } } }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    if (STYLE.finish === "gloss") { gr.addColorStop(0, mix(base, "#ffffff", 0.13)); gr.addColorStop(0.42 * r0 / r1, base); gr.addColorStop(r0 / r1, mix(base, shadow, 0.45)); gr.addColorStop(1, shadow); }
    else { gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow); }
    this.path(pts, true); g.fillStyle = gr; g.fill();
    this.gloss(pts, base, shadow, light, R);
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    if (STYLE.finish === "gloss") { gr.addColorStop(0, mix(base, "#ffffff", 0.12)); gr.addColorStop(Math.max(flat, 0.3), base); gr.addColorStop(1, mix(shadow, base, 0.12)); }
    else { gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow); }
    this.path(pts, true); g.fillStyle = gr; g.fill();
    if (STYLE.finish === "gloss") { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      this.gloss(pts, base, shadow, light, Math.min(x1 - x0, y1 - y0) / 2, [(x1 - x0) / 2, (y1 - y0) / 2], 0.55); }
  }
  /** glossy 2.5D finish over a filled shape (no-op when STYLE.finish is flat): soft ambient shading inside the rim,
   *  strongest on the side away from the light, and a small soft highlight toward the light (only on big shapes) */
  gloss(pts: P2[], base: string, shadow: string, light: number, R: number, half?: [number, number], spec = 1) {
    if (STYLE.finish !== "gloss" || R < 6) return;
    const g = this.g, k = Math.hypot(g.getTransform().a, g.getTransform().b) || 1, n = pts.length, lx = Math.cos(light), ly = Math.sin(light);
    let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const rx = half ? half[0] : R, ry = half ? half[1] : R;
    g.save(); this.path(pts, true); g.clip();
    // ambient rim: a blurred dark band just inside the outline, pushed toward the shadow side
    g.filter = `blur(${(0.1 * R * k).toFixed(2)}px)`; g.globalAlpha = 0.34;
    // (outline shifted toward the light: the band sits inside the far edge and mostly outside the lit edge)
    g.beginPath(); pts.forEach((q, i) => { const [x, y] = this.P(q[0] + lx * 0.08 * R, q[1] + ly * 0.08 * R); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
    g.lineWidth = 0.22 * R; g.strokeStyle = mix(shadow, "#1c1024", 0.3); g.lineJoin = "round"; g.stroke();
    // soft highlight toward the light: an elongated glow along the lit rim with a small brighter core
    if (R >= 14) {
      const hx = cx + lx * 0.5 * rx, hy = cy + ly * 0.5 * ry, ang = Math.atan2(ly, lx) * 180 / Math.PI + 90, m = Math.min(rx, ry);
      g.filter = `blur(${(0.07 * m * k).toFixed(2)}px)`; g.globalAlpha = 0.42 * spec; g.fillStyle = "#ffffff";
      this.path(ellPts(hx, hy, 0.3 * m, 0.11 * m, 0, 360, ang, 32), true); g.fill();
      g.filter = `blur(${(0.025 * m * k).toFixed(2)}px)`; g.globalAlpha = 0.5 * spec;
      this.path(ellPts(hx - lx * 0.03 * m, hy - ly * 0.03 * m, 0.1 * m, 0.045 * m, 0, 360, ang, 24), true); g.fill();
    }
    g.restore();
  }
  /** a soft round sheen inside a shape (the lit cheek of a head under the hair line) */
  sheen(pts: P2[], x: number, y: number, rx: number, ry: number, alpha = 0.3) {
    if (STYLE.finish !== "gloss") return;
    const g = this.g, k = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
    g.save(); this.path(pts, true); g.clip(); g.filter = `blur(${(0.45 * Math.min(rx, ry) * k).toFixed(2)}px)`; g.globalAlpha = alpha; g.fillStyle = "#ffffff";
    this.path(ellPts(x, y, rx, ry, 0, 360, 0, 28), true); g.fill(); g.restore();
  }
  /** soft layered shadow: a blurred copy of this shape, offset away from the light, darkening only what is already
   *  drawn (source-atop) - the head on the body, the body on the limbs behind it. No halo on the empty background. */
  castOn(pts: P2[], light: number, d: number, blur: number, alpha = 0.3) {
    if (STYLE.finish !== "gloss") return;
    const g = this.g, k = Math.hypot(g.getTransform().a, g.getTransform().b) || 1, ox = -Math.cos(light) * d, oy = -Math.sin(light) * d + d * 0.6;
    g.save(); g.globalCompositeOperation = "source-atop"; g.filter = `blur(${(blur * k).toFixed(2)}px)`; g.globalAlpha = alpha;
    g.beginPath(); pts.forEach((q, i) => { const [x, y] = this.P(q[0] + ox, q[1] + oy); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
    g.fillStyle = "#2a1630"; g.fill(); g.restore();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick"
  | "angry" | "shout" | "determined" | "scared" | "smug" | "sceptical" | "surprised" | "confused" | "sad" | "fierce" | "proud" | "exhausted" | "thinking" | "pain" | "moved" | "alert" | "worried" | "deadpan" | "cheer" | "anguish" | "desperate" | "terrified" | "beaten" | "hurt" | "cold" | "creepy" | "creepy2";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "wide" | "droop" | "glare" | "tired" | "sob";
export type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick"
  | "shout" | "grimace" | "pout" | "frownOpen" | "closed" | "talkS" | "talkM" | "talkA" | "talkE" | "talkO" | "yell" | "wail";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
export const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; brow2?: [number, number]; mouth: MouthK; extra?: "sweat" | "vein" | "sparkle" | "question" | "tear" | "tears" | "welling"; browY?: number }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  angry: { eye: ["glare", "glare"], brow: [7, -4], mouth: "grimace", extra: "vein" },
  shout: { eye: ["glare", "glare"], brow: [11, -7], mouth: "yell", extra: "vein" },
  determined: { eye: ["glare", "glare"], brow: [5, -2], mouth: "dash" },
  scared: { eye: ["wide", "wide"], brow: [-7, 3], mouth: "wave", extra: "sweat" },
  smug: { eye: ["lid", "slit"], brow: [0, -1], brow2: [-6, -7], mouth: "smirk" },
  sceptical: { eye: ["lid", "dot"], brow: [3, -1], brow2: [-6, -8], mouth: "pout" },
  surprised: { eye: ["wide", "wide"], brow: [-8, -7], mouth: "o" },
  confused: { eye: ["dot", "small"], brow: [-5, -2], brow2: [3, 1], mouth: "wave", extra: "question" },
  sad: { eye: ["droop", "droop"], brow: [-6, 4], mouth: "frown", extra: "tear" },
  fierce: { eye: ["glare", "glare"], brow: [7, -4], mouth: "grin" },
  proud: { eye: ["happy", "happy"], brow: [-4, -5], mouth: "smileWide", extra: "sparkle" },
  exhausted: { eye: ["tired", "tired"], brow: [-4, 4], mouth: "frownOpen", extra: "sweat" },
  thinking: { eye: ["dot", "dot"], brow: [-3, -1], brow2: [2, 0], mouth: "pout" },
  pain: { eye: ["squeeze", "squeeze"], brow: [-6, 4], mouth: "grimace", extra: "sweat" },
  moved: { eye: ["droop", "droop"], brow: [-7, 4], mouth: "wave", extra: "tear" },
  alert: { eye: ["wide", "glare"], brow: [6, -3], mouth: "dash" },
  worried: { eye: ["small", "small"], brow: [-7, 4], mouth: "frownOpen" },
  deadpan: { eye: ["lid", "lid"], brow: [0, 0], mouth: "dash", extra: "sweat" },
  terrified: { eye: ["shock", "shock"], brow: [-9, 5], mouth: "wail", extra: "sweat", browY: 3 },   // the bully, losing
  beaten: { eye: ["tired", "droop"], brow: [-6, 3], mouth: "frownOpen" },                          // the bullied boy, worn down
  hurt: { eye: ["squeeze", "lid"], brow: [-5, 4], mouth: "grimace", extra: "sweat" },
  cold: { eye: ["slit", "slit"], brow: [5, 0], mouth: "dash" },
  creepy: { eye: ["wide", "wide"], brow: [-6, -6], mouth: "smileWide" },                          // the parents: wide unblinking stare, a smile held too long
  creepy2: { eye: ["wide", "wide"], brow: [4, -2], mouth: "dash" },                                    // the dead-calm stare
  cheer: { eye: ["happy", "happy"], brow: [-5, -5], mouth: "laugh" },
  // grief: a parent losing a child. Eyes squeezed shut, brows steep (inner ends far up), wailing mouth, tears streaming
  anguish: { eye: ["sob", "sob"], brow: [-6, 4], mouth: "wail", extra: "tears", browY: 6 },
  // the moment of loss: eyes wide open and wet, brows steep, screaming
  desperate: { eye: ["wide", "wide"], brow: [-6, 4], mouth: "wail", extra: "welling", browY: 6 },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

/** FACE ANIMATION (set by drawChar around one character draw). from/k: blend from another expression (k 0 = from, 1 = current);
 *  open: talking-mouth openness 0..1 (-1 = use the expression's mouth); lids are continuous (0 open .. 1 shut). */
export const FA: { from: Expr | null; k: number; open: number; wide: number } = { from: null, k: 1, open: -1, wide: 0.5 };
const backOut = (k: number) => { const q = Math.min(1, Math.max(0, k)) - 1; return q * q * (2.7 * q + 1.7) + 1; };
const NOLID: EyeK[] = ["happy", "squeeze", "spiral", "dash", "sob"];
/** brows of the current expression, blended from FA.from with a small overshoot */
export const browOf = (expr: Expr, side: number, facing: number): [number, number, number] => { const pick = (e: Expr): [number, number, number] => { const F = FACE[e], b = F.brow2 && side === (facing || 1) ? F.brow2 : F.brow; return [b[0], b[1], F.browY ?? 0]; };
  const b = pick(expr); if (!FA.from || FA.k >= 1) return b; const a = pick(FA.from), e = backOut(FA.k); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; };
/** draw something squashed about (x, y) along the pen's (rotated) axes */
const scaled = (p: Pen, x: number, y: number, sx: number, sy: number, fn: () => void) => { const g = p.g, c = p.P(x, y), a = p.rot ? p.rot[0] : 0; g.save(); g.translate(c[0], c[1]); g.rotate(a); g.scale(sx, sy); g.rotate(-a); g.translate(-c[0], -c[1]); fn(); g.restore(); };
/** an eye with a continuous eyelid: the lid slides down over the eye, the lower lid rises a little */
const eyeLid = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string, lid: number) => {
  if (lid <= 0.02) { eye(p, kind, x, ey, u, side, look, skin); return; }
  if (NOLID.includes(kind)) { if (kind === "dash" || kind === "spiral") eye(p, kind, x, ey, u, side, look, skin); else scaled(p, x, ey + 2 * u, 1, Math.max(0.12, 1 - 0.88 * lid), () => eye(p, kind, x, ey, u, side, look, skin)); return; }
  if (lid >= 0.9) { eye(p, "dash", x, ey + 0.5 * u, u, side, look, skin); return; }
  const big = kind === "shock" || kind === "shockHalf" || kind === "wide", R = big ? 13.5 * u : 9.5 * u, yT = ey - R + lid * (R + 0.5 * u), yB = ey + R - lid * (R - 2.5 * u);
  p.clip([[x - 15 * u, yT], [x + 15 * u, yT], [x + 15 * u, yB], [x - 15 * u, yB]], () => eye(p, kind, x, ey, u, side, look, skin));
  const hw = (big ? 11 : 9) * u * Math.min(1, 0.55 + lid); p.stroke([[x - hw, yT], [x + hw, yT]], 3.6 * u); };
/** talking mouth with continuous openness (0 shut .. 1 wide open) */
const HAPPY: MouthK[] = ["smile", "smileWide", "grin", "laugh", "smirk", "lick"];
const talkMouth = (p: Pen, mx: number, my: number, u: number, open: number, wide: number, happy: boolean) => { const o = Math.min(1, Math.max(0, open));
  if (o < 0.1) { p.stroke([[mx - (5 + 2 * wide) * u, my], [mx + (5 + 2 * wide) * u, my - 0.5 * u]], 4 * u); return; }
  const rx = (6.5 + 5 * wide + 1.5 * o) * u, ry = (2.5 + 9.5 * o) * u; if (happy) { dmouth(p, mx, my - u, rx, ry, u, o > 0.55); return; }
  // neutral or annoyed speech: an oval that opens downward, top teeth showing, no smile
  const ex2 = rx * 0.82, ey2 = ry * 0.62, cy2 = my + ey2 * 0.55; p.ell(mx, cy2, ex2, ey2, MOUTH, 0);
  if (o > 0.3) p.clip([[mx - ex2, cy2 - ey2], [mx + ex2, cy2 - ey2], [mx + ex2, cy2 - ey2 + 2.6 * u], [mx - ex2, cy2 - ey2 + 2.6 * u]], () => p.ell(mx, cy2, ex2, ey2, WHITE, 0));
  if (o > 0.6) p.ell(mx, cy2 + 0.5 * ey2, 0.45 * ex2, 0.3 * ey2, TONGUE, 0);
  p.ell(mx, cy2, ex2, ey2, null, 3 * u); };

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": if (STYLE.detail === "rich") { p.ell(lx, ey, 4.7 * u, 6.6 * u, INK, 0); p.dot(lx - 1.5 * u, ey - 2.5 * u, 1.75 * u, WHITE); p.dot(lx + 1.5 * u, ey + 2.4 * u, 0.95 * u, "rgba(255,255,255,0.75)"); } else p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "wide": p.ell(x, ey, 8.5 * u, 9.5 * u, WHITE, 2.4 * u); p.dot(lx, ey + u, 3.6 * u); break;
    case "droop": p.ell(lx, ey + u, 5.5 * u, 5 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - 2 * u * side], [x + 9 * u, ey + 2 * u * side]], lw); break;
    case "glare": p.ell(lx, ey + 0.5 * u, 4.4 * u, 5 * u, INK, 0); p.stroke([[x - side * 9 * u, ey - 6 * u], [x + side * 9 * u, ey - 1.5 * u]], lw * 1.1); break;
    case "tired": p.ell(lx, ey + 1.5 * u, 6 * u, 4 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey + 1.5 * u], [x + 9 * u, ey + 1.5 * u]], lw); p.arc(x, ey + 7 * u, 6 * u, 2.5 * u, 20, 160, 1.4 * u); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "sob": { const s: P2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10, xx = x - side * 9 * u + side * 18 * u * t; s.push([xx, ey + 1.5 * u - 6.5 * u * Math.sin(Math.PI * t) + (t - 0.5) * 4 * u]); }
      p.stroke(s, lw * 1.15); p.stroke([[x - side * 4 * u, ey + 5 * u], [x + side * 5 * u, ey + 6.5 * u]], 1.8 * u); break; }
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    case "yell": { // peak battle cry: huge mouth, corners pulled DOWN, top teeth, tongue (reads angry, never happy)
      const K = 1.3 * k, pts: P2[] = [[mx - 18 * u * K, my + 4 * u], [mx - 9 * u * K, my - 7 * u], [mx + 9 * u * K, my - 7 * u], [mx + 18 * u * K, my + 4 * u], [mx + 13 * u * K, my + 22 * u], [mx - 13 * u * K, my + 22 * u]];
      p.poly(pts, MOUTH, 0);
      p.clip(pts, () => { p.poly([[mx - 20 * u * K, my - 8 * u], [mx + 20 * u * K, my - 8 * u], [mx + 20 * u * K, my - 1 * u], [mx - 20 * u * K, my - 1 * u]], WHITE, 0); p.ell(mx, my + 21 * u, 10 * u * K, 6 * u, TONGUE, 0); });
      p.poly(pts, null, 3.4 * u); break; }
    case "wail": { // crying out: wide open, corners pulled DOWN (sad, never angry: no teeth grit), top teeth, tongue
      const pts: P2[] = [[mx - 15 * u * k, my + 4 * u], [mx - 9 * u * k, my - 3.5 * u], [mx, my - 5.5 * u], [mx + 9 * u * k, my - 3.5 * u], [mx + 15 * u * k, my + 4 * u], [mx + 11 * u * k, my + 16 * u], [mx, my + 19 * u], [mx - 11 * u * k, my + 16 * u]];
      p.poly(pts, MOUTH, 0);
      p.clip(pts, () => { p.poly([[mx - 16 * u * k, my - 7 * u], [mx + 16 * u * k, my - 7 * u], [mx + 16 * u * k, my - 1.5 * u], [mx - 16 * u * k, my - 1.5 * u]], WHITE, 0); p.ell(mx, my + 17 * u, 8 * u * k, 5 * u, TONGUE, 0); });
      p.poly(pts, null, 3.2 * u); break; }
    case "shout": { // big open yell: rounded trapezoid, top teeth, tongue
      const pts: P2[] = [[mx - 15 * u * k, my - 5 * u], [mx + 15 * u * k, my - 5 * u], [mx + 11 * u * k, my + 14 * u], [mx - 11 * u * k, my + 14 * u]];
      p.poly(pts, MOUTH, 0);
      p.clip(pts, () => { p.poly([[mx - 16 * u * k, my - 6 * u], [mx + 16 * u * k, my - 6 * u], [mx + 16 * u * k, my - 1 * u], [mx - 16 * u * k, my - 1 * u]], WHITE, 0); p.ell(mx, my + 13 * u, 8 * u * k, 5 * u, TONGUE, 0); });
      p.poly(pts, null, 3 * u); break; }
    case "grimace":
      p.poly([[mx - 13 * u * k, my - 3 * u], [mx + 13 * u * k, my - 5 * u], [mx + 12 * u * k, my + 5 * u], [mx - 12 * u * k, my + 4 * u]], WHITE, 3 * u);
      p.stroke([[mx - 12 * u * k, my + 0.5 * u], [mx + 12 * u * k, my]], 1.4 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4.5 * u]], 1.3 * u);
      break;
    case "pout": p.ell(mx + 2 * u, my + 1 * u, 4.5 * u * k, 2.6 * u, MOUTH, 2.4 * u); break;
    case "frownOpen": p.ell(mx, my + 4 * u, 8 * u * k, 6 * u, MOUTH, 3 * u, 180, 360); p.stroke([[mx - 8 * u * k, my + 4 * u], [mx + 8 * u * k, my + 4 * u]], 3 * u); break;
    case "closed": p.stroke([[mx - 6 * u * k, my], [mx + 6 * u * k, my]], 4.2 * u); break;
    case "talkS": p.ell(mx, my + u, 6 * u * k, 3.5 * u, MOUTH, 3 * u); break;
    case "talkM": dmouth(p, mx, my - u, 9 * u * k, 7 * u, u); break;
    case "talkA": dmouth(p, mx, my - u, 12 * u * k, 11 * u, u, true); break;
    case "talkE": p.poly([[mx - 11 * u * k, my - 2 * u], [mx + 11 * u * k, my - 2 * u], [mx + 9 * u * k, my + 5 * u], [mx - 9 * u * k, my + 5 * u]], MOUTH, 3 * u);
      p.poly([[mx - 9 * u * k, my - 1 * u], [mx + 9 * u * k, my - 1 * u], [mx + 9 * u * k, my + 1.5 * u], [mx - 9 * u * k, my + 1.5 * u]], WHITE, 0); break;
    case "talkO": p.ell(mx, my + 2 * u, 6.5 * u * k, 8 * u, MOUTH, 3 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
export const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, mouthK?: MouthK) => {
  const u = W / 100, blend = !!FA.from && FA.k < 1 && FA.from !== expr, K = blend ? FA.k : 1, G = blend ? FACE[FA.from as Expr] : FACE[expr], T = FACE[expr], F = K < 0.5 ? G : T, fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex, idx = (facing ? side === facing : side > 0) ? 1 : 0;
    // an expression change happens through a quick blink: the old eye shuts, the new one opens
    const diff = blend && G.eye[idx] !== T.eye[idx], kind = F.eye[idx], tl = diff ? (K < 0.5 ? K / 0.5 : 1 - (K - 0.5) / 0.5) : 0;
    eyeLid(p, kind, x, ey, u, side, look, skin, Math.max(lid, tl * 0.92));
    const [dI, dO, bY] = browOf(expr, side, facing), by = ey - (brim ? 17 : 20) * u + bY * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (FA.open >= 0) talkMouth(p, mx, my, u, FA.open, FA.wide, HAPPY.includes(T.mouth));
  else { const mA = mouthK ?? G.mouth, mB = mouthK ?? T.mouth;
    if (blend && mA !== mB) { // the old mouth closes to a line, the new one opens with a small overshoot
      if (K < 0.4) { const a = K / 0.4; scaled(p, mx, my, 1 - 0.3 * a, 1 - 0.85 * a, () => mouth(p, mA, mx, my, u)); }
      else { const b = (K - 0.4) / 0.6, e = backOut(b); scaled(p, mx, my, 0.7 + 0.3 * e, 0.15 + 0.85 * e, () => mouth(p, mB, mx, my, u)); } }
    else mouth(p, mB, mx, my, u); }
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  const fs = facing || 1;
  if (F.extra === "sweat") for (const [dx, dy, k] of [[44, -26, 1], [52, -8, 0.7]]) { const x = cx + dx * u * fs, y = cy + dy * u, r = 5 * u * k;
    p.poly([[x, y - 2.3 * r], [x + r, y], [x + 0.7 * r, y + 0.75 * r], [x, y + r], [x - 0.7 * r, y + 0.75 * r], [x - r, y]], "#bfe6ff", 1.8 * u); }
  if (F.extra === "vein") { const x = cx + 30 * u * fs, y = cy - 34 * u; for (const a of [0, 90, 180, 270]) { const r0 = (a * Math.PI) / 180; p.arc(x + Math.cos(r0) * 6 * u, y + Math.sin(r0) * 6 * u, 4 * u, 4 * u, a + 120, a + 240, 2.6 * u, "#c0353a"); } }
  if (F.extra === "sparkle") { const x = cx - 44 * u * fs, y = cy - 40 * u; for (const a of [0, 45, 90, 135]) { const r0 = (a * Math.PI) / 180; p.stroke([[x - Math.cos(r0) * (a % 90 ? 5 : 10) * u, y - Math.sin(r0) * (a % 90 ? 5 : 10) * u], [x + Math.cos(r0) * (a % 90 ? 5 : 10) * u, y + Math.sin(r0) * (a % 90 ? 5 : 10) * u]], 2.4 * u, "#f2c230"); } }
  if (F.extra === "question") { const x = cx + 46 * u * fs, y = cy - 50 * u; p.arc(x, y, 7 * u, 7 * u, 180, 450, 3 * u); p.stroke([[x, y + 7 * u], [x, y + 12 * u]], 3 * u); p.dot(x, y + 18 * u, 2 * u); }
  if (F.extra === "tear") { const x = cx + 14 * u * fs, y = cy + 9 * u; p.ell(x, y, 2.6 * u, 4 * u, "#9fd4ff", 1.4 * u); }
  if (F.extra === "tears") for (const side of [-1, 1]) { // two streams down the cheeks, outside the mouth, with drops falling off
    const x0 = fx + side * (ex + 3 * u), y0 = ey + 5 * u, L: P2[] = [], R: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, xx = x0 + side * (9 * u * t) + 1.6 * u * Math.sin(t * 9), yy = y0 + 27 * u * t, w = (2.2 + 1.6 * t) * u; L.push([xx - w, yy]); R.push([xx + w, yy]); }
    p.poly([...L, ...R.reverse()], "#9fd4ff", 1.6 * u);
    const xe = x0 + side * 9 * u; p.ell(xe + side * 2 * u, y0 + 35 * u, 2.6 * u, 3.6 * u, "#9fd4ff", 1.4 * u); p.ell(xe + side * 5 * u, y0 + 43 * u, 1.8 * u, 2.6 * u, "#9fd4ff", 1.2 * u); }
  if (F.extra === "welling") for (const side of [-1, 1]) { const x = fx + side * ex; p.arc(x, ey + 2 * u, 8.5 * u, 8.5 * u, 30, 150, 2.6 * u, "#7cc4f4");
    if (side === fs) p.ell(x + side * 5 * u, ey + 15 * u, 2.6 * u, 4 * u, "#9fd4ff", 1.4 * u); }
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.3) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type HeadCtx = { cx: number; hc: number; H: Blob; W: number; HH: number; u: number; facing: number; light: number; thick: number; ow: number; mx: number; my: number; mk: MouthK };
export type BodyCtx = { tcx: number; T: Blob; chin: number; torsoBot: number; hipY: number; HH: number; W: number; u: number; light: number; thick: number; ow: number;
  handR: P2; handL: P2; shR: P2; shL: P2; facing: number; mode: string };
export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  /** seen from behind (walking away from the camera): no face, the back of the hair, no chest prints */
  back?: boolean;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number; waveL?: number; point?: 1 | -1; mouthK?: MouthK;
  /** costume hooks: drawn inside the same transform as their anchor (head / torso), so they move with the pose */
  headBack?: (p: Pen, c: HeadCtx) => void; head?: (p: Pen, c: HeadCtx) => void; torso?: (p: Pen, c: BodyCtx) => void;
  /** in front of the body, in the torso transform, with this frame's hand points (weapons, shields) */
  held?: (p: Pen, c: BodyCtx) => void; heldBack?: (p: Pen, c: BodyCtx) => void;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** explicit joint rig (stick / normal bodies): pelvis drop and shift, lean, shoulder offsets, [elbow, hand] and [knee, foot] in card px */
  rig?: RigIn;
  /** custom arms: [elbow, hand] offsets from the shoulder in head-heights (x toward screen right); drawn in front of the torso */
  armL?: [P2, P2]; armR?: [P2, P2]; armRTop?: boolean;
  /** drawn after the head, in the body transform, with this frame's hand points (megaphone at the mouth, a pan above the head) */
  top?: (p: Pen, c: BodyCtx) => void;
  /** a named action pose per arm (see ACTS), blended in by k (0..1); t drives small motions (thumbs, spoon, wiping) */
  act?: { L?: string; R?: string; k?: number; t?: number; prop?: string; ph?: number };
  /** the body turns toward the action (-1 screen left .. 1 screen right): feet, hips and the far arm follow; the face stays to the front */
  turn?: number;
  /** v4 body yaw in degrees, a full 360: 0 body faces us, 90 body faces screen right (profile), 180 back to us, -90 faces screen left. The face still looks to the front. Default: turn * 90, or the walk/stand facing * 75 */
  yaw?: number;
  /** false: the face turns with the body (old look). Default: the face always looks to the front */
  faceFwd?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
  if (col.toLowerCase() === "#ffffff") { // bare feet: three little toes at the front
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d: P2 = [dx / l, dy / l], n: P2 = [-d[1], d[0]];
    for (const k of [-1, 0, 1]) { const c: P2 = [b[0] + d[0] * w * 0.32 + n[0] * k * w * 0.3, b[1] + d[1] * w * 0.32 + n[1] * k * w * 0.3 - w * 0.12]; p.dot(c[0], c[1], w * 0.24, INK); p.dot(c[0], c[1], w * 0.16, col); } }
};

/** head tilt (degrees, toward the right-hand action) each pose adds: the head leans into a phone, droops into a palm */
const ACT_TILT: Record<string, number> = { call: 7, cheek: 9, forehead: -4, read: 0, temple: 5, selfie: -6, fan: -4 };
export const STYLE = { body: "bean" as "bean" | "normal" | "stick", finish: "gloss" as "flat" | "gloss", detail: "rich" as "rich" | "classic" };
/** the character being drawn (set by cast.ts drawChar) so the rich look knows whose clothes and hair to draw */
export const WHO: { kind: string; v: number } = { kind: "", v: 0 };
export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const bs = o.body ?? STYLE.body; if (bs !== "bean") return bodyNormal(p, o, opts, bs === "stick");
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, waveL, point,
    light = DEF_LIGHT, facing = 0, seed = 1, back = false } = opts;
  p.light = light; p.autoGloss = true; const faceF = opts.faceFwd === false ? facing : 0;
  // v4: the body turns a full 360 (yaw), the face stays to the front
  const yaw0 = opts.yaw ?? (opts.turn !== undefined ? opts.turn * 90 : opts.faceFwd !== false && facing && !back ? facing * 75 : 0), yawN = ((((yaw0 % 360) + 540) % 360) - 180);
  const sY = Math.sin(rad(yawN)), pf = Math.abs(sY), bBack = Math.abs(yawN) > 100 && !back, turn = sY, tdir = sY > 0.3 ? 1 : sY < -0.3 ? -1 : 0, lq = 1 - 0.65 * pf, aq = 1 - 0.7 * pf;
  const heel = bBack && pf < 0.6;   // back to us: feet are short heels, toes away
  const walking = mode === "march" || mode === "stroll";
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  // joint rig (rig.ts solvePose): hips drop (crouch), shift sideways (weight), lean; [elbow, hand] / [knee, foot] in card px
  const R = opts.rig, rg = !!R && mode !== "sit" && mode !== "fall", rgDrop = rg ? (R!.drop ?? 0) : 0;
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.022 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + (rg ? rgDrop * HH : bob);
  // weight shift: the upper body moves over the foot that is on the ground
  const wsh = walking && !rg ? (mode === "march" ? 3.5 : 3) * (W / 100) * Math.sin(two * phase) : 0;
  const shX = rg ? (R!.shift ?? 0) * HH : 0;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u, rich = STYLE.detail === "rich", kd = WHO.kind;
  const legS = (pts: P2[]) => (rich && kd !== "monster" ? richLeg(p, pts, o, u, skin) : p.stroke(pts, legW, legCol));
  const footS = (a: P2, b: P2) => (rich && kd !== "monster" ? richShoe(p, a, b, u, footCol, skin, kd === "cecille" || kd === "dalaga" || kd === "reporter") : footStroke(p, a, b, footW, footCol));
  const clothe = (part: "torso" | "skirt" | "top", cx: number, a: number, y0: number, y1: number) => { if (rich && kd && !back && Math.abs(yawN) <= 100) richCloth(p, kd, WHO.v, { part, cx, a, y0, y1, u, HH, o }); };
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      legS(curve(h, k, f));
      footS([f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u]);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      legS(curve(h, k, f));
      footS(f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u]);
    });
  } else if (rg && R!.leg?.L && R!.leg?.R) {
    // rig legs: straight bones hip -> knee -> ankle; feet point outward, or along the walk in a profile walk
    for (const side of [-1, 1]) {
      const [K, F] = side < 0 ? R!.leg!.L! : R!.leg!.R!, hx = 300 + shX + side * 15 * u * (R!.hipK ?? 1), fd = tdir || (facing && (R!.hipK ?? 1) < 0.8 ? facing : side);
      if ((R as any).sitFront) {   // seated, facing us: short foreshortened thigh, a round knee, the shin straight down, the shoe toe pointing at us
        legS([[hx, hipY], K, F]);
        p.ell(K[0], K[1], legW * 0.95, legW * 0.85, legCol, 2 * u);
        p.ell(F[0] + side * 1.5 * u, F[1] - 1 * u, footW * 0.95, footW * 0.62, footCol, 2.2 * u);
      } else {
        legS([[hx, hipY], K, F]);
        if (heel) p.ell(F[0], F[1], footW * 0.75, footW * 0.6, footCol, 2.2 * u); else footS([F[0] - fd * 3 * u, F[1]], [F[0] + fd * 13 * u, F[1] + 0.5 * u]);
      }
    }
  } else if (o.dress) {
    const L = mode === "march" ? lift * 0.9 : mode === "stroll" ? lift * 0.6 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L, fx = 300 + 9 * u * sY + side * (12 * u + up * 0.08) * lq, fy = sole - 4 * u - up, fd3 = tdir || side;
      legS([[fx - side * up * 0.04, sole - 0.4 * HH], [fx + side * u, fy]]);
      if (heel) p.ell(fx, fy, footW * 0.75, footW * 0.6, footCol, 2.2 * u); else footS([fx - fd3 * 3 * u, fy], [fx + fd3 * 12 * u, fy + u]);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.85 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      // v4: a turned body strides along the way it faces (the lifted foot swings forward, the planted one slides back), knee forward
      const strd = walking && tdir ? -tdir * pf * (mode === "march" ? 0.36 : 0.2) * HH * Math.cos(two * (phase + ph)) : 0;
      const hx = 300 + 9 * u * sY + side * 15 * u * lq + wsh * 0.5, fx = 300 + 9 * u * sY + side * (22 * u - up * 0.06) * lq + strd, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.3) * lq + tdir * pf * up * 0.45, (hipY + fy) / 2 - up * 0.22];
      legS(curve([hx, hipY], k, [fx, fy]));
      const fd2 = tdir || side; if (heel) p.ell(fx, fy, footW * 0.75, footW * 0.6, footCol, 2.2 * u); else footS([fx - fd2 * 3 * u, fy], [fx + fd2 * 13 * u, fy + 0.5 * u]);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.6 * Math.sin(two * phase) : 0;
  const A = tilt + (rg ? (R!.tilt ?? 0) : sway);
  const TR = A || shX || wsh ? [rad(A), 300, hipY, shX + wsh, 0] : null;
  p.rot = TR;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06 * (1 - 0.3 * pf), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * faceF + 9 * u * turn, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a * aq, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u) * aq;
    const hx = ex + side * 3 * u * aq - side * 13 * u * Math.max(0, fwd) + side * 6 * u * Math.max(0, -fwd);
    return [S, [ex - side * 4 * u * Math.max(0, fwd), S[1] + 0.48 * HH - 5 * u * Math.max(0, fwd)], [hx, chin + 1.04 * HH - Math.max(0, fwd) * 20 * u - Math.max(0, -fwd) * 4 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; rg?: boolean; top?: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else {
    if (waveL !== undefined) {
      const S = sh(-1);
      arms.push({ pts: [S, [tcx - 1.1 * T.a - 10 * u - 3 * u * waveL, S[1] - 0.22 * HH], [tcx - 1.18 * T.a - 16 * u - 12 * u * waveL, S[1] - 0.6 * HH]], front: false });
    } else if (point === -1) {
      const S = sh(-1);
      arms.push({ pts: [S, [tcx - 1.15 * T.a - 16 * u, S[1] + 0.06 * HH], [tcx - 1.3 * T.a - 40 * u, S[1] - 0.04 * HH]], front: false });
    } else arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (point === 1) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.15 * T.a + 16 * u, S[1] + 0.06 * HH], [tcx + 1.3 * T.a + 40 * u, S[1] - 0.04 * HH]], front: false });
    } else if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const custom = (side: number, k: [P2, P2]): Arm => { const S = sh(side); return { pts: [S, [S[0] + k[0][0] * HH, S[1] + k[0][1] * HH], [S[0] + k[1][0] * HH, S[1] + k[1][1] * HH]], front: true }; };
  if (opts.armL) arms[0] = custom(-1, opts.armL);
  if (opts.armR) { if (arms.length < 2) arms.push(custom(1, opts.armR)); else arms[1] = custom(1, opts.armR); if (opts.armRTop) arms[1].front = false; }
  if (rg) for (const side of [-1, 1]) { const RA = side < 0 ? R!.arm?.L : R!.arm?.R; if (!RA) continue;
    // solver points include the weight shift; the pen adds it back as a translation
    const so = (side < 0 ? R!.sh?.L : R!.sh?.R) ?? [0, 0], S0 = sh(side), S: P2 = [S0[0] + so[0], S0[1] + so[1]], E: P2 = [RA[0][0] - shX, RA[0][1]], Hd: P2 = [RA[1][0] - shX, RA[1][1]];
    // arm in front when the hand is over the body or crosses the centre line; over the head (drinking, face) it goes on top of the head
    const over = Math.abs(Hd[0] - tcx) < 0.95 * T.a && Hd[1] > chin - 0.05 * HH && Hd[1] < torsoBot + 0.1 * HH, cross = side * (Hd[0] - tcx) < -0.15 * T.a && Hd[1] < torsoBot + 0.3 * HH;
    const onHead = Hd[1] < chin + 0.02 * HH && Math.abs(Hd[0] - 300) < 1.05 * H.a && Hd[1] > crown;
    arms[side < 0 ? 0 : 1] = { pts: [S, E, Hd], front: over || cross || onHead, rg: true, top: onHead } as Arm; }
  // ---- action poses: each arm reaches a named target (body or head space), the elbow solved with real arm lengths, bending to the side the pose asks ----
  const act = opts.act; type ArmX = Arm & { layer?: "back" | "front" | "top"; propFn?: () => void; palm?: number };
  const actTilt = act ? ((act.R && ACT_TILT[act.R]) ? ACT_TILT[act.R] : 0) - ((act.L && ACT_TILT[act.L]) ? ACT_TILT[act.L] : 0) : 0;
  if (act && mode !== "fall" && !back) {
    const k = clamp(act.k ?? 1, 0, 1), at = act.t ?? 0, Ah0 = (tilt + (rg ? (R!.tilt ?? 0) : 0)) + headTilt + actTilt * k, [cpx0, cpy0] = rotAbout([300, chin], rad(tilt + (rg ? (R!.tilt ?? 0) : 0)), [300, hipY]);
    const A0 = tilt + (rg ? (R!.tilt ?? 0) : 0);
    const hd = (dx: number, dy: number): P2 => { const w = rotAbout([300 + dx * H.a, hc + dy * H.b], rad(Ah0), [300, chin]); const wx = w[0] + cpx0 - 300 + shX + (tcx - 300), wy = w[1] + cpy0 - chin; return rotAbout([wx - shX, wy], -rad(A0), [300, hipY]); };
    const bd = (dx: number, dy: number): P2 => [tcx + dx * T.a, chin + dy * HH];
    const Lu = 0.5 * HH, Lf = 0.46 * HH;
    const solve = (S: P2, Ht: P2, hint: P2): [P2, P2] => { let dx = Ht[0] - S[0], dy = Ht[1] - S[1], d = Math.hypot(dx, dy); const mx = (Lu + Lf) * 0.97; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, 1);
      const a = (Lu * Lu - Lf * Lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, Lu * Lu - a * a)), ux = dx / d, uy = dy / d, E1: P2 = [S[0] + ux * a - uy * h, S[1] + uy * a + ux * h], E2: P2 = [S[0] + ux * a + uy * h, S[1] + uy * a - ux * h];
      const E = Math.hypot(E1[0] - hint[0], E1[1] - hint[1]) < Math.hypot(E2[0] - hint[0], E2[1] - hint[1]) ? E1 : E2; return [E, [S[0] + dx, S[1] + dy]]; };
    const pose = (name: string, s: number): { H: P2; E: P2; layer: "back" | "front" | "top"; palm?: number } | null => { const w = Math.sin(at * 7 + s);
      switch (name) {
        case "call": return { H: hd(s * 0.97, 0.12), E: bd(s * 2.1, 0.32), layer: "top" };
        case "read": case "text": return { H: bd(s * 0.3, 0.4 + (name === "text" ? 0.008 * Math.sin(at * 23 + s * 2) : 0)), E: bd(s * 1.55, 0.66), layer: "front" };
        case "papers": return { H: bd(s * 0.62, 0.36), E: bd(s * 1.6, 0.6), layer: "front" };
        case "lap": return { H: bd(s * 0.5, 0.96), E: bd(s * 1.4, 0.62), layer: "front" };
        case "knees": return { H: bd(s * 1.05, 1.08), E: bd(s * 1.5, 0.66), layer: "front" };
        case "hips": return { H: bd(s * 1.02, 0.84), E: bd(s * 1.85, 0.5), layer: "back" };
        case "forehead": return { H: hd(s * 0.48, -0.52), E: hd(s * 1.55, -0.05), layer: "top", palm: 1.35 };
        case "temple": return { H: hd(s * 0.92, -0.25), E: bd(s * 2.0, 0.2), layer: "top" };
        case "chin": return { H: hd(s * 0.1, 0.97), E: bd(s * 0.85, 0.75), layer: "top" };
        case "cheek": return { H: hd(s * 0.78, 0.72), E: bd(s * 0.9, 0.85), layer: "top" };
        case "cross": return { H: bd(-s * 0.78, 0.42 + (s > 0 ? 0.035 : 0)), E: bd(s * 1.3, 0.56), layer: s > 0 ? "front" : "front" };
        case "beg": return { H: bd(s * 0.07, 0.3), E: bd(s * 1.4, 0.62), layer: "front" };
        case "cry": return { H: hd(s * 0.6, 0.42), E: bd(s * 1.3, 0.5), layer: "top", palm: 1.35 };
        case "mouth": return { H: hd(s * 0.12, 0.55), E: bd(s * 1.25, 0.5), layer: "top", palm: 1.25 };
        case "eat": { const e = 0.5 - 0.5 * Math.cos(at * 2.6), Hh = hd(s * 0.15, 0.6), Lo = bd(s * 0.55, 0.78); return { H: [Lo[0] + (Hh[0] - Lo[0]) * e, Lo[1] + (Hh[1] - Lo[1]) * e], E: bd(s * 1.45, 0.58), layer: e > 0.45 ? "top" : "front" }; }
        case "fist": return { H: hd(s * 1.45, -0.15 + 0.06 * w), E: bd(s * 2.0, 0.28), layer: "front", palm: 1.3 };
        case "shake": return { H: bd(s * 1.9, 0.2 + 0.05 * w), E: bd(s * 1.6, 0.5), layer: "front" };
        case "shrug": return { H: bd(s * 2.0, 0.48), E: bd(s * 1.5, 0.66), layer: "back", palm: 1.2 };
        case "point": return { H: bd(s * 2.5, 0.16), E: bd(s * 1.7, 0.3), layer: "front" };
        case "wipe": return { H: hd(s * (0.55 - 0.7 * (0.5 + 0.5 * Math.sin(at * 5))), -0.62), E: hd(s * 1.6, 0.25), layer: "top" };
        case "carry": return { H: bd(s * 1.28, 1.0), E: bd(s * 1.3, 0.55), layer: "back" };
        case "table": return { H: bd(s * 0.45, 0.66), E: bd(s * 1.5, 0.74), layer: "front" };
        case "hang": return { H: bd(s * 1.25, 1.02), E: bd(s * 1.3, 0.55), layer: "back" };
        case "selfie": return { H: hd(s * 1.6, -0.55 + 0.02 * w), E: bd(s * 2.05, 0.05), layer: "front" };
        case "fan": return { H: hd(s * 1.2, 0.3 + 0.06 * Math.sin(at * 14)), E: bd(s * 1.85, 0.42), layer: "front" };
        case "toast": return { H: bd(s * 1.25, 0.02 + 0.03 * w), E: bd(s * 1.75, 0.42), layer: "front" };
        case "tea": return { H: bd(s * 0.55, 0.36), E: bd(s * 1.45, 0.62), layer: "front" };
        case "flaunt": return { H: bd(s * 2.2, 0.32 + 0.04 * w), E: bd(s * 1.75, 0.4), layer: "front" };
        default: return null; } };
    for (const side of [-1, 1]) { const name = side < 0 ? act.L : act.R; if (!name) continue; const P0 = pose(name, side); if (!P0) continue; const i = side < 0 ? 0 : 1, cur = arms[i] ?? { pts: hang(side, 0), front: false };
      const S = cur.pts[0], Ht: P2 = [cur.pts[2][0] + (P0.H[0] - cur.pts[2][0]) * k, cur.pts[2][1] + (P0.H[1] - cur.pts[2][1]) * k], hint: P2 = [cur.pts[1][0] + (P0.E[0] - cur.pts[1][0]) * k, cur.pts[1][1] + (P0.E[1] - cur.pts[1][1]) * k];
      const [E, Hd] = solve(S, Ht, hint), layer = k > 0.5 ? P0.layer : cur.front ? "front" : "back";
      const ax: ArmX = { pts: [S, E, Hd], front: layer !== "back", top: layer === "top", rg: true, layer, palm: P0.palm } as any; arms[i] = ax; }
    // turned body: the far arm tucks a little behind
    if (tdir && !act.L && !act.R) { const i = tdir > 0 ? 0 : 1; if (arms[i]) arms[i].front = false; }
    // props held in the drawing (they move with the hand and never float): a phone at the ear, a phone in both hands, papers, a spoon
    const RA = arms[1] as ArmX, LA = arms[0] as ArmX;
    const rrect = (cx: number, cy: number, w: number, h: number, ang: number): P2[] => { const pts: P2[] = [], r = Math.min(w, h) * 0.22, c = Math.cos(ang), sn = Math.sin(ang);
      for (const [qx, qy, a0] of [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]] as [number, number, number][]) for (let j = 0; j <= 4; j++) { const a = rad(a0 + j * 22.5), x = qx + r * Math.cos(a), y = qy + r * Math.sin(a); pts.push([cx + x * c - y * sn, cy + x * sn + y * c]); } return pts; };
    const phoneBack = (cx: number, cy: number, w: number, h: number, ang: number) => { p.poly(rrect(cx, cy, w, h, ang), "#1f232b", 2.2 * u); p.poly(rrect(cx, cy, w * 0.86, h * 0.92, ang), "#2c313b", 0);
      const c = Math.cos(ang), sn = Math.sin(ang), lx = -w * 0.22, ly = -h * 0.36; p.ell(cx + lx * c - ly * sn, cy + lx * sn + ly * c, w * 0.12, w * 0.12, "#11141a", 1.2 * u); p.ell(cx + lx * c - ly * sn, cy + lx * sn + ly * c, w * 0.05, w * 0.05, "#5a6a8a", 0); };
    for (const [A2, name, s] of [[RA, act.R, 1], [LA, act.L, -1]] as [ArmX, string | undefined, number][]) { if (!A2 || !name || k < 0.5) continue;
      if (name === "call") A2.propFn = () => { const [hx, hy] = A2.pts[2], ang = rad(-s * 14 + Ah0 * 0.6); phoneBack(hx - s * 0.02 * HH + Math.sin(ang) * 0.1 * HH, hy - Math.cos(ang) * 0.1 * HH, 0.13 * HH, 0.3 * HH, ang); };
      if (name === "selfie") A2.propFn = () => { const [hx, hy] = A2.pts[2]; phoneBack(hx - s * 0.03 * HH, hy - 0.08 * HH, 0.15 * HH, 0.3 * HH, rad(s * 18)); };
      if (name === "fan") A2.propFn = () => { const [hx, hy] = A2.pts[2]; for (let j = 0; j < 7; j++) { const ang = rad(-70 + j * 20) * s, L2 = 0.34 * HH, tip: P2 = [hx + Math.sin(ang) * L2, hy - Math.cos(ang) * L2], wv = 0.035 * HH, nx = Math.cos(ang) * wv, ny = Math.sin(ang) * wv;
          p.poly([[hx - nx * 0.5, hy - ny * 0.5], [hx + nx * 0.5, hy + ny * 0.5], [tip[0] + nx, tip[1] + ny], [tip[0] - nx, tip[1] - ny]], j % 2 ? "#3a7ad8" : "#d84a8a", 1.6 * u); p.ell((hx + tip[0]) / 2 + (tip[0] - hx) * 0.15, (hy + tip[1]) / 2 + (tip[1] - hy) * 0.15, wv * 0.5, wv * 0.5, "rgba(255,255,255,0.7)", 0); } };
      if (name === "toast") A2.propFn = () => { const [hx, hy] = A2.pts[2], g0 = 0.05 * HH; p.stroke([[hx, hy + 0.01 * HH], [hx, hy - 0.12 * HH]], 1.8 * u, "#dfe8f0"); p.poly([[hx - g0, hy - 0.12 * HH], [hx + g0, hy - 0.12 * HH], [hx + g0 * 0.8, hy - 0.26 * HH], [hx - g0 * 0.8, hy - 0.26 * HH]], "rgba(225,240,250,0.55)", 1.8 * u); p.poly([[hx - g0 * 0.92, hy - 0.125 * HH], [hx + g0 * 0.92, hy - 0.125 * HH], [hx + g0 * 0.86, hy - 0.19 * HH], [hx - g0 * 0.86, hy - 0.19 * HH]], "#8a0a1e", 0); };
      if (name === "tea") A2.propFn = () => { const [hx, hy] = A2.pts[2], w0 = 0.07 * HH; p.poly([[hx - w0, hy - 0.2 * HH], [hx + w0, hy - 0.2 * HH], [hx + w0 * 0.8, hy + 0.04 * HH], [hx - w0 * 0.8, hy + 0.04 * HH]], "#c8a078", 1.8 * u); for (let j = 0; j < 5; j++) p.ell(hx + (j - 2) * w0 * 0.35, hy - 0.01 * HH, w0 * 0.15, w0 * 0.15, "#2a1a10", 0); p.stroke([[hx + w0 * 0.3, hy - 0.2 * HH], [hx + w0 * 0.5, hy - 0.34 * HH]], 2.4 * u, "#e83a3a"); p.ell(hx, hy - 0.2 * HH, w0, w0 * 0.25, "#f4f0ea", 1.6 * u); };
      if (name === "eat") A2.propFn = () => { const [hx, hy] = A2.pts[2], tx = hx - s * 0.05 * HH, ty = hy - 0.13 * HH; p.stroke([[hx + s * 0.01 * HH, hy + 0.02 * HH], [tx, ty]], 2.6 * u, "#b8bcc4"); p.ell(tx, ty - 0.02 * HH, 0.035 * HH, 0.025 * HH, "#c8ccd4", 1.6 * u); p.ell(tx, ty - 0.03 * HH, 0.025 * HH, 0.014 * HH, "#fbfaf4", 0); };
    }
    const both = (n: string) => act.R === n && act.L === n && k >= 0.5;
    if (both("read") || both("text")) LA.propFn = () => { const a = LA.pts[2], b = RA.pts[2]; phoneBack((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05 * HH, 0.17 * HH, 0.32 * HH, 0); };
    if (both("papers")) LA.propFn = () => { const a = LA.pts[2], b = RA.pts[2], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 0.04 * HH, w = Math.abs(b[0] - a[0]) * 0.95, h = 0.5 * HH;
      [-0.06, 0.03, 0].forEach((ag, j) => { const pts = rrect(cx + (j - 1) * 0.02 * HH, cy + (1 - j) * 0.015 * HH, w, h, ag); p.poly(pts, j === 2 ? "#fbfaf4" : "#eeece4", 2 * u); });
      p.poly([[cx - w / 2 + 2 * u, cy - h / 2 + 2 * u], [cx + w / 2 - 2 * u, cy - h / 2 + 2 * u], [cx + w / 2 - 2 * u, cy - h / 2 + 0.07 * HH], [cx - w / 2 + 2 * u, cy - h / 2 + 0.07 * HH]], "#c81e2a", 0);
      for (let j = 0; j < 6; j++) p.stroke([[cx - w * 0.38, cy - h * 0.18 + j * 0.055 * HH], [cx + w * (0.15 + 0.2 * ((j * 37) % 5) / 5), cy - h * 0.18 + j * 0.055 * HH]], 1.6 * u, "#b8b6ae"); };
  }
  // v4 yaw: in profile the near arm is in front of the body and the far arm behind; with the back to us, hands working in front of the body are hidden behind it
  if (pf > 0.55 && tdir) { const near = arms[tdir > 0 ? 1 : 0], far = arms[tdir > 0 ? 0 : 1], farAct = !!(act && (tdir > 0 ? act.L : act.R) && (tdir > 0 ? act.L : act.R) !== "hang"); if (far && !(far as any).top && !farAct) far.front = false; if (near && !(act && (tdir > 0 ? act.R : act.L))) near.front = true; }
  if (bBack) for (const a of arms) if (a.front && !a.top) a.front = false;
  const pointing = (a: Arm, i: number) => (rg && (i === 0 ? R!.point?.L : R!.point?.R)) || (!rg && ((point === 1 && i === 1) || (point === -1 && i === 0)));
  const drawArm = (a: Arm) => { const i = arms.indexOf(a); (a as any).propFn?.(); const ap = (a as any).rg ? bonePath(a.pts) : curve(a.pts[0], a.pts[1], a.pts[2]); if (rich && kd !== "monster") richArm(p, ap, o, u, skin, (a as any).palm ?? 1); else { p.stroke(ap, 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u * ((a as any).palm ?? 1)); }
    if (pointing(a, i)) { const e = a.pts[1], h = a.pts[2], dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1; p.stroke([h, [h[0] + (dx / l) * 0.085 * W, h[1] + (dy / l) * 0.085 * W]], 2.6 * u, INK); } };
  const bctx: BodyCtx = { tcx, T, chin, torsoBot, hipY, HH, W, u, light, thick, ow, handL: arms[0].pts[2], handR: arms[1] ? arms[1].pts[2] : arms[0].pts[2],
    shL: sh(-1), shR: sh(1), facing, mode };
  (bctx as any).torsoPts = tp; (bctx as any).back = back;
  opts.heldBack?.(p, bctx);
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front && !(opts.armRTop && a === arms[1])) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const gw = !!(o as any).gown, hemY = gw ? sole - 0.015 * HH : sole - 0.35 * HH;   // gown: a princess ballgown, a wide bell to the floor
    const D: Blob = { a: 0.5 * W * (gw ? 1.26 : 0.98) * (1 - 0.22 * pf), b: 0.5 * (hemY - (chin + (gw ? 0.28 : -0.2) * HH)), nTop: gw ? 2.6 : 2.0, nBot: gw ? 4.2 : 3.0, egg: gw ? 0.5 : 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300 + 9 * u * sY, hemY - D.b, D);
    p.castOn(dp, light, 0.05 * HH, 0.05 * HH, 0.32);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    if (gw) { const cx0 = 300 + 9 * u * sY, wb = D.a * 0.96; p.clip(dp, () => { for (const k of [-0.62, -0.25, 0.12, 0.5]) p.stroke([[cx0 + k * 0.5 * wb, chin + 0.5 * HH], [cx0 + k * 1.05 * wb, hemY]], 1.6 * u, mul(o.dress!, [0.8, 0.82, 0.86]));
        p.band([[cx0 - 1.1 * wb, hemY - 0.05 * HH], [cx0, hemY - 0.035 * HH], [cx0 + 1.1 * wb, hemY - 0.05 * HH]], "#e8c05a", 0.022 * HH, 0);
        for (let i = 0; i < 26; i++) { const kx = ((i * 0.618) % 1) * 2 - 1, ky = (i * 0.383) % 1; p.dot(cx0 + kx * wb * (0.45 + 0.5 * ky), chin + 0.55 * HH + ky * (hemY - chin - 0.62 * HH), 1.4 * u, "rgba(255,250,222,0.92)"); } }); }
    p.clip(dp, () => clothe("skirt", 300 + 9 * u * sY, D.a, chin + 0.2 * HH, hemY));
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300 + 9 * u * sY, chin + 0.12 * HH, { ...Sw, a: Sw.a * (1 - 0.25 * pf) });
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(sp, () => clothe("top", 300 + 9 * u * sY, Sw.a, chin, chin + 0.42 * HH));
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.castOn(tp, light, 0.05 * HH, 0.05 * HH, 0.32);
    // a dress keeps its colour when the wearer sits or falls (the body is the dress; the top stays as a shawl below)
    const seatedDress = !!o.dress && !dress, tCol = seatedDress ? o.dress! : o.jacket;
    p.gradFill(tp, tCol, mul(tCol, SH_CLOTH), light);
    p.clip(tp, () => { if (!seatedDress) clothe("torso", tcx + (pf > 0.25 ? sY * 0.42 * T.a : 0), T.a, chin, torsoBot);
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < (o.buttons === "none" || (rich && kd && ["tanod", "tonyo", "lolo"].includes(kd)) ? 0 : 4); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        if (bBack) continue; p.dot(tcx + 2 * u * faceF + sY * 0.42 * T.a, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * faceF + sY * 0.42 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (seatedDress) { const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
      const sp = blobPts(tcx, chin + 0.12 * HH, Sw); p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light); p.inkRing(sp, ow * 0.9, thick); }
  }
  // chest prints follow the turned body (shifted toward the way it faces, clipped to it); none on the back
  if (opts.torso && !bBack) { if (pf > 0.25) { const c2 = { ...bctx, tcx: tcx + sY * 0.42 * T.a } as BodyCtx; p.clip(dress ? blobPts(300 + 9 * u * sY, chin + 0.12 * HH, { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 }) : tp, () => opts.torso!(p, c2)); } else if (rich && !dress && ["enforcer", "tindero", "pulis", "dealer", "mayor", "tonyo", "monster"].includes(kd)) { p.clip(tp, () => opts.torso!(p, bctx)); p.inkRing(tp, ow, thick); } else opts.torso(p, bctx); }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front && !a.top) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  opts.held?.(p, bctx);
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  // v4: the head sits on the neck of the turned body (it follows the torso's shift), and while walking or running it bounces with every step,
  // a beat behind the body (follow-through), with a small nod
  const hdx = tcx - 300, stepW = mode === "march" ? 1 : mode === "stroll" ? 0.55 : 0, hdy = walking ? -0.055 * HH * stepW * Math.max(0, Math.cos(2 * two * (phase - 0.07))) + 0.02 * HH * stepW : 0;
  const nod = walking ? 3.2 * stepW * Math.sin(2 * two * (phase - 0.07)) : 0;
  const Ah = A + headTilt + nod + actTilt * clamp(act?.k ?? 1, 0, 1), [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah || shX || wsh || hdx || hdy ? [rad(Ah), 300, chin, cpx - 300 + shX + wsh + hdx, cpy - chin + hdy] : null;
  const hctx: HeadCtx = { cx: 300, hc, H, W, HH, u, facing: faceF, light, thick, ow, mx: 300 + 8 * u * faceF, my: hc + 20 * u, mk: opts.mouthK ?? FACE[expr].mouth };
  (hctx as any).back = back;
  opts.headBack?.(p, hctx);
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.castOn(hp, light, 0.07 * HH, 0.06 * HH, 0.3);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.sheen(hp, 300 + Math.cos(light) * 0.5 * H.a, hc + 0.18 * H.b, 0.2 * H.a, 0.14 * H.b, 0.3);
  p.inkRing(hp, ow, thick);
  const hs0 = HAIR[kd], hs = typeof hs0 === "function" ? hs0(WHO.v) : hs0;
  if (rich && !back && o.hat === "hair" && hs) richHair(p, hs, o.hair!, H, 300, hc, u, ow, light, skin); else if (rich && !back && o.hat === "cap" && CAPS[kd]) richCap(p, CAPS[kd], o.cap!, H, 300, hc, u, ow, faceF, o.hair ?? "#2a1a14"); else hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  if (back) { const hairC = o.hat === "hair" || !o.hat ? (o.hair ?? "#2a1a14") : (o.hair ?? "#2a1a14");   // the back of the head: hair down to a soft nape line
    p.clip(hp, () => { const pts: P2[] = []; for (let i = 0; i <= 20; i++) { const x = 300 - 1.2 * H.a + (2.4 * H.a * i) / 20; pts.push([x, hc + 0.82 * H.b + 0.06 * H.b * Math.cos((Math.PI * (x - 300)) / (1.2 * H.a))]); } pts.push([300 + 1.3 * H.a, hc - 1.3 * H.b], [300 - 1.3 * H.a, hc - 1.3 * H.b]);
      p.gradFill(pts, hairC, mul(hairC, [0.7, 0.68, 0.7]), light, 0.3); });
    p.inkRing(hp, ow, thick); }
  else { p.autoGloss = false; faceFront(p, 300, hc, W, expr, faceF, look, lid, brim || (rich && !!CAPS[kd]), skin, o.moustache, o.build === "stout", opts.mouthK); if (rich && kd && kd !== "monster" && kd !== "rabbit") richFace(p, 300, hc, u, faceF, WOMEN.has(kd), false, !NOLID.includes(FACE[expr].eye[0])); p.autoGloss = true; }
  opts.head?.(p, hctx);
  p.rot = null; p.autoGloss = false;
  for (const a of arms) if (a.top) { p.rot = TR; drawArm(a); p.rot = null; } // hand at the face (drinking): arm over the head
  if (opts.top) { p.rot = TR; opts.top(p, bctx); p.rot = null; }
  if (opts.armR && opts.armRTop) { p.rot = TR; const a = arms[1]; if (rich && kd !== "monster") richArm(p, curve(a.pts[0], a.pts[1], a.pts[2]), o, u, skin); else { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 6 * u); } p.rot = null; }
};
export { mouth as drawMouth };

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/* ======================= NORMAL BODY =======================
 * Same bean head, but a human body: neck, shoulders, chest tapering to the waist, hips, arms and legs with volume
 * (thick-thin ink outline, lit-side gradient), mitten hands with a thumb, and shoes. Card space is the same
 * (600 x 1000, soles at y = 975) and the same hooks run, so every costume, hat and prop keeps working. */
const NB: Record<Build, { a: number; neck: number; torso: number; legs: number; sh: number; waist: number; hip: number; arm: number; leg: number; up: number; fore: number }> = {
  adult: { a: 116, neck: 0.1, torso: 1.3, legs: 1.88, sh: 1.12, waist: 0.8, hip: 0.86, arm: 0.2, leg: 0.25, up: 0.62, fore: 0.56 },
  stout: { a: 116, neck: 0.08, torso: 1.3, legs: 1.66, sh: 1.24, waist: 1.12, hip: 1.04, arm: 0.24, leg: 0.3, up: 0.6, fore: 0.54 },
  thin:  { a: 112, neck: 0.12, torso: 1.32, legs: 1.98, sh: 0.98, waist: 0.68, hip: 0.74, arm: 0.17, leg: 0.21, up: 0.64, fore: 0.58 },
  tall:  { a: 106, neck: 0.12, torso: 1.42, legs: 2.15, sh: 1.12, waist: 0.78, hip: 0.84, arm: 0.19, leg: 0.24, up: 0.7, fore: 0.62 },
  elder: { a: 116, neck: 0.08, torso: 1.26, legs: 1.72, sh: 1.02, waist: 0.88, hip: 0.88, arm: 0.18, leg: 0.23, up: 0.58, fore: 0.52 },
  kid:   { a: 112, neck: 0.06, torso: 0.98, legs: 1.22, sh: 0.86, waist: 0.74, hip: 0.76, arm: 0.17, leg: 0.21, up: 0.44, fore: 0.4 },
};
/** an outfit may ask for longer arms (armK): a fighter whose punches have to be seen to land */
const armScale = <T extends { up: number; fore: number }>(N: T, k?: number): T => (k && k !== 1 ? { ...N, up: N.up * k, fore: N.fore * k } : N);
/** "stick": normal clothing silhouette (shoulders, waist, hem, pants seat) on the original stick arms and legs with dot hands */
const NBS: Record<Build, { a: number; neck: number; torso: number; legs: number; sh: number; waist: number; hip: number; arm: number; leg: number; up: number; fore: number }> = {
  adult: { a: 118, neck: 0.05, torso: 1.12, legs: 1.38, sh: 0.92, waist: 0.76, hip: 0.8, arm: 0, leg: 0, up: 0.5, fore: 0.52 },
  stout: { a: 118, neck: 0.04, torso: 1.15, legs: 1.3, sh: 1.04, waist: 1.08, hip: 1.0, arm: 0, leg: 0, up: 0.5, fore: 0.5 },
  thin:  { a: 114, neck: 0.07, torso: 1.12, legs: 1.46, sh: 0.8, waist: 0.62, hip: 0.66, arm: 0, leg: 0, up: 0.52, fore: 0.54 },
  tall:  { a: 116, neck: 0.07, torso: 1.22, legs: 1.58, sh: 0.9, waist: 0.72, hip: 0.76, arm: 0, leg: 0, up: 0.56, fore: 0.58 },
  elder: { a: 118, neck: 0.04, torso: 1.08, legs: 1.24, sh: 0.94, waist: 0.86, hip: 0.86, arm: 0, leg: 0, up: 0.48, fore: 0.5 },
  kid:   { a: 112, neck: 0.03, torso: 0.86, legs: 0.98, sh: 0.8, waist: 0.72, hip: 0.74, arm: 0, leg: 0, up: 0.38, fore: 0.4 },
};
/** closed Catmull-Rom through key points (clockwise on screen) */
const smoothClosed = (k: P2[], per = 6): P2[] => {
  const out: P2[] = [], n = k.length;
  for (let i = 0; i < n; i++) { const p0 = k[(i + n - 1) % n], p1 = k[i], p2 = k[(i + 1) % n], p3 = k[(i + 2) % n];
    for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  return out;
};
/** outline of a limb along a polyline, width w0 -> w1, round caps; clockwise */
const limbOutline = (path: P2[], w0: number, w1: number, cap0 = true, cap1 = true): P2[] => {
  const n = path.length, L: P2[] = [], R: P2[] = [], nrm: P2[] = [];
  for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, w = (w0 + (w1 - w0) * (i / (n - 1))) / 2; nrm.push([nx, ny]);
    L.push([path[i][0] + nx * w, path[i][1] + ny * w]); R.push([path[i][0] - nx * w, path[i][1] - ny * w]); }
  const capPts = (c: P2, nv: P2, w: number, flip: boolean): P2[] => { const out: P2[] = []; const a0 = Math.atan2(nv[1], nv[0]);
    for (let j = 1; j < 8; j++) { const a = a0 + (flip ? 1 : -1) * Math.PI * (j / 8); out.push([c[0] + Math.cos(a) * w / 2, c[1] + Math.sin(a) * w / 2]); } return out; };
  const end = cap1 ? capPts(path[n - 1], nrm[n - 1], w1, false) : [], start = cap0 ? capPts(path[0], [-nrm[0][0], -nrm[0][1]], w0, false) : [];
  return [...L, ...end, ...R.reverse(), ...start];
};
const bodyNormal = (p: Pen, o: Outfit, opts: FrontOpts, stick = false) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, tilt = 0, headTilt = 0, wave, waveL, point,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const build = o.build ?? "adult", N = armScale(stick ? NBS[build] : NB[build], (o as any).armK), skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, N.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975;
  const tall = (1 + N.neck + N.torso + N.legs) * HH, thick = thickAngle(light), ow = 5 * u, f = facing;
  const bob = mode === "march" ? 0.02 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.012 * tall * Math.cos(2 * two * phase) : 0;
  const sit = mode === "sit", fall = mode === "fall", R = opts.rig, rg = !!R && !sit && !fall, rgDrop = rg ? (R!.drop ?? 0) : 0, rgShift = rg ? (R!.shift ?? 0) : 0;
  // vertical landmarks (y down). Sitting: hips drop to seat height (0.48 of the leg), thighs come toward the camera.
  const seat = stick ? 0.13 * HH : 0, hipY = sit ? sole - (stick ? 0.2 * HH + seat : 0.5 * N.legs * HH) : sole - N.legs * HH + (rg ? rgDrop * HH : bob);
  const shY = hipY - N.torso * HH, chin = shY - N.neck * HH, hc = chin - 0.92 * H.b, crown = hc - H.b;
  const px = 300 + rgShift * HH, tcx = 300 + 3 * u * f + rgShift * HH, shw = (N.sh * W) / 2, wa = (N.waist * W) / 2, hp = (N.hip * W) / 2, waistY = hipY - 0.36 * HH;
  const armW = N.arm * W, legW = N.leg * W;
  const jacket = o.jacket, jacketSh = mul(jacket, SH_CLOTH), pants = o.pants, pantsSh = mul(pants, SH_CLOTH), skinSh = mul(skin, SH_SKIN);
  const dress = !!o.dress && !sit && !fall;
  const sleeve = o.sleeve ?? (jacket === skin ? "none" : "long");
  const fillLimb = (pts: P2[], base: string, sh: string, w = ow * 0.85) => { p.gradFill(pts, base, sh, light, 0.3); p.inkRing(pts, w, thick); };
  // ---- legs, pants and shoes (not rotated) ----
  p.rot = null;
  type Leg = { hip: P2; knee: P2; ank: P2; side: number; up: number; rg?: boolean };
  const legs: Leg[] = [];
  for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    const hj: P2 = [tcx + side * hp * 0.5, hipY - 0.04 * HH];
    if (sit) { const k: P2 = [300 + side * (hp * 0.74 + 0.03 * W), hipY + 0.16 * HH], a: P2 = [300 + side * (hp * 0.82 + 0.04 * W), sole - 0.085 * HH]; legs.push({ hip: hj, knee: k, ank: a, side, up: 0 }); }
    else if (fall) { const k: P2 = [300 + side * (hp + 0.35 * HH), hipY + 0.35 * HH * (side < 0 ? 1.2 : 0.6)], a: P2 = [300 + side * (hp + 0.75 * HH), hipY + (side < 0 ? 0.62 : 0.12) * HH]; legs.push({ hip: hj, knee: k, ank: a, side, up: 0 }); }
    else { const L = mode === "march" ? lift * 1.2 : mode === "stroll" ? lift * 0.55 : 0, up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const a: P2 = [300 + side * (hp * 0.56 + 0.02 * W), sole - 0.085 * HH - up], k: P2 = [(hj[0] + a[0]) / 2 + side * (0.01 * W + up * 0.22), (hj[1] + a[1]) / 2 - up * 0.1];
      legs.push({ hip: hj, knee: k, ank: a, side, up }); }
  }
  if (stick) { // the original stick legs, starting under the pants seat
    legs.length = 0; const cy = hipY + seat, legColS = mix(o.shorts ? skin : pants, INK, 0.55), lw = 5.8 * u, fw = 7.5 * u;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const hx = tcx + side * hp * 0.42 * (rg ? (R!.hipK ?? 1) : 1), RL = rg ? (side < 0 ? R!.leg?.L : R!.leg?.R) : undefined;
      if (RL) { legs.push({ hip: [hx, cy], knee: RL[0], ank: RL[1], side, up: 0, rg: true }); continue; }
      if (sit) { const k: P2 = [300 + side * (hp * 0.62 + 4 * u), cy + 0.12 * HH], fpt: P2 = [300 + side * (hp * 0.72 + 6 * u), sole - 8 * u]; legs.push({ hip: [hx, cy], knee: k, ank: fpt, side, up: 0 }); }
      else if (fall) { const k: P2 = [300 + side * (hp + 0.3 * HH), cy + (side < 0 ? 0.42 : 0.3) * HH], fpt: P2 = [300 + side * (hp + 0.62 * HH), cy + (side < 0 ? 0.62 : 0.12) * HH]; legs.push({ hip: [hx, cy], knee: k, ank: fpt, side, up: 0 }); }
      else { const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0, up = Math.max(0, Math.sin(two * (phase + ph))) * L;
        const fx = 300 + side * (hp * 0.5 + 4 * u), fy = sole - 4 * u - up, k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (cy + fy) / 2 - up * 0.08];
        legs.push({ hip: [hx, cy], knee: k, ank: [fx, fy], side, up }); } }
    const dressHem = dress ? hipY + (o.skirtLen ?? 0.62) * (sole - hipY) : 0;
    for (const lg of legs) { const pts = (lg.rg ? [lg.hip, lg.knee, lg.ank] : curve(lg.hip, lg.knee, lg.ank, 12)).filter((q) => !dress || q[1] > dressHem - 0.06 * HH); if (pts.length > 1) p.stroke(pts, lw, legColS);
      const s = lg.side, [fx, fy] = lg.ank; if (fall) footStroke(p, [fx, fy], [fx + s * 14 * u, fy + (s < 0 ? 4 : -6) * u], fw, o.boots); else footStroke(p, [fx - s * 3 * u, fy], [fx + s * 13 * u, fy + 0.5 * u], fw, o.boots); }
    if (!dress) { const hc2 = o.shorts ?? pants, sy = hipY + seat + (o.shorts ? 0.1 * HH : 0.02 * HH);
      const hpts = smoothClosed([[tcx + hp * 0.98, waistY], [tcx + hp * 1.02, hipY], [tcx + hp * 0.82, sy], [tcx + hp * 0.12, sy], [tcx, sy - 0.06 * HH], [tcx - hp * 0.12, sy], [tcx - hp * 0.82, sy], [tcx - hp * 1.02, hipY], [tcx - hp * 0.98, waistY], [tcx, waistY - 0.02 * HH]], 4);
      p.gradFill(hpts, hc2, mul(hc2, SH_CLOTH), light, 0.3); p.inkRing(hpts, ow * 0.85, thick); }
  }
  const legLen = stick ? sole - hipY : Math.hypot(legs[0].ank[0] - legs[0].hip[0], legs[0].ank[1] - legs[0].hip[1]);
  const drawShoe = (lg: Leg) => { const s = lg.side, [ax, ay] = lg.ank, sx = ax + s * 0.05 * W, sy = ay + 0.045 * HH, Z = 1.3;
    const pts = smoothClosed([[sx + s * 0.17 * W * Z, sy - 0.01 * HH], [sx + s * 0.2 * W * Z, sy + 0.04 * HH * Z], [sx, sy + 0.055 * HH * Z], [sx - s * 0.11 * W * Z, sy + 0.045 * HH * Z], [sx - s * 0.12 * W * Z, sy - 0.02 * HH], [sx - s * 0.02 * W, sy - 0.065 * HH * Z], [sx + s * 0.1 * W * Z, sy - 0.05 * HH * Z]], 5);
    p.gradFill(pts, o.boots, mul(o.boots, SH_CLOTH), light, 0.3); p.inkRing(pts, ow * 0.85, thick);
    p.stroke([[sx - s * 0.12 * W, sy + 0.045 * HH], [sx + s * 0.22 * W, sy + 0.04 * HH]], 2.6 * u, mix(o.boots, "#ffffff", 0.35)); };
  const legPts = (lg: Leg, t0 = 0, t1 = 1) => { const c = curve(lg.hip, lg.knee, lg.ank, 14).slice(Math.round(t0 * 14), Math.round(t1 * 14) + 1); return c; };
  const shortsOn = !!o.shorts;
  if (stick) { /* drawn above */ }
  else if (dress) {
    // legs below the skirt only
    for (const lg of legs) { const pts = limbOutline(legPts(lg, 0.45, 1), legW * 0.78, legW * 0.66, false, true); fillLimb(pts, pants, pantsSh); }
    for (const lg of legs) drawShoe(lg);
  } else {
    if (sit) for (const lg of legs) { fillLimb(limbOutline([lg.knee, lg.ank], legW * 0.98, legW * 0.72, false, true), pants, pantsSh); if (shortsOn) fillLimb(limbOutline([lg.knee, [lg.knee[0], lg.knee[1] + 0.12 * HH]], legW * 1.12, legW * 1.0, true, false), o.shorts!, mul(o.shorts!, SH_CLOTH)); }
    else for (const lg of legs) { const pts = limbOutline(legPts(lg), legW * 1.12, legW * 0.7, false, true); fillLimb(pts, pants, pantsSh);
      if (shortsOn) { const sp = limbOutline(legPts(lg, 0, 0.42), legW * 1.24, legW * 1.02, false, false); fillLimb(sp, o.shorts!, mul(o.shorts!, SH_CLOTH)); } }
    // hips / seat: covers the tops of both thighs (no ink across the joint)
    const hc2 = shortsOn ? o.shorts! : pants, hpts = smoothClosed([[tcx + hp, waistY], [tcx + hp * 1.02, hipY - 0.05 * HH], [tcx + hp * 0.5, hipY + 0.02 * HH], [tcx, hipY + 0.06 * HH], [tcx - hp * 0.5, hipY + 0.02 * HH], [tcx - hp * 1.02, hipY - 0.05 * HH], [tcx - hp, waistY], [tcx, waistY - 0.02 * HH]], 5);
    p.gradFill(hpts, hc2, mul(hc2, SH_CLOTH), light, 0.3);
    for (const s of [-1, 1]) p.stroke(s < 0 ? hpts.slice(Math.floor(hpts.length * 0.62), Math.floor(hpts.length * 0.86)) : hpts.slice(Math.floor(hpts.length * 0.0), Math.floor(hpts.length * 0.22)), ow * 0.85, INK);
    if (!sit && !fall) p.stroke([[tcx, hipY - 0.02 * HH], [tcx, hipY + 0.05 * HH]], 1.6 * u, mul(hc2, [0.6, 0.6, 0.65])); // fly seam
    if (sit) for (const lg of legs) { const kc = shortsOn ? o.shorts! : pants, kp = smoothClosed([[lg.knee[0] + lg.side * 0.13 * W, lg.knee[1] - 0.02 * HH], [lg.knee[0] + lg.side * 0.1 * W, lg.knee[1] + 0.09 * HH], [lg.knee[0] - lg.side * 0.05 * W, lg.knee[1] + 0.11 * HH], [lg.knee[0] - lg.side * 0.14 * W, lg.knee[1] + 0.01 * HH], [lg.knee[0] - lg.side * 0.08 * W, lg.knee[1] - 0.12 * HH], [lg.knee[0] + lg.side * 0.08 * W, lg.knee[1] - 0.12 * HH]], 5);
      p.gradFill(kp, kc, mul(kc, SH_CLOTH), light, 0.3); p.inkRing(kp, ow * 0.85, thick); }
    for (const lg of legs) drawShoe(lg);
  }
  // ---- upper body rotates about the hips ----
  const sway = mode === "march" ? 1.4 * Math.sin(two * phase) : mode === "stroll" ? 0.9 * Math.sin(two * phase) : 0;
  const A = tilt + (rg ? 0 : sway) + (build === "elder" ? 3 : 0) + (rg ? (R!.tilt ?? 0) : 0);
  p.rot = A ? [rad(A), px, hipY] : null;
  // torso key points
  const belly = build === "stout" ? 0.06 * W : 0;
  const torsoKeys: P2[] = [
    [tcx + 0.14 * W, shY - 0.01 * HH], [tcx + shw * 0.74, shY + 0.05 * HH], [tcx + shw, shY + 0.2 * HH], [tcx + shw * 0.93, shY + 0.46 * HH],
    [tcx + wa + belly, waistY - 0.02 * HH], [tcx + hp * 1.02, hipY - 0.1 * HH], [tcx + hp * 0.5, hipY - 0.04 * HH], [tcx, hipY - 0.03 * HH],
    [tcx - hp * 0.5, hipY - 0.04 * HH], [tcx - hp * 1.02, hipY - 0.1 * HH], [tcx - wa - belly, waistY - 0.02 * HH], [tcx - shw * 0.93, shY + 0.46 * HH],
    [tcx - shw, shY + 0.2 * HH], [tcx - shw * 0.74, shY + 0.05 * HH], [tcx - 0.14 * W, shY - 0.01 * HH], [tcx, shY + 0.02 * HH]];
  const tp = smoothClosed(torsoKeys, 5);
  // arms
  const S = (side: number): P2 => stick ? [tcx + side * (shw - 0.06 * W), shY + 0.12 * HH] : [tcx + side * (shw - 0.45 * armW), shY + 0.14 * HH];
  const Lu = N.up * HH, Lf = N.fore * HH, sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  type Arm = { pts: [P2, P2, P2]; side: number; rg?: boolean };
  const off = (s: P2, _side: number, e: P2, h: P2): [P2, P2, P2] => { const k = (N.up + N.fore) / 1.04; return [s, [s[0] + e[0] * HH * k, s[1] + e[1] * HH * k], [s[0] + h[0] * HH * k, s[1] + h[1] * HH * k]]; };
  const hang = (side: number, fwd: number): [P2, P2, P2] => { const s = S(side), e: P2 = [s[0] + side * ((stick ? 0.1 : 0.08) * W + 0.02 * W * Math.abs(fwd)), s[1] + Lu * 0.97], h: P2 = [e[0] + side * (stick ? 0.04 : 0.06) * W, e[1] + Lf * 0.96 - Math.abs(fwd) * 0.06 * HH];
    return [s, e, [h[0] + (fwd > 0 ? -1 : 1) * side * Math.abs(fwd) * 0.05 * W, h[1]]]; };
  const arms: Arm[] = [];
  for (const side of [-1, 1]) {
    const so = rg ? (side < 0 ? R!.sh?.L : R!.sh?.R) : undefined, s0 = S(side), s: P2 = so ? [s0[0] + so[0], s0[1] + so[1]] : s0, custom = side < 0 ? opts.armL : opts.armR, RA = rg ? (side < 0 ? R!.arm?.L : R!.arm?.R) : undefined;
    let pts: [P2, P2, P2];
    if (RA) { arms.push({ pts: [s, RA[0], RA[1]], side, rg: true }); continue; }
    if (custom) pts = off(s, side, custom[0], custom[1]);
    else if (sit) pts = [s, [s[0] + side * 0.16 * W, s[1] + Lu * 0.88], [300 + side * (hp * 0.74 + 0.03 * W), hipY + 0.05 * HH]];
    else if (fall) pts = [s, [s[0] + side * 0.3 * HH, s[1] - 0.35 * HH], [s[0] + side * 0.45 * HH, s[1] - 0.85 * HH]];
    else if ((side < 0 && waveL !== undefined) || (side > 0 && wave !== undefined)) { const w = (side < 0 ? waveL : wave) ?? 1; pts = [s, [s[0] + side * (0.32 + 0.05 * w) * HH, s[1] - 0.22 * HH], [s[0] + side * (0.42 + 0.14 * w) * HH, s[1] - 0.72 * HH]]; }
    else if ((point === 1 && side > 0) || (point === -1 && side < 0)) pts = [s, [s[0] + side * 0.36 * HH, s[1] - 0.04 * HH], [s[0] + side * 0.58 * HH, s[1] - 0.26 * HH]];
    else pts = hang(side, side < 0 ? -sw : sw);
    arms.push({ pts, side });
  }
  const bctx: BodyCtx = { tcx, T: { a: (shw + wa) / 2, b: (hipY - shY) / 2, nTop: 2.2, nBot: 2.6, egg: 0, asym: 0, rot: 0, noise: 0, seed }, chin: shY, torsoBot: hipY, hipY, HH, W, u, light, thick, ow,
    handL: arms[0].pts[2], handR: arms[1].pts[2], shL: arms[0].pts[0], shR: arms[1].pts[0], facing: f, mode };
  (bctx as any).torsoPts = tp; (bctx as any).elL = arms[0].pts[1]; (bctx as any).elR = arms[1].pts[1];
  opts.heldBack?.(p, bctx);
  // neck
  const nk: P2[] = [[tcx + 0.11 * W, chin - 0.1 * HH], [tcx + 0.12 * W, shY + 0.04 * HH], [tcx - 0.12 * W, shY + 0.04 * HH], [tcx - 0.11 * W, chin - 0.1 * HH]];
  p.gradFill(nk, skin, skinSh, light, 0.3); p.inkRing(nk, ow * 0.8, thick);
  // dress skirt (A-line from the waist), then the torso
  if (dress && (o as any).gown) { const y1 = Math.max(hipY + 0.3 * HH, sole - 0.015 * HH), fl = hp * 2.35, n = 9, hem: P2[] = [];   // a princess ballgown: a bell from the waist to the floor with a scalloped hem
    for (let i = 0; i <= n; i++) { const k = i / n; hem.push([tcx + fl * (1 - 2 * k), y1 + (i % 2 ? 0.012 : -0.006) * HH]); }
    const dp = smoothClosed([[tcx + wa, waistY], [tcx + hp * 1.25, hipY], [tcx + hp * 1.9, hipY + 0.45 * (y1 - hipY)], ...hem, [tcx - hp * 1.9, hipY + 0.45 * (y1 - hipY)], [tcx - hp * 1.25, hipY], [tcx - wa, waistY]]);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light, 0.25); p.inkRing(dp, ow, thick);
    for (const k of [-0.62, -0.22, 0.2, 0.6]) p.stroke([[tcx + k * hp * 1.1, hipY + 0.06 * HH], [tcx + k * fl * 0.95, y1 - 0.02 * HH]], 1.6 * u, mul(o.dress!, [0.78, 0.8, 0.84]));
    p.band([[tcx - fl * 0.98, y1 - 0.03 * HH], [tcx, y1 - 0.015 * HH], [tcx + fl * 0.98, y1 - 0.03 * HH]], "#e8c05a", 0.014 * HH, 0.8 * u); }
  else if (dress) { const len = o.skirtLen ?? (stick ? 0.62 : 0.82), y1 = hipY + len * legLen;
    const dp = smoothClosed([[tcx + wa, waistY], [tcx + hp * 1.15, hipY], [tcx + hp * 1.5, y1 - 0.06 * HH], [tcx + hp * 1.2, y1 + 0.02 * HH], [tcx, y1 + 0.05 * HH], [tcx - hp * 1.2, y1 + 0.02 * HH], [tcx - hp * 1.5, y1 - 0.06 * HH], [tcx - hp * 1.15, hipY], [tcx - wa, waistY], [tcx, waistY - 0.03 * HH]], 5);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light, 0.25); p.inkRing(dp, ow, thick);
    p.stroke([[tcx - hp * 0.5, hipY + 0.2 * HH], [tcx - hp * 0.7, y1 - 0.05 * HH]], 1.6 * u, mul(o.dress!, [0.75, 0.75, 0.8])); p.stroke([[tcx + hp * 0.45, hipY + 0.25 * HH], [tcx + hp * 0.65, y1 - 0.05 * HH]], 1.6 * u, mul(o.dress!, [0.75, 0.75, 0.8])); }
  p.gradFill(tp, jacket, jacketSh, light, 0.22);
  if (jacket === skin) { p.stroke([[tcx - 0.25 * shw, shY + 0.48 * HH], [tcx - 0.05 * shw, shY + 0.52 * HH]], 1.8 * u, skinSh); p.stroke([[tcx + 0.05 * shw, shY + 0.52 * HH], [tcx + 0.25 * shw, shY + 0.48 * HH]], 1.8 * u, skinSh); p.dot(tcx, waistY + 0.04 * HH, 1.8 * u, skinSh); }
  else { p.clip(tp, () => { p.stroke([[tcx - 0.55 * W, hipY - 0.1 * HH], [tcx + 0.55 * W, hipY - 0.1 * HH]], 2 * u, mul(jacket, [0.82, 0.82, 0.86])); // hem
      p.stroke([[tcx - shw * 0.55, shY + 0.5 * HH], [tcx - shw * 0.45, waistY - 0.05 * HH]], 1.6 * u, mul(jacket, [0.85, 0.85, 0.9])); }); // fold
    p.arc(tcx, shY + 0.03 * HH, 0.13 * W, 0.06 * HH, 10, 170, 2.2 * u); }
  p.inkRing(tp, ow, thick);
  opts.torso?.(p, bctx);
  // arms in front of the torso: sleeve, skin, cuff
  const drawArm = (a: Arm) => { const path = curve(a.pts[0], a.pts[1], a.pts[2], 14);
    if (sleeve === "long") { fillLimb(limbOutline(path, armW * 1.08, armW * 0.84), jacket, jacketSh); const cuff = path.slice(12); p.stroke(cuff, armW * 0.84, mul(jacket, [0.86, 0.86, 0.9])); }
    else { fillLimb(limbOutline(path, armW * 0.96, armW * 0.74), skin, skinSh);
      if (sleeve === "short") fillLimb(limbOutline(path.slice(0, 6), armW * 1.16, armW * 1.02, true, false), jacket, jacketSh); } };
  if (stick) { const armColS = sleeve === "long" ? mix(jacket, INK, 0.5) : mix(skin, INK, 0.45);
    for (const a of arms) { const path = a.rg ? bonePath(a.pts) : curve(a.pts[0], a.pts[1], a.pts[2], 12); p.stroke(path, 5.2 * u, armColS);
      if (sleeve === "short") { const stub = path.slice(0, 5); fillLimb(limbOutline([[a.pts[0][0] - a.side * 0.02 * W, a.pts[0][1] - 0.03 * HH], ...stub.slice(1)], 0.15 * W, 0.12 * W, true, false), jacket, jacketSh, ow * 0.7);
        const e = stub[stub.length - 1], q = stub[stub.length - 2], dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy) || 1; p.stroke([[e[0] - (-dy / l) * 0.055 * W, e[1] - (dx / l) * 0.055 * W], [e[0] + (-dy / l) * 0.055 * W, e[1] + (dx / l) * 0.055 * W]], 1.4 * u, mul(jacket, [0.7, 0.7, 0.75])); } }
  } else for (const a of arms) drawArm(a);
  opts.held?.(p, bctx);
  if (stick) for (const a of arms) { p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    // pointing finger: a short ink finger continuing the forearm line (rig or the point option)
    const fing = (rg && (a.side < 0 ? R!.point?.L : R!.point?.R)) || (point === 1 && a.side > 0) || (point === -1 && a.side < 0);
    if (fing) { const e = a.pts[1], h = a.pts[2], dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1; p.stroke([[h[0], h[1]], [h[0] + (dx / l) * 0.085 * W, h[1] + (dy / l) * 0.085 * W]], 2.6 * u, INK); } }
  // hands over the grips: mitten + thumb
  if (!stick) for (const a of arms) { const [e, h] = [a.pts[1], a.pts[2]], dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const cx = h[0] + (dx / l) * 0.06 * W, cy = h[1] + (dy / l) * 0.06 * W;
    const pointing = (point === 1 && a.side > 0) || (point === -1 && a.side < 0), hs = build === "kid" ? 0.85 : 1;
    const ccx = h[0] + (dx / l) * 0.08 * W * hs, ccy = h[1] + (dy / l) * 0.08 * W * hs;
    if (pointing) p.ell(ccx + (dx / l) * 0.15 * W, ccy + (dy / l) * 0.15 * W, 0.1 * W, 0.032 * W, skin, ow * 0.6, 0, 360, ang);
    p.ell(ccx, ccy, 0.13 * W * hs, 0.1 * W * hs, skin, ow * 0.7, 0, 360, ang);
    p.ell(ccx + (-dy / l) * a.side * 0.085 * W * hs - (dx / l) * 0.02 * W, ccy + (dx / l) * a.side * 0.085 * W * hs - (dy / l) * 0.02 * W, 0.062 * W * hs, 0.036 * W * hs, skin, ow * 0.6, 0, 360, ang + 35 * a.side);
    p.stroke([[ccx + (dx / l) * 0.05 * W - (-dy / l) * a.side * 0.03 * W, ccy + (dy / l) * 0.05 * W - (dx / l) * a.side * 0.03 * W], [ccx + (dx / l) * 0.1 * W - (-dy / l) * a.side * 0.01 * W, ccy + (dy / l) * 0.1 * W - (dx / l) * a.side * 0.01 * W]], 1.4 * u, mul(skin, [0.7, 0.62, 0.62])); }
  // ---- head ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [px, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hctx: HeadCtx = { cx: 300, hc, H, W, HH, u, facing: f, light, thick, ow, mx: 300 + 8 * u * f, my: hc + 20 * u, mk: opts.mouthK ?? FACE[expr].mouth };
  opts.headBack?.(p, hctx);
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hpts = blobPts(300, hc, H);
  p.shadedFill(hpts, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hpts, ow, thick);
  hatOn(p, o, hpts, H, 300, hc, light, seed, f, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, f, look, lid, brim, skin, o.moustache, build === "stout", opts.mouthK);
  opts.head?.(p, hctx);
  p.rot = null;
  if (opts.top) { p.rot = A ? [rad(A), px, hipY] : null; opts.top(p, bctx); p.rot = null; }
  if (opts.armR && opts.armRTop) { p.rot = A ? [rad(A), px, hipY] : null; const a = arms[1]; if (stick) { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2], 12), 5.2 * u, sleeve === "long" ? mix(jacket, INK, 0.5) : mix(skin, INK, 0.45)); p.dot(a.pts[2][0], a.pts[2][1], 6 * u); } p.rot = null; }
  return crown;
};
export const crownOf = (build: Build, seed: number, facing = 0, mode = "stand", body: "bean" | "normal" | "stick" = STYLE.body) => {
  if (body !== "bean") { const N = armScale(body === "stick" ? NBS[build] : NB[build], (o as any).armK), H = headBlob(seed, N.a, facing), HH = 2 * H.b, hipY = mode === "sit" ? (body === "stick" ? 975 - 0.33 * HH : 975 - 0.5 * N.legs * HH) : 975 - N.legs * HH;
    return hipY - N.torso * HH - N.neck * HH - 0.92 * H.b - H.b; }
  const Bd = BUILD[build], H = headBlob(seed, Bd.a, facing), HH = 2 * H.b, torsoBot = mode === "sit" ? 975 - 0.2 * HH : 975 - Bd.legs * HH;
  return torsoBot - Bd.torso * HH - 2 * H.b;
};

/** rig input (card px; torso-frame points are before the upper-body lean is applied) */
export type RigIn = { drop?: number; shift?: number; tilt?: number; hipK?: number; point?: { L?: boolean; R?: boolean }; sh?: { L?: P2; R?: P2 }; arm?: { L?: [P2, P2]; R?: [P2, P2] }; leg?: { L?: [P2, P2]; R?: [P2, P2] } };
/** two straight bones S-E-H sampled as 13 points (6 per bone + the elbow) */
const bonePath = (q: [P2, P2, P2]): P2[] => { const out: P2[] = []; for (let i = 0; i < 6; i++) out.push(lerp2(q[0], q[1], i / 6)); for (let i = 0; i <= 6; i++) out.push(lerp2(q[1], q[2], i / 6)); return out; };
/** joint frame of a standing stick body, matching bodyNormal exactly: what the IK solver needs */
export const rigFrame = (o: Outfit, seed: number, facing: number, rig?: RigIn) => {
  if ((o.body ?? STYLE.body) === "bean") { // matches the bean bodyFront exactly
    const Bd = BUILD[o.build ?? "adult"], H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, s = (rig?.shift ?? 0) * HH;
    const torsoBot = sole - Bd.legs * HH + (rig?.drop ?? 0) * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
    const Ta = ((Bd.tw / 2) * W) / 1.06, tcx = 300 + 3 * u * facing + s, px = 300 + s, L0 = (Bd.legs + 0.12) * HH - 4 * u;
    return { HH, W, u, sole, hipY, shY: chin, chin, hc, tcx, px, seat: 0, Lu: 0.5 * HH, Lf: 0.46 * HH, Lth: (L0 / 2) * 1.03, Lsh: (L0 / 2) * 1.03, A0: 0,
      S: (side: number): P2 => [tcx + side * 0.85 * Ta, chin + 0.12 * HH], hipJ: (side: number): P2 => [px + side * 15 * u * (rig?.hipK ?? 1), hipY],
      mouth: [300 + 8 * u * facing + s, hc + 20 * u] as P2, head: [300 + s, hc] as P2, crownStand: sole - Bd.legs * HH - Bd.torso * HH - 2 * H.b };
  }
  const build = o.build ?? "adult", N = armScale(NBS[build], (o as any).armK), H = headBlob(seed, N.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975;
  const seat = 0.13 * HH, drop = rig?.drop ?? 0, shift = rig?.shift ?? 0, hipY = sole - N.legs * HH + drop * HH, shY = hipY - N.torso * HH, chin = shY - N.neck * HH, hc = chin - 0.92 * H.b;
  const px = 300 + shift * HH, tcx = 300 + 3 * u * facing + shift * HH, shw = (N.sh * W) / 2, hp = (N.hip * W) / 2, L0 = N.legs * HH - seat - 4 * u;
  return { HH, W, u, sole, hipY, shY, chin, hc, tcx, px, seat, Lu: N.up * HH, Lf: N.fore * HH, Lth: (L0 / 2) * 1.03, Lsh: (L0 / 2) * 1.03, A0: build === "elder" ? 3 : 0,
    S: (side: number): P2 => [tcx + side * (shw - 0.06 * W), shY + 0.12 * HH], hipJ: (side: number): P2 => [tcx + side * hp * 0.42 * (rig?.hipK ?? 1), hipY + seat],
    mouth: [300 + 8 * u * facing, hc + 20 * u] as P2, head: [300, hc] as P2, crownStand: sole - N.legs * HH - N.torso * HH - N.neck * HH - 0.92 * H.b - H.b };
};
