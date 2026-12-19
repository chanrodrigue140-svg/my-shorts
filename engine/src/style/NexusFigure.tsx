/**
 * NexusFigure.tsx — draws Nexus (2D, flat) onto a canvas texture every frame and
 * shows it on a YAW-ONLY billboard in the 3D world, with a contact shadow.
 * Driven entirely by a Pose from puppet.ts (poseFromTrack / actionPose).
 */
import * as TF from './troupe';
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame } from 'remotion';
import { FIG, NEXUS_COLORS, Pose, getExpressionParams } from './puppet';
const FIG0 = FIG;   // legPts scales a copy (short troupe legs)

/** Cartoon stickers (star eyes, floating ! ? stars, sweat drops…). Off since v4.3: real emotions only. */
export const STICKERS = false;

/** Colour set for a figure. Nexus uses NEXUS_COLORS; supporting cast MUST use CAST_PALETTES (rules/CHARACTERS.md). */
export interface Palette { body: string; bodyDark: string; outline: string; eyes: string; pupil: string; shoes: string; blush: string; sweat: string; aura: string }
export const CAST_PALETTES = {
  npc: { ...NEXUS_COLORS, body: '#9CA3AF', bodyDark: '#6B7280', outline: '#374151' },
  npcDark: { ...NEXUS_COLORS, body: '#6B7280', bodyDark: '#4B5563', outline: '#374151' },
  npcLight: { ...NEXUS_COLORS, body: '#D1D5DB', bodyDark: '#9CA3AF', outline: '#374151' },
  authority: { ...NEXUS_COLORS, body: '#1D4ED8', bodyDark: '#1E40AF', outline: '#1E3A8A' },
  villain: { ...NEXUS_COLORS, body: '#DC2626', bodyDark: '#B91C1C', outline: '#7F1D1D' },
  historical: { ...NEXUS_COLORS, body: '#D97706', bodyDark: '#B45309', outline: '#92400E' },
} satisfies Record<string, Palette>;
/**
 * CastDesign (v1.3) — every non-Nexus character is built from these parts so no two look alike.
 * Use makeCharacter(seed, kind) for a unique design, or hand-pick parts. See rules/CHARACTERS.md.
 */
export interface CastDesign {
  head?: 'round' | 'square' | 'oval' | 'bean' | 'triangle' | 'blob' | 'tv' | 'brain' | 'eyeball' | 'heart'; // brain/eyeball/heart = organ characters (v1.4)
  headColor?: string;                 // head fill if different from body (e.g. white eyeball on a blue body)
  headScale?: number;                 // relative to Nexus head (default 0.85 for cast)
  body?: 'bean' | 'box' | 'pear' | 'tall' | 'round' | 'cone' | 'torso';
  bodyScale?: [number, number];       // width, height multipliers
  eyes?: 'round' | 'dots' | 'big' | 'cyclops' | 'sleepy' | 'glasses' | 'visor' | 'three' | 'button';
  mouth?: 'normal' | 'teeth' | 'beak' | 'none' | 'fangs' | 'grille' | 'snout';
  top?: 'none' | 'antenna' | 'antennae' | 'horns' | 'ears-cat' | 'ears-round' | 'ears-long' | 'hair-spiky' | 'hair-bun' | 'mohawk' | 'halo' | 'propeller' | 'crown' | 'leaf' | 'wizard-hat' | 'top-hat' | 'bolts' | 'chef-hat' | 'kerchief' | 'straw-hat' | 'peaked-cap' | 'bowler' | 'cowboy-hat' | 'bonnet' | 'floppy-hat' | 'leather-cap' | 'small-top-hat';
  pattern?: 'none' | 'spots' | 'stripes' | 'belly' | 'panel' | 'scales';
  extra?: 'none' | 'tail' | 'wings' | 'cape' | 'scarf' | 'bowtie' | 'backpack';
  /** Pinoy touches : bimpo towel over the shoulder (driver, tindero, worker) · school ID on a lace */
  towel?: boolean; schoolId?: boolean; apron?: boolean | string;   // apron: a kitchen bib apron over the garment (troupe.ts)
  /**  ("look at their clothes, real logic, rich"): what the bean body WEARS, drawn like the refs */
  garment?: 'duster' | 'blazer' | 'polo' | 'cardigan' | 'sando' | 'blouse' | 'toga' | 'hoodie' | 'barong'; innerCheck?: string;
  print?: 'floral' | 'plaid' | 'stripes' | 'dots'; printColor?: string; inner?: string;
  legless?: boolean;                  // ghosts / floating spirits
  accent?: string;                    // colour for features (horns, hair, patterns)
  cheeks?: boolean;
  rank?: number;                      // rank chevrons on the upper arm/shoulder (0–3)
  // v3 character detail (dressed humans)
  hair?: 'none' | 'short' | 'side' | 'curly' | 'bun' | 'long' | 'buzz' | 'bald' | 'spiky' | 'bob' | 'pomp'
    | 'receding' | 'shaggy' | 'undercut' | 'pixie' | 'wavy' | 'ponytail' | 'claw' | 'perm' | 'updo';   // 2026-12-15: troupe only
  catEye?: string; lips?: string; mole?: boolean; stubble?: boolean; goatee?: boolean; eyeBags?: boolean; wrinkles?: boolean; waistBelt?: boolean | string; watch?: boolean | string; bracelet?: boolean | string; stain?: boolean | string; patch?: boolean | string; necklace?: boolean | string; bandAid?: boolean; pen?: boolean | string; smileLines?: boolean;   // caricature marks (flood-control 2026-12-08): thin frame colour, lip colour
  kLogo?: boolean;                    // the mascot mascot: the small playful K badge on the upper chest
  hairColor?: string;
  mustache?: boolean; beard?: boolean;
  pants?: string;                     // trouser colour (legs)
  sleeves?: string;                   // sleeve colour (arms); default = body (the garment)
  skinHands?: boolean;                // hands in headColor (default true when headColor is set)
  collar?: boolean; buttons?: number; pockets?: boolean; belt?: string;
  // v6.1 PAPER style : richly drawn role costumes + face props
  monocle?: boolean; scar?: boolean; boots?: string; epaulettes?: string; doubleRow?: boolean; strap?: string;
  gloves?: boolean; capColor?: string; capBand?: string; keepSkin?: boolean;
  // v6.3 (mailbank v5 cast): face props + costume parts
  headset?: string;   // call-center headset, its colour (troupe.ts)
  hoodColor?: string;   // kagat: the hood colour when beat fx has 'hood' (troupe.ts)
  earrings?: string | false;   // doble 2026-12-09: a colour = gold drop earrings (Lola's hikaw from Lolo); false = none (women get small studs by default)
  muttonchops?: boolean; pinceNez?: boolean; spectacles?: boolean; goggles?: string; walrus?: boolean; pencil?: boolean; freckles?: boolean;
  vest?: string; pinstripe?: string; watchChain?: boolean; satchel?: string; overalls?: string; suspenders?: string; patches?: boolean;
  // v7 BASE TROUPE ( "they used same characters all over again and again, theres only one character for each type of
  // body ... they just changes props or clothes"): every YT human is one of 4 base bodies with ONE base face; only the costume changes
  troupe?: Troupe;
}
export type Troupe = 'standard' | 'big' | 'skinny' | 'small';
/** The 4 base bodies (docs/CHARACTER-REGISTRY.md "Base troupe"). Head, eyes and proportions are LOCKED; films only dress them. */
// (ref: head ~ torso) -> headScale x1.22; earlier "too tall, a little shorter" -> torsos 0.18 shorter (kid 0.1)
export const TROUPE: Record<Troupe, Pick<CastDesign, 'head' | 'headScale' | 'body' | 'bodyScale'>> = {
  standard: { head: 'round', headScale: 1.16, body: 'torso', bodyScale: [1.0, 1.4] },
  big: { head: 'round', headScale: 1.16, body: 'torso', bodyScale: [1.42, 1.34] },
  skinny: { head: 'round', headScale: 1.1, body: 'torso', bodyScale: [0.8, 1.5] },
  small: { head: 'round', headScale: 1.28, body: 'torso', bodyScale: [0.84, 1.05] },
};
/** 2026-12-06 owner ("hands too long ... make proper proportions, body longer, not a circle not a triangle"): the head GROUP is drawn
 *  at `head` scale (face, hair, hats stay aligned) and arms at `arm` x FIG length, so a hanging hand ends at the hip. small = a kid. */
export const TROUPE_FIT: Record<Troupe, { head: number; arm: number }> = {
  standard: { head: 0.74, arm: 0.76 }, big: { head: 0.74, arm: 0.74 }, skinny: { head: 0.72, arm: 0.8 }, small: { head: 0.84, arm: 0.6 },
};
/** Apply the troupe lock: base body + the one base face (round head, dot eyes; glasses only as a face prop), no blush unless asked. */
export function troupeLock(d: CastDesign): CastDesign {
  if (!d.troupe) return d;
  const eyes = d.eyes === 'glasses' ? 'glasses' : 'round';
  return { ...d, ...TROUPE[d.troupe], eyes, mouth: 'normal', cheeks: d.cheeks === true, pattern: 'none' };
}
// 2026-12-06 Nexus dropped (Filipino rebrand): purple is free again (ube!), so no colour is shifted any more
export function castSafe(hex: string) { return hex; }
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.replace('#', ''), 16); const f = (c: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};

const KIND_PALETTES: Record<string, string[]> = {
  human: ['#F4A261', '#E9C46A', '#D4A373', '#8D5524', '#C68642', '#FFDBAC', '#9CA3AF'],
  robot: ['#94A3B8', '#64748B', '#CBD5E1', '#F59E0B', '#0EA5E9', '#EF4444'],
  alien: ['#4ADE80', '#22D3EE', '#A3E635', '#2DD4BF', '#FB7185'],
  monster: ['#F97316', '#16A34A', '#DC2626', '#0891B2', '#CA8A04', '#E11D48'],
  ghost: ['#F1F5F9', '#E0F2FE', '#ECFCCB'],
  animal: ['#B45309', '#78716C', '#F59E0B', '#FAFAF9', '#57534E', '#FDBA74'],
  fantasy: ['#14B8A6', '#F43F5E', '#EAB308', '#22C55E', '#38BDF8', '#FB923C'],
};
const KIND_PARTS: Record<string, Partial<Record<keyof CastDesign, readonly string[]>>> = {
  human: { head: ['round', 'oval', 'bean', 'square'], top: ['hair-spiky', 'hair-bun', 'mohawk', 'none', 'top-hat'], eyes: ['round', 'dots', 'glasses', 'sleepy'], mouth: ['normal', 'teeth'], extra: ['scarf', 'bowtie', 'backpack', 'none'] },
  robot: { head: ['square', 'tv'], top: ['antenna', 'bolts', 'propeller'], eyes: ['visor', 'button', 'cyclops'], mouth: ['grille', 'none'], pattern: ['panel'], body: ['box'], extra: ['backpack', 'none'] },
  alien: { head: ['oval', 'bean', 'triangle', 'blob'], top: ['antennae', 'antenna', 'none'], eyes: ['cyclops', 'big', 'three'], mouth: ['normal', 'none', 'teeth'], pattern: ['spots', 'none'] },
  monster: { head: ['blob', 'square', 'round'], top: ['horns', 'mohawk', 'ears-cat'], eyes: ['cyclops', 'big', 'round'], mouth: ['fangs', 'teeth'], pattern: ['spots', 'stripes', 'belly', 'scales'], extra: ['tail', 'none'] },
  ghost: { head: ['round', 'oval'], top: ['none', 'halo'], eyes: ['big', 'dots'], mouth: ['normal', 'none'], body: ['cone'] },
  animal: { head: ['round', 'oval'], top: ['ears-cat', 'ears-round', 'ears-long'], eyes: ['round', 'dots'], mouth: ['snout', 'beak'], pattern: ['belly', 'spots', 'stripes'], extra: ['tail'] },
  fantasy: { head: ['round', 'oval', 'bean'], top: ['wizard-hat', 'crown', 'leaf', 'halo', 'horns'], eyes: ['round', 'big', 'sleepy'], mouth: ['normal', 'teeth'], extra: ['cape', 'wings', 'scarf'] },
};
/** Deterministic unique character from a seed. kind: human | robot | alien | monster | ghost | animal | fantasy */
export function makeCharacter(seed: number, kind: keyof typeof KIND_PARTS = 'human'): { design: CastDesign; palette: Palette } {
  let s = (seed * 2654435761) >>> 0;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const parts = KIND_PARTS[kind];
  const body = castSafe(pick(KIND_PALETTES[kind]));
  const accent = castSafe(pick(['#F43F5E', '#FBBF24', '#22C55E', '#0EA5E9', '#F97316', '#1F2937', '#FDE68A', '#EC4899']));
  if (kind === 'human') {   // v7: random humans come from the base troupe; only the costume is random
    const tr = pick(['standard', 'standard', 'standard', 'big', 'skinny', 'small'] as const);
    const d: CastDesign = troupeLock({ troupe: tr, top: pick(['none', 'top-hat', 'bowler', 'peaked-cap', 'straw-hat', 'cowboy-hat', 'floppy-hat']) as CastDesign['top'],
      hair: pick(['short', 'side', 'curly', 'buzz', 'bald']) as CastDesign['hair'], hairColor: pick(['#2B1B10', '#5A3A22', '#B8461E', '#1F1A17', '#9A9A9A']),
      extra: pick(['none', 'bowtie', 'scarf']) as CastDesign['extra'], mustache: r() > 0.6, accent, collar: true });
    const palette: Palette = { ...NEXUS_COLORS, body, bodyDark: shade(body, -0.22), outline: shade(body, -0.85), shoes: shade(accent, -0.4), aura: body };
    return { design: d, palette };
  }
  const design: CastDesign = {
    head: (parts.head ? pick(parts.head) : pick(['round', 'oval', 'bean', 'square'])) as CastDesign['head'],
    headScale: 0.72 + r() * 0.3,
    body: (parts.body ? pick(parts.body) : pick(['bean', 'pear', 'tall', 'round', 'box'])) as CastDesign['body'],
    bodyScale: [0.85 + r() * 0.45, 0.85 + r() * 0.35],
    eyes: (parts.eyes ? pick(parts.eyes) : 'round') as CastDesign['eyes'],
    mouth: (parts.mouth ? pick(parts.mouth) : 'normal') as CastDesign['mouth'],
    top: (parts.top ? pick(parts.top) : 'none') as CastDesign['top'],
    pattern: (parts.pattern ? pick(parts.pattern) : pick(['none', 'none', 'belly'])) as CastDesign['pattern'],
    extra: (parts.extra ? pick(parts.extra) : 'none') as CastDesign['extra'],
    legless: kind === 'ghost', accent, cheeks: r() > 0.5,
  };
  const palette: Palette = { ...NEXUS_COLORS, body, bodyDark: shade(body, -0.22), outline: shade(body, -0.85), shoes: shade(accent, -0.4), aura: body };
  return { design, palette };
}

let C: Palette = NEXUS_COLORS;
let D: CastDesign | null = null;
/** v6.1 PAPER style :
 *  pale paper heads, white glove hands, toothy grins, lidded eyes, rich drawn costumes. */
export const PAPER = true;
let ONLY_HANDS = false;
/** Pale paper heads + white gloves: the YouTube Blender route ONLY (CharCards turns it on). The FB Pinoy page keeps its
 *  skin colours . */
let PAPER_HEADS = false;
export function setPaperHeads(v: boolean) { PAPER_HEADS = v; }
export function setOnlyHands(v: boolean) { ONLY_HANDS = v; }
const PAPER_HEAD = '#F1EFE9';
/** v7 Nexus in the paper world: lavender paper head, vivid purple tuft + hoodie, white gloves, near-black ink like everyone. */
const NEXUS_HEAD = '#ECE6FA';
const NEXUS_INK = '#17121F';
const STICK_EYES = true; // literal stickman eyes: black dots
let CAST = false; // supporting cast: smaller eyes, no hair tuft (simpler than Nexus)

export type Outfit = 'none' | 'labcoat' | 'labcoat-goggles' | 'labcoat-blindfold' | 'mailcap' | 'sunglasses' | 'tie' | 'checkcap' | 'viking' | 'army' | 'army-small' | 'visor' | 'cap' | 'collector' | 'admiral' | 'painter' | 'captain' | 'apron' | 'kepi';

const PX = 160;              // canvas pixels per figure unit
const CW = 800, CH = 960;    // canvas size
const GROUND = 40;           // px margin below ground line
const PLANE_W = CW / PX, PLANE_H = CH / PX;
let OUT = 0.05;              // outline thickness (units, per side) — 0.03 in the clean (v2) style
let CLEAN = false;
const STICK = 0.4;            // v5 stick limbs ; clothes are cloth on top
let HANDC = '';             // hand colour override (skin) // v2 'clean' figure style: thin limbs, simple face, no plastic shine
let curDir = 1;              // current mirror, so text never renders backwards
let BTURN = 0;               // (ref): the BODY always faces front; only the head turns (TURN)
let TURN = 0;                // v2.5: 0 = face to camera, 1 = full profile (features slide toward facing side)
let BACK = false;
let TR = false;               // a troupe human: the reference card style
const TR_INK = '#2A1C14';            // v2.5: character faces away from the camera (no face drawn)

let NEW = false;              // 2026-12-07 a troupe human in everyday clothes: drawn by troupe.ts (period costumes keep the old drawing)
const PERIOD = ['vest', 'overalls', 'suspenders', 'strap', 'doubleRow', 'epaulettes', 'pinstripe', 'walrus', 'muttonchops', 'goggles', 'boots', 'satchel', 'monocle', 'pinceNez', 'beard'] as const;

type V = [number, number];
/** v5 cloth physics : the limb points of the last drawn figure, and the
 *  same points 2 frames earlier (CharCards draws the previous pose first), so sleeves / trouser hems lag behind. */
export const LAST_PTS: { arms: V[][]; legs: V[][] } = { arms: [], legs: [] };
let PREV_PTS: { arms: V[][]; legs: V[][] } | null = null;
export function setPrevPts(p: { arms: V[][]; legs: V[][] } | null) { PREV_PTS = p ? { arms: p.arms.map((a) => a.map((v) => [v[0], v[1]] as V)), legs: p.legs.map((a) => a.map((v) => [v[0], v[1]] as V)) } : null; }
let SKIN = '';
const LIMB_INK = '#000000';   // v5 : every arm and leg is a black stick
/** Head of the most recently drawn figure, in figure units (for the face-cut check). */
export const LAST_HEAD = { x: 0, y: 0, r: 0.8, sq: 1 };
const rot = (v: V, a: number): V => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
/** point at fraction u along a polyline */
function along(pts: V[], u: number): V {
  const seg: number[] = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let d = u * tot;
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= seg[i]; }
  return pts[pts.length - 1];
}
/** A cloth tube (sleeve / trouser leg) over a stick limb, from the joint to fraction `to`, flaring w0 → w1.
 *  The hem trails the limb's motion (prev = the same limb 2 frames ago) and flutters a little: cloth physics. */
function drawCloth(ctx: CanvasRenderingContext2D, pts: V[], prev: V[] | undefined, to: number, w0: number, w1: number, color: string, t: number, seed: number) {
  const N = 6; const L: V[] = [], Rr: V[] = [];
  const hem = along(pts, to), hemP = prev ? along(prev, to) : hem;
  let vx = hem[0] - hemP[0], vy = hem[1] - hemP[1];
  const vm = Math.hypot(vx, vy), cap = 0.18; if (vm > cap) { vx *= cap / vm; vy *= cap / vm; }
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * to, a = along(pts, Math.max(0, u - 0.02)), b = along(pts, Math.min(1, u + 0.02));
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const c = along(pts, u), k = i / N, w = (w0 + (w1 - w0) * k * k) / 2;
    // lag grows toward the hem (cloth hangs from the joint), plus a soft flutter
    const lag = k * k, fl = Math.sin(t * 7 + seed * 1.7 + k * 2) * 0.012 * k;
    const ox = -vx * 0.7 * lag + nx * fl, oy = -vy * 0.7 * lag - Math.abs(vx) * 0.15 * lag + ny * fl;
    L.push([c[0] + nx * w + ox, c[1] + ny * w + oy]); Rr.push([c[0] - nx * w + ox, c[1] - ny * w + oy]);
  }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
  // hem: a slightly wavy edge
  const hm: V = [(L[N][0] + Rr[N][0]) / 2, (L[N][1] + Rr[N][1]) / 2];
  ctx.quadraticCurveTo(hm[0] - vx * 0.2, hm[1] - vy * 0.2 - 0.02, Rr[N][0], Rr[N][1]);
  for (let i = N - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
  ctx.closePath(); ctx.lineJoin = 'round';
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke();
}

function limbPath(ctx: CanvasRenderingContext2D, pts: V[]) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) {
    // soft "noodle" joint: curve through the elbow/knee instead of a hard corner
    const [a, b, c] = pts; const m1: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2: V = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    ctx.lineTo(m1[0], m1[1]); ctx.quadraticCurveTo(b[0], b[1], m2[0], m2[1]); ctx.lineTo(c[0], c[1]);
  } else for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}
function limbStroke(ctx: CanvasRenderingContext2D, pts: V[], w: number, color: string) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (CLEAN) { limbPath(ctx, pts); ctx.strokeStyle = C.outline; ctx.lineWidth = w * STICK + (TR ? 0.06 : OUT * 2); ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = w * STICK; ctx.stroke(); return; }
  limbPath(ctx, pts);
  ctx.strokeStyle = C.outline; ctx.lineWidth = w + OUT * 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
  if (color === C.body && pts.length >= 2) {
    // taper: thicker near the body (first segment)
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    ctx.lineWidth = w * 1.18; ctx.strokeStyle = color; ctx.stroke();
    // light edge (cel highlight on the lit side, up-left)
    ctx.save(); ctx.translate(-w * 0.18, w * 0.18); limbPath(ctx, pts);
    ctx.strokeStyle = shade(C.body, 0.28); ctx.lineWidth = w * 0.22; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.restore();
  }
}

/** v5 arm: a plain thin black stick . */
function drawArm(ctx: CanvasRenderingContext2D, pts: V[], i: number, t: number) {
  if (NEW) { TF.limb(ctx, pts); return; }
  if (!CLEAN) { limbStroke(ctx, pts, FIG.limb, D?.sleeves ?? C.body); return; }
  limbStroke(ctx, pts, FIG.limb, LIMB_INK);   // v5: only the body wears clothes; arms are black sticks
}

/** Cartoon hand: palm + thumb + finger bumps; 'point' extends the index finger; 'fist' tucks fingers. */
function drawHand(ctx: CanvasRenderingContext2D, p: V, along: V, mode: 'open' | 'point' | 'fist', scale = 1) {
  const a = Math.atan2(along[1], along[0]);
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a); ctx.scale(scale, scale);
  const body = HANDC || C.body, edge = C.outline, lw = 0.04;
  const blob = (x: number, y: number, rx: number, ry: number, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
  // outline pass then fill pass so the parts merge into one silhouette
  const parts: [number, number, number, number, number][] = [[0.02, 0, 0.11, 0.1, 0], [0.02, 0.1, 0.045, 0.07, 0.6]];
  if (mode === 'point') parts.push([0.2, 0.0, 0.11, 0.035, 0]);
  else if (mode === 'open') parts.push([0.12, 0.06, 0.06, 0.035, 0.4], [0.14, 0.0, 0.07, 0.035, 0], [0.12, -0.06, 0.06, 0.035, -0.4]);
  else parts.push([0.1, 0.0, 0.05, 0.09, 0]);
  for (const [x, y, rx, ry, r] of parts) { blob(x, y, rx + lw, ry + lw, r); ctx.fillStyle = edge; ctx.fill(); }
  for (const [x, y, rx, ry, r] of parts) { blob(x, y, rx, ry, r); ctx.fillStyle = body; ctx.fill(); }
  blob(-0.01, 0.035, 0.04, 0.025, 0); ctx.fillStyle = shade(body, 0.3); ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  if (mode === 'fist') { ctx.strokeStyle = shade(body, -0.35); ctx.lineWidth = 0.015; for (const y of [-0.035, 0.0, 0.035]) { ctx.beginPath(); ctx.moveTo(0.1, y); ctx.lineTo(0.14, y); ctx.stroke(); } }
  ctx.restore();
}

/** Head outline path for every head shape. */
function headPath(ctx: CanvasRenderingContext2D, shape: NonNullable<CastDesign['head']>, R: number) {
  ctx.beginPath();
  switch (shape) {
    case 'tv': roundRect(ctx, -R * 1.1, -R * 0.8, R * 2.2, R * 1.6, R * 0.18); break;
    case 'triangle': ctx.moveTo(-R * 1.05, -R * 0.7); ctx.quadraticCurveTo(0, -R * 1.15, R * 1.05, -R * 0.7); ctx.quadraticCurveTo(R * 0.6, R * 1.2, 0, R * 1.15); ctx.quadraticCurveTo(-R * 0.6, R * 1.2, -R * 1.05, -R * 0.7); break;
    case 'brain': for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = R * (1 + 0.06 * Math.abs(Math.sin(a * 7))); const x = Math.cos(a) * rr * 1.18, y = Math.sin(a) * rr * (Math.sin(a) < 0 ? 0.78 : 0.9); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } break;
    case 'heart': ctx.moveTo(0, -R * 1.0); ctx.bezierCurveTo(-R * 0.4, -R * 0.6, -R * 1.25, -R * 0.1, -R * 1.05, R * 0.5); ctx.bezierCurveTo(-R * 0.85, R * 1.05, -R * 0.15, R * 1.0, 0, R * 0.55); ctx.bezierCurveTo(R * 0.15, R * 1.0, R * 0.85, R * 1.05, R * 1.05, R * 0.5); ctx.bezierCurveTo(R * 1.25, -R * 0.1, R * 0.4, -R * 0.6, 0, -R * 1.0); break;
    case 'blob': for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, rr = R * (1 + 0.07 * Math.sin(a * 5)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } break;
    default: { // v4.6 hand-drawn head
      // v5 : every human head is
      // this near-circle; 'oval' / 'bean' / 'square' only nudge it a few % (never oblong), plus a soft hand-drawn wobble
      const sx = shape === 'bean' ? 1.04 : shape === 'oval' ? 0.97 : 1, sy = shape === 'oval' ? 1.04 : shape === 'bean' ? 0.97 : 1;
      const nT = 1.8, nB = shape === 'square' ? 2.6 : 2.25, egg = -0.1, asym = 0.04;
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), n = sn < 0 ? nT : nB;
        let X = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), Y = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
        X *= (1 + egg * Y) * (1 + asym * Math.sign(X));
        const wob = 1 + (TR ? 0.026 : 0.018) * Math.sin(a * 3 + 0.7) + (TR ? 0.016 : 0.01) * Math.sin(a * 5 + 2.1);
        X *= sx * wob; Y *= sy * wob;
        i ? ctx.lineTo(X * R, Y * R * 0.97) : ctx.moveTo(X * R, Y * R * 0.97);
      }
    }
  }
  ctx.closePath();
}
/** Soft airbrush fill inside the current clip: lit centre (cx, cy) fading to a darker edge, plus a soft highlight (ref card shading). */
function airbrush(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r * 1.15);
  g.addColorStop(0, shade(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, shade(col, -0.26));
  ctx.fillStyle = g; ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
  const h = ctx.createRadialGradient(cx - r * 0.15, cy + r * 0.25, 0, cx - r * 0.15, cy + r * 0.25, r * 0.35);
  h.addColorStop(0, 'rgba(255,255,255,0.45)'); h.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = h; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}
function disc(ctx: CanvasRenderingContext2D, p: V, r: number, fill: string, outline = OUT) {
  ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (outline > 0) { ctx.lineWidth = outline * 2; ctx.strokeStyle = C.outline; ctx.stroke(); }
}
function star(ctx: CanvasRenderingContext2D, c: V, r: number, fill: string, spin = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = spin + (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const x = c[0] + Math.cos(a) * rr, y = c[1] + Math.sin(a) * rr;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 0.035; ctx.strokeStyle = C.outline; ctx.stroke();
}
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function text(ctx: CanvasRenderingContext2D, s: string, p: V, size: number, fill: string, a = 0) {
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(curDir, -1); ctx.rotate(-a);
  ctx.font = `900 ${size}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.16; ctx.strokeStyle = C.outline; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}

/** Leg endpoints relative to the hip joint (y up). */
function legPts(h: number, k: number): { knee: V; foot: V } {
  // (ref): people = a long bean body on SHORT legs (troupe legs x0.62; blender moves.HIP follows)
  const LK = NEW ? TF.LEG_K : TR ? 0.62 : 1, FIG = { ...FIG0, thigh: FIG0.thigh * LK, shin: FIG0.shin * LK };
  const knee: V = [Math.sin(h) * FIG.thigh, -Math.cos(h) * FIG.thigh];
  const sa = h - k;
  return { knee, foot: [knee[0] + Math.sin(sa) * FIG.shin, knee[1] - Math.cos(sa) * FIG.shin] };
}

export function drawNexus(ctx: CanvasRenderingContext2D, pose: Pose, t: number, dir: number, outfit: Outfit, res = 1, clear = true, palette?: Palette, design?: CastDesign, clean = false, turn = 0, back = false) {
  curDir = dir; TURN = Math.max(0, Math.min(0.6, turn));   // (ref): heads turn 3/4 at most, BOTH eyes always show, shifted toward the facing side
   BACK = back; CLEAN = clean; OUT = clean ? 0.028 : 0.04; // v5 thinner, sharper lines
  CAST = !!palette && palette.body !== NEXUS_COLORS.body;
  C = CAST ? { ...palette!, body: castSafe(palette!.body), bodyDark: castSafe(palette!.bodyDark), aura: castSafe(palette!.aura === NEXUS_COLORS.aura ? palette!.body : palette!.aura) } : NEXUS_COLORS;
  if (PAPER && !CAST) C = { ...NEXUS_COLORS, outline: NEXUS_INK, bodyDark: '#6D28D9' };
  D = CAST ? (design ?? {}) : null;
  if (D && PAPER && PAPER_HEADS) D = { ...D, headColor: D.keepSkin && D.headColor ? D.headColor : PAPER_HEAD, gloves: D.gloves ?? true };
  if (D && PAPER && PAPER_HEADS && !D.legless && (D.head === undefined || ['round', 'oval', 'bean', 'square'].includes(D.head)))
    D = troupeLock({ ...D, troupe: D.troupe ?? 'standard' });   // v7 humans = the base troupe (organ/robot/animal heads untouched)
  SKIN = D && D.headColor && D.skinHands !== false ? D.headColor : C.body;
  // (pachinko-window ref): thick dark-brown ink, airbrush shading, ring eyes, glow
  TR = !!D?.troupe; if (TR) { OUT = 0.05; C = { ...C, outline: TR_INK }; }
  NEW = TR && outfit === 'none' && !PERIOD.some((k) => D?.[k]);
  if (NEW) C = { ...C, outline: TF.INK };
  LAST_PTS.arms = []; LAST_PTS.legs = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (clear) ctx.clearRect(0, 0, CW * res, CH * res);
  // figure space: units, y up, origin at ground centre
  ctx.setTransform(PX * res * dir, 0, 0, -PX * res, (CW / 2) * res, (CH - GROUND) * res);
  // squash & stretch about the feet
  const sq = pose.squash;
  ctx.scale(1 / Math.sqrt(sq), sq);
  ctx.translate(pose.shake, 0);

  // ── grounding: lowest foot sits exactly on the ground line
  const lL = legPts(pose.legL.h, pose.legL.k), lR = legPts(pose.legR.h, pose.legR.k);
  const legless = !!D?.legless;
  const hipY = legless ? 0.75 + Math.sin(t * Math.PI * 2 * 0.6) * 0.08 : Math.max(-lL.foot[1], -lR.foot[1]) + FIG.shoeH * 0.55;
  const pelvis: V = [0, hipY];
  const bw = D?.bodyScale?.[0] ?? 1, bh = D?.bodyScale?.[1] ?? 1;
  // the body turns with the head; in profile the torso is narrower, the hips and
  // shoulders close up, chest details slide toward the facing side and the backpack shows behind (TURN 0 = unchanged front view)
  const BLD = NEW ? TF.BUILD[D!.troupe!] : null, NECK = NEW ? TF.NECK : FIG.neck;
  const TW = BLD ? BLD.b * 2 : FIG.torsoW * bw * (1 - 0.32 * BTURN), TH = BLD ? BLD.h : FIG.torsoH * bh, HIPW = FIG.hipW * (1 - 0.7 * BTURN);
  const FIT = D?.troupe ? TROUPE_FIT[D.troupe] : { head: 1, arm: 1 }, HK = FIT.head, UP = FIG.upper * FIT.arm, FO = FIG.fore * FIT.arm;
  const accent = D?.accent ?? '#F43F5E';

  // ── long hair BEHIND the body :
  // drawn before torso/arms so it never covers the body; hangs from the head but swings back toward vertical (gravity) when the head tilts or leans,
  // overshoots on snaps (pose.hairLag), sways with the walk and breathes a little at rest.
  if (NEW) {
    const Rh = FIG.headR * (D!.headScale ?? 0.85), hC = add(pelvis, rot([0, TH + NECK + Rh * HK * TF.RY], -pose.lean));
    ctx.save(); ctx.translate(hC[0], hC[1]); ctx.scale(HK, HK);   // hangs straight down, swings with the walk
    TF.backHair(ctx, D!, Rh, Math.max(-1, Math.min(1, pose.hairLag)) * 0.12 + (pose.legL.h - pose.legR.h) * 0.05 + Math.sin(t * Math.PI * 0.9) * 0.015); ctx.restore();
  } else if (D?.hair === 'long') {
    const hc = D.hairColor ?? '#3F2A1A';
    const Rh = FIG.headR * (D.headScale ?? 0.85);
    const L0 = pose.lean, nTop = add(pelvis, rot([0, TH + FIG.neck], -L0)), hC = add(nTop, rot([0, Rh * HK], -L0));
    const headRot = -(L0 * 0.4 + pose.headTilt);
    const gravity = -headRot * 0.85;                                   // hang back toward world-down
    const sway = Math.max(-1, Math.min(1, pose.hairLag)) * 0.2 + (pose.legL.h - pose.legR.h) * 0.06 + Math.sin(t * Math.PI * 2 * 0.45) * 0.03 + pose.shake * 2;
    const R = Rh;
    ctx.save(); ctx.translate(hC[0], hC[1]); ctx.rotate(headRot); ctx.scale(HK, HK);
    ctx.translate(0, R * 0.45); ctx.rotate(gravity + sway); ctx.translate(0, -R * 0.45);
    const flare = 1 + Math.abs(sway) * 0.15;
    ctx.beginPath(); ctx.moveTo(-R * 0.9, R * 0.75);
    ctx.bezierCurveTo(-R * 1.28, R * 0.35, -R * 1.22 * flare, -R * 0.55, -R * 1.12 * flare, -R * 1.05);
    ctx.quadraticCurveTo(-R * 1.08 * flare, -R * 1.42, -R * 0.72, -R * 1.38);
    ctx.quadraticCurveTo(-R * 0.36, -R * 1.22, 0, -R * 1.3); ctx.quadraticCurveTo(R * 0.36, -R * 1.22, R * 0.72, -R * 1.38);
    ctx.quadraticCurveTo(R * 1.08 * flare, -R * 1.42, R * 1.12 * flare, -R * 1.05);
    ctx.bezierCurveTo(R * 1.22 * flare, -R * 0.55, R * 1.28, R * 0.35, R * 0.9, R * 0.75); ctx.closePath();
    ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = OUT * 1.3; ctx.lineJoin = 'round'; ctx.strokeStyle = shade(hc, -0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-R * 1.08, R * 0.1); ctx.quadraticCurveTo(-R * 1.16, -R * 0.6, -R * 0.98, -R * 1.1); ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; ctx.strokeStyle = shade(hc, 0.28); ctx.stroke();
    // 2026-12-06 drawn strands down the length, ending in the locks at the tips
    ctx.lineCap = 'round';
    for (const x of [-0.95, -0.7, -0.45, 0.45, 0.7, 0.95]) {
      ctx.beginPath(); ctx.moveTo(x * R * 0.9, R * 0.5); ctx.bezierCurveTo(x * R * 1.12 * flare, -R * 0.2, x * R * 1.05 * flare, -R * 0.8, x * R * 0.82, -R * 1.3);
      ctx.lineWidth = 0.02; ctx.strokeStyle = shade(hc, -0.55); ctx.globalAlpha = 0.6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // ── extras behind the body (tail, wings, cape)
  if (D?.extra === 'tail') { ctx.save(); ctx.translate(pelvis[0] - TW * 0.45, pelvis[1] + 0.1); const w = Math.sin(t * 4) * 0.15; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-0.45, -0.1 + w, -0.6, 0.35 + w, -0.42, 0.55 + w); ctx.lineCap = 'round'; ctx.lineWidth = 0.17; ctx.strokeStyle = C.outline; ctx.stroke(); ctx.lineWidth = 0.08; ctx.strokeStyle = C.body; ctx.stroke(); ctx.restore(); }
  if (D?.extra === 'wings') { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * TW * 0.4, pelvis[1] + TH * 0.75); ctx.rotate(sd * (0.25 + Math.sin(t * 9) * 0.25)); ctx.beginPath(); ctx.ellipse(sd * 0.42, 0.12, 0.45, 0.24, sd * 0.4, 0, Math.PI * 2); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = C.outline; ctx.stroke(); ctx.restore(); } }
  if (D?.extra === 'cape') { ctx.beginPath(); ctx.moveTo(-TW * 0.5, pelvis[1] + TH * 0.95); ctx.quadraticCurveTo(-TW * 0.9 + Math.sin(t * 3) * 0.08, pelvis[1] - 0.2, -TW * 0.75, pelvis[1] - 0.45); ctx.lineTo(TW * 0.75, pelvis[1] - 0.45); ctx.quadraticCurveTo(TW * 0.9, pelvis[1] - 0.2, TW * 0.5, pelvis[1] + TH * 0.95); ctx.closePath(); ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke(); }
  if (D?.extra === 'backpack') { roundRect(ctx, -TW * 0.62 - TW * 0.6 * BTURN, pelvis[1] + 0.1, TW * 1.24, TH * 0.75, 0.15); ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke(); }
  if (legless) {
    // ghost tail: wavy hem that floats above the ground
    ctx.beginPath(); ctx.moveTo(-TW * 0.5, pelvis[1] + 0.2); ctx.lineTo(-TW * 0.55, pelvis[1] - 0.45);
    for (let i = 0; i <= 6; i++) { const x = -TW * 0.55 + (i / 6) * TW * 1.1; ctx.lineTo(x, pelvis[1] - 0.45 + (i % 2 ? 0.12 : -0.05) + Math.sin(t * 5 + i) * 0.04); }
    ctx.lineTo(TW * 0.5, pelvis[1] + 0.2); ctx.closePath(); ctx.fillStyle = C.body; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke();
  }

  // ── legs
  const legs: [V, { knee: V; foot: V }][] = [[[-HIPW, 0], lL], [[HIPW, 0], lR]];
  if (!legless) for (const [off, L] of legs) {
    const hip = add(pelvis, off);
    const knee = add(hip, L.knee), foot = add(hip, L.foot);
    LAST_PTS.legs.push([hip, knee, foot]);
    if (NEW) { TF.limb(ctx, [hip, knee, foot]); const way = TURN > 0.15 || pose.swing ? 1 : Math.sign(off[0]); TF.foot(ctx, foot, way); TF.footwear(ctx, knee, foot, way, pose.fx); continue; }
    // v5 : only the body wears clothes; legs are plain sticks (skin), no trouser tubes
    limbStroke(ctx, [hip, knee, foot], FIG.limb, CLEAN ? LIMB_INK : (D?.pants ?? C.body));
    // the black stick legs ARE the look; no trouser tubes over them (pants = the waist band only)
    if (CLEAN && D?.boots) {   // v6.1 tall boots up the shin (paper uniforms)
      const dx = foot[0] - knee[0], dy = foot[1] - knee[1], ln = Math.hypot(dx, dy) || 1, ux = dx / ln, uy = dy / ln;
      const top: V = [foot[0] - ux * 0.42, foot[1] - uy * 0.42];
      ctx.beginPath(); ctx.moveTo(top[0] - uy * 0.09, top[1] + ux * 0.09); ctx.lineTo(top[0] + uy * 0.09, top[1] - ux * 0.09);
      ctx.lineTo(foot[0] + 0.08, foot[1] - 0.02); ctx.quadraticCurveTo(foot[0] + 0.26, foot[1] - 0.04, foot[0] + 0.24, foot[1] - FIG.shoeH * 0.75);
      ctx.lineTo(foot[0] - 0.1, foot[1] - FIG.shoeH * 0.75); ctx.closePath();
      ctx.fillStyle = D.boots; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(top[0] - uy * 0.085, top[1] + ux * 0.085); ctx.lineTo(top[0] + uy * 0.085, top[1] - ux * 0.085); ctx.lineWidth = 0.05; ctx.strokeStyle = shade(D.boots, 0.3); ctx.stroke();
      continue;
    }
    if (CLEAN) { ctx.beginPath(); ctx.ellipse(foot[0] + 0.07, foot[1] - FIG.shoeH * 0.3, 0.17, FIG.shoeH * 0.45, 0, 0, Math.PI * 2); ctx.fillStyle = CAST ? C.shoes : (PAPER ? '#6D28D9' : '#2A2140'); ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke(); continue; }
    // sneaker: rounded upper + white sole + toe cap + laces (points toward facing)
    ctx.save(); ctx.translate(foot[0], foot[1] - FIG.shoeH * 0.35);
    const sh = FIG.shoeH;
    ctx.beginPath(); ctx.moveTo(-0.14, -sh * 0.5); ctx.lineTo(0.27, -sh * 0.5); ctx.quadraticCurveTo(0.33, -sh * 0.5, 0.31, -sh * 0.1);
    ctx.quadraticCurveTo(0.28, sh * 0.55, 0.06, sh * 0.6); ctx.lineTo(-0.1, sh * 0.6); ctx.quadraticCurveTo(-0.16, sh * 0.6, -0.15, 0); ctx.closePath();
    ctx.fillStyle = C.shoes; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = CAST ? C.outline : C.body; ctx.stroke();
    roundRect(ctx, -0.15, -sh * 0.55, 0.47, sh * 0.26, 0.04); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.24, -sh * 0.12, 0.07, sh * 0.25, 0, 0, Math.PI * 2); ctx.fillStyle = shade(C.shoes, 0.25); ctx.fill();
    ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 0.022; for (const x of [0.0, 0.07]) { ctx.beginPath(); ctx.moveTo(x - 0.02, sh * 0.32); ctx.lineTo(x + 0.03, sh * 0.15); ctx.stroke(); }
    ctx.restore();
  }

  // ── torso (bean), leaned
  const L = pose.lean;
  const T = (v: V): V => add(pelvis, rot(v, -L));
  ctx.save(); ctx.translate(pelvis[0], pelvis[1]); ctx.rotate(-L);
  const bodyShape = D?.body ?? 'bean';
  const torsoPath = () => {
    ctx.beginPath();
    if (bodyShape === 'box') roundRect(ctx, -TW / 2, -0.1, TW, TH + 0.15, 0.1);
    else if (bodyShape === 'pear') { ctx.moveTo(-TW * 0.32, TH + 0.05); ctx.quadraticCurveTo(-TW * 0.75, TH * 0.2, -TW * 0.55, -0.1); ctx.lineTo(TW * 0.55, -0.1); ctx.quadraticCurveTo(TW * 0.75, TH * 0.2, TW * 0.32, TH + 0.05); ctx.closePath(); }
    else if (bodyShape === 'round') ctx.ellipse(0, TH * 0.45, TW * 0.62, TH * 0.62, 0, 0, Math.PI * 2);
    else if (bodyShape === 'cone') { ctx.moveTo(-TW * 0.25, TH + 0.05); ctx.lineTo(-TW * 0.55, -0.1); ctx.lineTo(TW * 0.55, -0.1); ctx.lineTo(TW * 0.25, TH + 0.05); ctx.closePath(); }
    else if (bodyShape === 'tall') roundRect(ctx, -TW * 0.4, -0.1, TW * 0.8, TH * 1.1 + 0.15, 0.3);
    else if (bodyShape === 'torso' && TR) {   // (ref): a long BEAN — near-straight sides, soft round shoulders, full round bottom; hand-drawn wobble
      const top = TH + 0.05, bot = -0.18, cy = (top + bot) / 2, ry = (top - bot) / 2, lw = TW * (bw > 1.2 ? 0.62 : 0.56);
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2, v = Math.sin(a), c = Math.cos(a), wob = 1 + 0.015 * Math.sin(a * 3 + 1.3) + 0.01 * Math.sin(a * 7 + 0.4);
        const sq = Math.sign(c) * Math.pow(Math.abs(c), 0.6);   // superellipse: straighter sides than an egg
        const x = sq * lw * (1 - 0.18 * Math.pow(Math.max(0, v), 2)) * wob, y = cy + Math.sign(v) * Math.pow(Math.abs(v), 0.85) * ry * wob;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    }
    else if (bodyShape === 'torso') {   // shirt silhouette: rounded shoulders, sides taper to the waist (big: belly bulge)
      const big = bw > 1.2, sw = TW * 0.5, ww = TW * (big ? 0.46 : 0.4), bul = big ? TW * 0.16 : 0.02, r = 0.12, top = TH + 0.05, bot = -0.12;
      ctx.moveTo(-ww + r, bot); ctx.lineTo(ww - r, bot); ctx.quadraticCurveTo(ww, bot, ww, bot + r);
      ctx.quadraticCurveTo(ww + bul, TH * 0.42, sw, TH * 0.78); ctx.quadraticCurveTo(sw, top, sw - 0.24, top); ctx.lineTo(-(sw - 0.24), top);
      ctx.quadraticCurveTo(-sw, top, -sw, TH * 0.78); ctx.quadraticCurveTo(-(ww + bul), TH * 0.42, -ww, bot + r); ctx.quadraticCurveTo(-ww, bot, -ww + r, bot); ctx.closePath();
    }
    else roundRect(ctx, -TW / 2, -0.1, TW, TH + 0.15, 0.36);
  };
  if (BLD) TF.body(ctx, D!, C.body, BLD, accent, SKIN, BACK, () => { if (D!.print) drawPrint(ctx, D!.print, D!.printColor ?? '#FFFFFF', TW, TH); });
  else {
  torsoPath(); ctx.fillStyle = C.body; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke();
  // cel shade + highlight on the torso
  ctx.save(); torsoPath(); ctx.clip();
  if (TR) { airbrush(ctx, -TW * 0.12, TH * 0.6, TW * 0.75, C.body);
    if (D?.print) drawPrint(ctx, D.print, D.printColor ?? '#FFFFFF', TW, TH);
    // a glossy white streak down the lit side + a small glint, like the ref's dress
    ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.globalAlpha = 0.8; ctx.lineWidth = TW * 0.08;
    ctx.beginPath(); ctx.moveTo(-TW * 0.36, TH * 0.82); ctx.quadraticCurveTo(-TW * 0.42, TH * 0.5, -TW * 0.37, TH * 0.18); ctx.stroke();
    ctx.globalAlpha = 0.75; ctx.lineWidth = TW * 0.05; ctx.beginPath(); ctx.moveTo(-TW * 0.33, TH * 0.06); ctx.lineTo(-TW * 0.32, TH * 0.0); ctx.stroke();
    ctx.globalAlpha = 0.18; ctx.fillStyle = shade(C.body, -0.5); ctx.beginPath(); ctx.ellipse(TW * 0.5, TH * 0.4, TW * 0.22, TH * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; }
  else {
  ctx.fillStyle = C.bodyDark; ctx.beginPath(); ctx.ellipse(TW * 0.55, TH * 0.4, TW * 0.35, TH * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(C.body, 0.3); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(-TW * 0.22, TH * 0.72, TW * 0.1, TH * 0.18, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (bodyShape === 'torso' && !(D?.garment === 'duster' || D?.garment === 'toga')) {   // pants waist under the shirt hem: the figure reads as shirt + trousers, not a blob
    const pc = D?.pants ?? shade(C.body, -0.45);
    ctx.fillStyle = pc; ctx.fillRect(-2, -0.4, 4, 0.4 + TH * 0.09);
    ctx.fillStyle = shade(pc, -0.35); ctx.fillRect(-2, TH * 0.09 - 0.03, 4, 0.045);
  }
  if (D?.pattern === 'belly') { ctx.fillStyle = shade(C.body, 0.45); ctx.beginPath(); ctx.ellipse(0, TH * 0.35, TW * 0.3, TH * 0.38, 0, 0, Math.PI * 2); ctx.fill(); }
  if (D?.pattern === 'spots') { ctx.fillStyle = shade(C.body, -0.25); for (const [x, y, r] of [[-0.2, 0.3, 0.08], [0.15, 0.6, 0.06], [0.05, 0.15, 0.05], [-0.1, 0.8, 0.05]]) { ctx.beginPath(); ctx.arc(x * bw, y * bh, r, 0, Math.PI * 2); ctx.fill(); } }
  if (D?.pattern === 'stripes') { ctx.fillStyle = accent; for (let k = 0; k < 4; k++) ctx.fillRect(-1, k * TH * 0.27, 2, TH * 0.1); }
  if (D?.pattern === 'scales') { ctx.strokeStyle = shade(C.body, -0.3); ctx.lineWidth = 0.025; for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { ctx.beginPath(); ctx.arc(c * 0.16 + (r % 2) * 0.08, r * 0.2, 0.08, Math.PI, 0); ctx.stroke(); } }
  if (D?.pattern === 'panel') { ctx.strokeStyle = shade(C.body, -0.4); ctx.lineWidth = 0.03; roundRect(ctx, -TW * 0.28, TH * 0.25, TW * 0.56, TH * 0.4, 0.04); ctx.stroke(); for (const [x, c] of [[-0.1, '#EF4444'], [0.0, '#22C55E'], [0.1, '#FBBF24']] as [number, string][]) { ctx.beginPath(); ctx.arc(x, TH * 0.45, 0.035, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); } }
  ctx.restore();
  if (outfit.startsWith('labcoat')) {
    roundRect(ctx, -FIG.torsoW / 2 - 0.08, -0.25, FIG.torsoW + 0.16, FIG.torsoH + 0.25, 0.25);
    ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.16, FIG.torsoH - 0.02); ctx.lineTo(0, FIG.torsoH * 0.45); ctx.lineTo(0.16, FIG.torsoH - 0.02);
    ctx.fillStyle = C.body; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, FIG.torsoH * 0.45); ctx.lineTo(0, -0.24); ctx.stroke();
    roundRect(ctx, 0.12, 0.35, 0.2, 0.18, 0.04); ctx.fillStyle = '#E2E8F0'; ctx.fill(); ctx.stroke();
    disc(ctx, [-0.08, 0.6], 0.035, '#94A3B8', 0.015); disc(ctx, [-0.08, 0.35], 0.035, '#94A3B8', 0.015);
  }
  if (outfit === 'collector') { // v4.3 tax collector: long charcoal frock coat, gold buttons, purple V at the neck
    roundRect(ctx, -FIG.torsoW / 2 - 0.1, -0.55, FIG.torsoW + 0.2, FIG.torsoH + 0.55, 0.22);
    ctx.fillStyle = '#26232B'; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.2, FIG.torsoH - 0.02); ctx.lineTo(0, FIG.torsoH * 0.5); ctx.lineTo(0.2, FIG.torsoH - 0.02);
    ctx.fillStyle = C.body; ctx.fill(); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.2, FIG.torsoH - 0.02); ctx.lineTo(sd * 0.02, FIG.torsoH * 0.5); ctx.lineTo(sd * 0.3, FIG.torsoH * 0.72); ctx.closePath(); ctx.fillStyle = '#3A3540'; ctx.fill(); ctx.lineWidth = 0.035; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, FIG.torsoH * 0.5); ctx.lineTo(0, -0.52); ctx.lineWidth = 0.035; ctx.strokeStyle = '#111'; ctx.stroke();
    for (let i = 0; i < 3; i++) disc(ctx, [-0.09, FIG.torsoH * 0.4 - i * 0.2], 0.04, '#D4A72C', 0.015);
    roundRect(ctx, -FIG.torsoW / 2 - 0.08, 0.05, FIG.torsoW + 0.16, 0.08, 0.03); ctx.fillStyle = '#17141A'; ctx.fill();
  }
  if (outfit === 'admiral' || (outfit === 'captain' && D)) { // v4.9 naval coat: navy jacket, gold buttons (+ medals/epaulettes for the admiral)
    roundRect(ctx, -FIG.torsoW / 2 - 0.07, -0.2, FIG.torsoW + 0.14, FIG.torsoH + 0.2, 0.22);
    ctx.fillStyle = outfit === 'admiral' ? '#1E3A8A' : '#134E4A'; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, FIG.torsoH - 0.02); ctx.lineTo(0, -0.18); ctx.lineWidth = 0.035; ctx.stroke();
    for (let i = 0; i < 3; i++) { disc(ctx, [-0.1, FIG.torsoH * 0.62 - i * 0.2], 0.04, '#FBBF24', 0.015); disc(ctx, [0.1, FIG.torsoH * 0.62 - i * 0.2], 0.04, '#FBBF24', 0.015); }
    if (outfit === 'admiral') {
      for (const sd of [-1, 1]) { roundRect(ctx, sd * FIG.torsoW * 0.36 - 0.12, FIG.torsoH - 0.07, 0.24, 0.08, 0.03); ctx.fillStyle = '#FBBF24'; ctx.fill(); ctx.lineWidth = 0.03; ctx.stroke(); }
      ['#DC2626', '#FBBF24', '#3B82F6'].forEach((c, i) => disc(ctx, [-0.2 + i * 0.1, FIG.torsoH * 0.78], 0.04, c, 0.015));
    }
  }
  if (outfit === 'painter') { // v4.9 painter's smock: cream apron, paint splotches, pocket of brushes
    roundRect(ctx, -FIG.torsoW / 2 - 0.06, -0.3, FIG.torsoW + 0.12, FIG.torsoH + 0.3, 0.22);
    ctx.fillStyle = '#F3EBD6'; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke();
    for (const [x, y, r, c] of [[-0.2, 0.3, 0.07, '#DC2626'], [0.15, 0.55, 0.06, '#2563EB'], [0.1, 0.18, 0.05, '#16A34A'], [-0.12, 0.7, 0.05, '#F59E0B'], [0.22, 0.34, 0.04, '#111827']] as [number, number, number, string][]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
    roundRect(ctx, 0.1, 0.78, 0.2, 0.2, 0.04); ctx.fillStyle = '#E3D6B8'; ctx.fill(); ctx.lineWidth = 0.03; ctx.stroke();
    for (const [x, c] of [[0.14, '#DC2626'], [0.2, '#2563EB'], [0.26, '#16A34A']] as [number, string][]) { ctx.beginPath(); ctx.moveTo(x, 0.95); ctx.lineTo(x + 0.02, 1.14); ctx.lineWidth = 0.035; ctx.strokeStyle = '#7C5A36'; ctx.stroke(); ctx.beginPath(); ctx.arc(x + 0.02, 1.15, 0.03, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
  }
  if (outfit === 'apron') { // v5.1 1880s pharmacist: long cream apron bib with a neck strap and a front pocket
    ctx.beginPath(); ctx.moveTo(-FIG.torsoW * 0.32, FIG.torsoH * 0.72); ctx.lineTo(FIG.torsoW * 0.32, FIG.torsoH * 0.72); ctx.lineTo(FIG.torsoW * 0.5, -0.42); ctx.lineTo(-FIG.torsoW * 0.5, -0.42); ctx.closePath();
    ctx.fillStyle = '#F1E9D6'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = C.outline; ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * FIG.torsoW * 0.3, FIG.torsoH * 0.72); ctx.lineTo(sd * 0.06, FIG.torsoH + 0.04); ctx.lineWidth = 0.04; ctx.strokeStyle = '#CDBF9F'; ctx.stroke(); }
    roundRect(ctx, -0.13, FIG.torsoH * 0.25, 0.26, 0.17, 0.03); ctx.fillStyle = '#E4D8BC'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#8B7B5C'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-FIG.torsoW * 0.5, FIG.torsoH * 0.12); ctx.lineTo(FIG.torsoW * 0.5, FIG.torsoH * 0.12); ctx.lineWidth = 0.05; ctx.strokeStyle = '#B8A985'; ctx.stroke();
  }
  if (outfit === 'kepi') { // v5.1 1860s soldier: grey wool coat front, two rows of brass buttons, dark belt
    ctx.beginPath(); ctx.moveTo(0, FIG.torsoH - 0.02); ctx.lineTo(0, 0.02); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    for (let i = 0; i < 4; i++) { disc(ctx, [-0.08, FIG.torsoH * 0.78 - i * 0.17], 0.033, '#D4A72C', 0.012); disc(ctx, [0.08, FIG.torsoH * 0.78 - i * 0.17], 0.033, '#D4A72C', 0.012); }
    roundRect(ctx, -FIG.torsoW * 0.52, 0.04, FIG.torsoW * 1.04, 0.1, 0.03); ctx.fillStyle = '#1F1A14'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#000'; ctx.stroke();
    roundRect(ctx, -0.07, 0.03, 0.14, 0.12, 0.02); ctx.fillStyle = '#D4A72C'; ctx.fill(); ctx.stroke();
  }
  if (pose.fx.includes('wound')) { // v5.1 coca-cola : torn coat + a red slash across the chest, cartoon, never gory
    const TWw = FIG.torsoW, THh = FIG.torsoH;
    const a: V = [-TWw * 0.42, THh * 0.86], b: V = [TWw * 0.4, THh * 0.3];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]);
    for (let i = 1; i <= 8; i++) { const k = i / 8, j = (i % 2 ? 1 : -1) * 0.045; ctx.lineTo(a[0] + (b[0] - a[0]) * k + j * 0.6, a[1] + (b[1] - a[1]) * k + j); }
    for (let i = 8; i >= 0; i--) { const k = i / 8, j = (i % 2 ? -1 : 1) * 0.05; ctx.lineTo(a[0] + (b[0] - a[0]) * k - 0.03 + j * 0.5, a[1] + (b[1] - a[1]) * k - 0.07 + j); }
    ctx.closePath(); ctx.fillStyle = '#F2E6D2'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();   // shirt showing through the torn coat
    ctx.beginPath(); ctx.moveTo(a[0] + 0.03, a[1] - 0.04); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.02, b[0] - 0.03, b[1] - 0.02);
    ctx.lineWidth = 0.065; ctx.strokeStyle = '#B91C1C'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 0.02; ctx.strokeStyle = '#F87171'; ctx.stroke();
    for (const [x, y, l] of [[-TWw * 0.1, THh * 0.62, 0.1], [TWw * 0.18, THh * 0.43, 0.07]] as [number, number, number][]) { // two small drips
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - l); ctx.lineWidth = 0.03; ctx.strokeStyle = '#B91C1C'; ctx.stroke(); disc(ctx, [x, y - l], 0.022, '#B91C1C', 0.0);
    }
  }
  if (pose.fx.includes('bandage')) { // v5.1 white bandage wrapped diagonally across the chest, one small red spot
    const TWw = FIG.torsoW, THh = FIG.torsoH;
    ctx.save(); ctx.translate(0, THh * 0.6); ctx.rotate(-0.45);
    roundRect(ctx, -TWw * 0.75, -0.09, TWw * 1.5, 0.18, 0.04); ctx.fillStyle = '#F7F4EC'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    for (const x of [-0.18, 0.0, 0.18]) { ctx.beginPath(); ctx.moveTo(x - 0.04, -0.09); ctx.lineTo(x + 0.04, 0.09); ctx.lineWidth = 0.012; ctx.strokeStyle = '#C9C1AE'; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0.06, 0.0, 0.07, 0.045, 0.2, 0, Math.PI * 2); ctx.fillStyle = '#C2413A'; ctx.fill();
    ctx.restore();
  }
  if (outfit === 'viking') {
    // leather belt + fur collar (purple body stays visible)
    roundRect(ctx, -FIG.torsoW / 2 - 0.02, FIG.torsoH * 0.18, FIG.torsoW + 0.04, 0.13, 0.04); ctx.fillStyle = '#78350F'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    roundRect(ctx, -0.08, FIG.torsoH * 0.17, 0.16, 0.15, 0.03); ctx.fillStyle = '#FBBF24'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i <= 8; i++) { const x = -FIG.torsoW * 0.65 + (i / 8) * FIG.torsoW * 1.3; ctx.arc(x, FIG.torsoH - 0.02, 0.1, 0, Math.PI * 2); } ctx.fillStyle = '#A16207'; ctx.fill();
    ctx.lineWidth = 0.035; ctx.strokeStyle = '#3B1F05'; ctx.stroke();
  }
  if (D?.pinstripe) { ctx.save(); ctx.beginPath(); roundRect(ctx, -TW * 0.5, 0.0, TW, TH, 0.12); ctx.clip(); ctx.strokeStyle = D.pinstripe; ctx.lineWidth = 0.012; for (let x = -TW * 0.5; x < TW * 0.5; x += 0.075) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, TH); ctx.stroke(); } ctx.restore(); }
  if (D?.vest) {   // v6.3 waistcoat over the shirt: two front panels with a V opening, points at the hem
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.03, TH * 0.82); ctx.lineTo(sd * TW * 0.44, TH * 0.9); ctx.lineTo(sd * TW * 0.46, 0.08); ctx.lineTo(sd * 0.04, -0.04); ctx.closePath(); ctx.fillStyle = D.vest; ctx.fill(); ctx.lineWidth = 0.024; ctx.strokeStyle = C.outline; ctx.stroke(); }
    for (let i = 0; i < 3; i++) disc(ctx, [0.07, TH * 0.6 - i * TH * 0.17], 0.025, shade(D.vest, -0.45), 0.008);
  }
  if (D?.overalls) {   // v6.3 farmer's overalls: bib + two straps with brass buttons
    ctx.beginPath(); roundRect(ctx, -TW * 0.3, 0.0, TW * 0.6, TH * 0.62, 0.05); ctx.fillStyle = D.overalls; ctx.fill(); ctx.lineWidth = 0.024; ctx.strokeStyle = C.outline; ctx.stroke();
    roundRect(ctx, -TW * 0.14, TH * 0.32, TW * 0.28, TH * 0.16, 0.02); ctx.fillStyle = shade(D.overalls, -0.12); ctx.fill(); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * TW * 0.26, TH * 0.6); ctx.lineTo(sd * TW * 0.36, TH * 1.0); ctx.lineWidth = 0.07; ctx.strokeStyle = D.overalls; ctx.stroke(); disc(ctx, [sd * TW * 0.26, TH * 0.58], 0.03, '#D9B44A', 0.01); }
  }
  if (D?.suspenders) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * TW * 0.22, 0.02); ctx.lineTo(sd * TW * 0.3, TH * 1.0); ctx.lineWidth = 0.055; ctx.strokeStyle = D.suspenders; ctx.stroke(); }
  if (TR && D?.garment) drawGarment(ctx, D, TW, TH, accent);
  if (D?.collar && !(TR && D?.garment)) { const lc = shade(C.body, 0.35); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, TH * 0.78); ctx.lineTo(sd * TW * 0.36, TH + 0.06); ctx.lineTo(sd * TW * 0.06, TH + 0.08); ctx.closePath(); ctx.fillStyle = lc; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.outline; ctx.stroke(); } }
  if (D?.buttons) { for (let i = 0; i < D.buttons; i++) disc(ctx, [0, TH * 0.68 - i * 0.15], 0.032, shade(C.body, -0.4), 0.01); ctx.beginPath(); ctx.moveTo(0, TH * 0.76); ctx.lineTo(0, 0.02); ctx.lineWidth = 0.02; ctx.strokeStyle = shade(C.body, -0.3); ctx.stroke(); }
  if (D?.pockets) { for (const sd of [-1, 1]) { roundRect(ctx, sd * TW * 0.24 - 0.08, TH * 0.5, 0.16, 0.13, 0.02); ctx.fillStyle = shade(C.body, -0.08); ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = shade(C.body, -0.45); ctx.stroke(); } }
  if (D?.belt) { roundRect(ctx, -TW * 0.52, 0.02, TW * 1.04, 0.1, 0.03); ctx.fillStyle = D.belt; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = C.outline; ctx.stroke(); roundRect(ctx, -0.06, 0.02, 0.12, 0.1, 0.02); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.stroke(); }
  if (PAPER && !CAST && outfit === 'none') {   // v7 Nexus hoodie: hood behind the neck, zip, drawstrings, kangaroo pocket, cuff band
    const dk = '#6D28D9';
    ctx.lineWidth = 0.024; ctx.strokeStyle = C.outline;
    ctx.beginPath(); ctx.moveTo(-TW * 0.36, TH * 0.96); ctx.quadraticCurveTo(0, TH * 1.16, TW * 0.36, TH * 0.96); ctx.quadraticCurveTo(0, TH * 0.84, -TW * 0.36, TH * 0.96); ctx.fillStyle = dk; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shade(dk, -0.25); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0, TH * 0.86); ctx.lineTo(0, TH * 0.42); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.07, TH * 0.9); ctx.quadraticCurveTo(sd * 0.1, TH * 0.75, sd * 0.08, TH * 0.6); ctx.lineWidth = 0.022; ctx.strokeStyle = '#F8F7F2'; ctx.stroke(); disc(ctx, [sd * 0.08, TH * 0.58], 0.025, '#F8F7F2', 0.01); }
    ctx.beginPath(); ctx.moveTo(-TW * 0.3, TH * 0.13); ctx.lineTo(-TW * 0.22, TH * 0.4); ctx.lineTo(TW * 0.22, TH * 0.4); ctx.lineTo(TW * 0.3, TH * 0.13); ctx.closePath();
    ctx.fillStyle = shade(C.body, -0.1); ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = shade(dk, -0.35); ctx.stroke();
    ctx.beginPath(); roundRect(ctx, -TW * 0.48, -0.02, TW * 0.96, 0.1, 0.04); ctx.fillStyle = dk; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke();
  }
  if (PAPER && D) {   // v6.1 paper uniforms (ref9/ref10): pocket flaps, double rows, epaulettes, cross strap, folds
    if (D.pockets) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * TW * 0.24 - 0.09, TH * 0.64); ctx.lineTo(sd * TW * 0.24 + 0.09, TH * 0.64); ctx.lineTo(sd * TW * 0.24, TH * 0.57); ctx.closePath(); ctx.fillStyle = shade(C.body, -0.15); ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = shade(C.body, -0.5); ctx.stroke(); disc(ctx, [sd * TW * 0.24, TH * 0.59], 0.018, shade(C.body, -0.45), 0); }
    if (D.doubleRow) { const n = Math.max(3, D.buttons ?? 4); for (const sd of [-1, 1]) for (let i = 0; i < n; i++) disc(ctx, [sd * TW * 0.15, TH * 0.72 - i * (TH * 0.6 / n)], 0.03, '#D9B44A', 0.012); }
    if (D.strap) { ctx.beginPath(); ctx.moveTo(-TW * 0.42, TH * 0.95); ctx.lineTo(-TW * 0.3, TH * 1.0); ctx.lineTo(TW * 0.46, 0.15); ctx.lineTo(TW * 0.36, 0.08); ctx.closePath(); ctx.fillStyle = D.strap; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke(); }
    if (D.watchChain) { ctx.beginPath(); ctx.moveTo(-TW * 0.3, TH * 0.42); ctx.quadraticCurveTo(0, TH * 0.24, TW * 0.3, TH * 0.4); ctx.lineWidth = 0.022; ctx.strokeStyle = '#D9B44A'; ctx.stroke(); disc(ctx, [TW * 0.31, TH * 0.4], 0.045, '#E8C55A', 0.014); }
    if (D.patches) { for (const [x, y, c] of [[-TW * 0.3, TH * 0.3, '#8A6A3A'], [TW * 0.25, TH * 0.65, '#6A7A4A']] as [number, number, string][]) { ctx.beginPath(); roundRect(ctx, x - 0.08, y - 0.07, 0.16, 0.14, 0.02); ctx.fillStyle = c; ctx.fill(); ctx.setLineDash([0.025, 0.02]); ctx.lineWidth = 0.014; ctx.strokeStyle = '#F1E4CC'; ctx.stroke(); ctx.setLineDash([]); } }
    if (D.satchel) {   // v6.3 mailman's satchel: strap across the chest, bag with a flap + buckle at the far hip
      ctx.beginPath(); ctx.moveTo(TW * 0.42, TH * 0.98); ctx.lineTo(TW * 0.3, TH * 1.02); ctx.lineTo(-TW * 0.46, 0.2); ctx.lineTo(-TW * 0.34, 0.14); ctx.closePath(); ctx.fillStyle = D.satchel; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.beginPath(); roundRect(ctx, -TW * 0.62, -0.08, TW * 0.4, 0.3, 0.04); ctx.fillStyle = D.satchel; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-TW * 0.62, 0.22); ctx.lineTo(-TW * 0.22, 0.22); ctx.lineTo(-TW * 0.25, 0.06); ctx.quadraticCurveTo(-TW * 0.42, 0.0, -TW * 0.59, 0.06); ctx.closePath(); ctx.fillStyle = shade(D.satchel, -0.15); ctx.fill(); ctx.stroke();
      disc(ctx, [-TW * 0.42, 0.06], 0.028, '#D9B44A', 0.01);
    }
    if (D.epaulettes) for (const sd of [-1, 1]) { ctx.beginPath(); roundRect(ctx, sd * TW * 0.42 - 0.12, TH * 0.9, 0.24, 0.08, 0.035); ctx.fillStyle = D.epaulettes; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke(); ctx.strokeStyle = shade(D.epaulettes, -0.3); ctx.lineWidth = 0.015; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(sd * TW * 0.42 + k * 0.045, TH * 0.9); ctx.lineTo(sd * TW * 0.42 + k * 0.045, TH * 0.86); ctx.stroke(); } }
    ctx.strokeStyle = shade(C.body, -0.28); ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(-TW * 0.38, TH * 0.28); ctx.quadraticCurveTo(-TW * 0.3, TH * 0.18, -TW * 0.2, TH * 0.22); ctx.moveTo(TW * 0.36, TH * 0.35); ctx.quadraticCurveTo(TW * 0.3, TH * 0.24, TW * 0.22, TH * 0.27); ctx.stroke();
  }
  if (D?.rank) { // rank chevrons on the shoulder
    for (let i = 0; i < D.rank; i++) { const y = TH * 0.82 - i * 0.11; ctx.beginPath(); ctx.moveTo(-TW * 0.48, y); ctx.lineTo(-TW * 0.33, y - 0.08); ctx.lineTo(-TW * 0.18, y); ctx.lineWidth = 0.06; ctx.strokeStyle = '#FBBF24'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  ctx.translate(TW * 0.3 * BTURN, 0); ctx.scale(1 - 0.4 * BTURN, 1);   // chest details turn with the body
  if (BACK) { ctx.beginPath(); ctx.rect(0, 0, 0, 0); ctx.clip(); }   // seen from behind: no ID, tie or towel front
  if (outfit === 'tie') {
    ctx.beginPath(); ctx.moveTo(-0.09, FIG.torsoH - 0.02); ctx.lineTo(0.09, FIG.torsoH - 0.02); ctx.lineTo(0.05, FIG.torsoH - 0.14); ctx.lineTo(-0.05, FIG.torsoH - 0.14); ctx.closePath();
    ctx.fillStyle = '#DC2626'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.05, FIG.torsoH - 0.14); ctx.lineTo(0.05, FIG.torsoH - 0.14); ctx.lineTo(0.1, FIG.torsoH * 0.35); ctx.lineTo(0, FIG.torsoH * 0.22); ctx.lineTo(-0.1, FIG.torsoH * 0.35); ctx.closePath();
    ctx.fillStyle = '#EF4444'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.32, FIG.torsoH + 0.02); ctx.lineTo(-0.09, FIG.torsoH - 0.1); ctx.lineTo(-0.15, FIG.torsoH + 0.05); ctx.closePath(); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.32, FIG.torsoH + 0.02); ctx.lineTo(0.09, FIG.torsoH - 0.1); ctx.lineTo(0.15, FIG.torsoH + 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (D?.extra === 'scarf') { ctx.beginPath(); roundRect(ctx, -TW * 0.55, TH - 0.12, TW * 1.1, 0.2, 0.1); ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = C.outline; ctx.stroke(); roundRect(ctx, TW * 0.1, TH * 0.45, 0.16, TH * 0.5, 0.06); ctx.fill(); ctx.stroke(); }
  if (D?.schoolId) {   // ID lace from both sides of the collar to a card on the chest
    ctx.beginPath(); ctx.moveTo(-0.17, TH - 0.04); ctx.lineTo(0, TH * 0.5); ctx.lineTo(0.17, TH - 0.04);
    ctx.lineWidth = 0.05; ctx.strokeStyle = accent; ctx.stroke();
    roundRect(ctx, -0.13, TH * 0.5 - 0.32, 0.26, 0.32, 0.04); ctx.fillStyle = '#FBFBF7'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.fillStyle = accent; ctx.fillRect(-0.13, TH * 0.5 - 0.08, 0.26, 0.06);
  }
  if (D?.towel && TR) {   // 2026-12-06 ref: a soft striped bimpo draped over the shoulder, hanging down the chest at a slant
    ctx.save(); ctx.translate(-TW * 0.36, TH * 1.0); ctx.rotate(-0.22);
    ctx.beginPath(); ctx.moveTo(-0.11, 0.06); ctx.quadraticCurveTo(0, 0.1, 0.11, 0.06); ctx.lineTo(0.13, -TH * 0.62); ctx.quadraticCurveTo(0, -TH * 0.66, -0.13, -TH * 0.62); ctx.closePath();
    ctx.fillStyle = '#F7B5A8'; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#FFF4EE'; for (const y of [-TH * 0.18, -TH * 0.26, -TH * 0.5]) ctx.fillRect(-0.2, y, 0.4, 0.025); ctx.restore();
    ctx.strokeStyle = shade('#F7B5A8', -0.25); ctx.lineWidth = 0.01; ctx.beginPath(); ctx.moveTo(0.02, 0.02); ctx.quadraticCurveTo(0.05, -TH * 0.3, 0.0, -TH * 0.58); ctx.stroke();
    ctx.restore();
  } else if (D?.towel) {   // bimpo: hangs over the near shoulder, front flap to mid-chest
    roundRect(ctx, TW * 0.12, TH * 0.42, 0.26, TH * 0.62, 0.08); ctx.fillStyle = '#F4F1E8'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.fillStyle = accent; ctx.fillRect(TW * 0.12 + 0.02, TH * 0.42 + 0.1, 0.22, 0.04);
  }
  if (D?.kLogo) {   // the mascot badge: small tilted red disc, yellow inner ring, chunky white K, upper chest
    ctx.save(); ctx.translate(TW * 0.2, TH * 0.7); ctx.rotate(0.18);
    const b = 0.12; ctx.beginPath(); ctx.arc(0, 0, b, 0, Math.PI * 2); ctx.fillStyle = '#E0342B'; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, b * 0.8, 0, Math.PI * 2); ctx.lineWidth = 0.018; ctx.strokeStyle = '#FFD23F'; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.032;
    ctx.beginPath(); ctx.moveTo(-b * 0.32, b * 0.5); ctx.lineTo(-b * 0.32, -b * 0.5); ctx.moveTo(b * 0.38, b * 0.52); ctx.lineTo(-b * 0.3, 0); ctx.lineTo(b * 0.42, -b * 0.5); ctx.stroke();
    ctx.restore();
  }
  if (D?.extra === 'bowtie') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, TH - 0.04); ctx.lineTo(sd * 0.2, TH + 0.06); ctx.lineTo(sd * 0.2, TH - 0.14); ctx.closePath(); ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.outline; ctx.stroke(); } }
  }
  ctx.restore();
  if (BACK && D?.extra === 'backpack') { roundRect(ctx, -TW * 0.5, pelvis[1] + 0.15, TW, TH * 0.75, 0.15); ctx.fillStyle = accent; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke(); }   // the bag is ON his back

  // ── arms (forearm angle = s - e). Left arm mirrors x.
  const hands: V[] = []; const forearms: V[] = []; const armPts: V[][] = [];
  for (const side of [-1, 1]) {
    let arm = side < 0 ? pose.armL : pose.armR;
    // walk swing : armL/R.s is a SIDEWAYS (mirrored) angle, so a swing has to be
    // forward/back in figure x like the legs; it reads in profile and fades to nothing head-on (front-on it would spread the arms like wings); the forward arm bends its elbow
    const swg = pose.swing?.[side < 0 ? 0 : 1] ?? 0;
    if (swg) { const k = Math.max(BTURN * BTURN, 0.35); arm = { s: arm.s + side * swg * k, e: arm.e - side * 0.9 * Math.max(0, swg) * k }; }
    // v7 : troupe arms grow out of
    // the SIDE EDGE of the torso shape (refs ref13-17), so they hang along the body; the old fixed shoulder sat inside wide bodies
    // (arms across the belly) and outside thin ones (A-shape, floating hands)
    if (BLD && !(side < 0 ? pose.reachL : pose.reachR)) { const out = 0.42 * Math.max(0, 1 - Math.abs(arm.s) / 0.8); arm = { s: arm.s + out, e: arm.e + out * 1.25 }; }
    const shP: V = BLD ? [side * BLD.s * 1.0, TH - 0.2] : D?.troupe ? (D.body === 'torso' ? [side * (TW * 0.5 - 0.1) * (1 - 0.75 * BTURN), TH - 0.12] : D.body === 'round' ? [side * TW * 0.6, TH * 0.6] : D.body === 'pear' ? [side * TW * 0.44, TH * 0.78]
      : D.body === 'tall' ? [side * (TW * 0.4 - 0.03), TH * 1.1 - 0.3] : [side * (TW * 0.5 - 0.03), TH - 0.3]) : [side * FIG.shoulderW, FIG.shoulderY];
    const sh = T(shP);
    const reach = side < 0 ? pose.reachL : pose.reachR;
    if (reach) { // v2.3: 2-bone IK so the hand lands exactly on the target (props are gripped, not waved at)
      const a = UP; let v: V = [reach[0] - sh[0], reach[1] - sh[1]]; const d = Math.min(Math.hypot(v[0], v[1]), a * 1.98);
      v = rot(v, L * 0.5); v[0] *= side; const al = Math.atan2(v[0], -v[1]); const g = Math.acos(Math.min(1, d / (2 * a)));
      const wgt = reach.length > 2 ? Math.max(0, Math.min(1, (reach as number[])[2])) : 1;   // v6.1: eases in/out of a grip
      arm = { s: arm.s + (al - g - arm.s) * wgt, e: arm.e + (-2 * g - arm.e) * wgt };
    }
    const d1: V = rot([side * Math.sin(arm.s), -Math.cos(arm.s)], -L * 0.5);
    const th = arm.s - arm.e;
    const d2: V = rot([side * Math.sin(th), -Math.cos(th)], -L * 0.5);
    const el = add(sh, [d1[0] * UP, d1[1] * UP]);
    const hd = add(el, [d2[0] * FO, d2[1] * FO]);
    armPts.push([sh, el, hd]);
    hands.push(hd); forearms.push([hd[0] - el[0], hd[1] - el[1]]);
  }
  // v2.5: an arm whose hand comes up to the face is drawn IN FRONT of the head (no vanishing hands)
  const R0 = FIG.headR * (D ? (D.headScale ?? 0.85) : 1) * HK;
  const headC0 = add(T([0, TH + NECK]), rot([0, R0 * (NEW ? TF.RY : 1)], -L));
  const nearFace = hands.map((hd) => !BACK && Math.hypot(hd[0] - headC0[0], hd[1] - headC0[1]) < R0 * 1.3);
  LAST_PTS.arms = armPts.map((a) => a.slice());
  armPts.forEach((pts, i) => { if (!nearFace[i]) drawArm(ctx, pts, i, t); });

  // ── head
  const R = FIG.headR * (D ? (D.headScale ?? 0.85) : 1);
  const neckTop = T([0, TH + NECK]);
  const headC = add(neckTop, rot([0, R * HK * (NEW ? TF.RY : 1)], -L));
  LAST_HEAD.x = headC[0]; LAST_HEAD.y = headC[1]; LAST_HEAD.r = R * HK; LAST_HEAD.sq = pose.squash;
  if (!NEW) limbStroke(ctx, [T([0, TH - 0.05]), neckTop], FIG.limb * 1.2, C.body);
  ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(-(L * 0.4 + pose.headTilt)); ctx.scale(HK, HK);
  const hshape = D?.head ?? 'round';
  // features behind the head
  if (D) drawTopBehind(ctx, D, R, t, accent);


  // hair tuft (lags behind motion) — Nexus only
  if (!CAST) {
  const lag = pose.hairLag * 0.25 + Math.sin(t * 2 * Math.PI * 0.5) * 0.03;
  if (PAPER) {   // v7 signature tuft: three bold swooping purple locks
    for (const [ox, k, col] of [[-0.16, 0.8, '#6D28D9'], [0.14, 0.85, '#7C3AED'], [-0.02, 1.15, C.body]] as [number, number, string][]) {
      ctx.beginPath(); ctx.moveTo(ox - 0.14, R - 0.1);
      ctx.quadraticCurveTo(ox - 0.12 - lag * 0.6, R + 0.5 * k, ox + 0.3 * k - lag, R + 0.48 * k);
      ctx.quadraticCurveTo(ox + 0.05 - lag * 0.5, R + 0.25 * k, ox + 0.16, R - 0.1);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = OUT * 1.6; ctx.strokeStyle = C.outline; ctx.lineJoin = 'round'; ctx.stroke();
    }
  } else {
  ctx.beginPath(); ctx.moveTo(-0.12, R - 0.05);
  ctx.quadraticCurveTo(-0.05 - lag * 0.5, R + 0.38, 0.14 - lag, R + 0.32);
  ctx.quadraticCurveTo(0.02 - lag * 0.5, R + 0.2, 0.12, R - 0.05);
  ctx.closePath(); ctx.fillStyle = C.body; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke();
  }
  }

  const HC = D?.headColor ?? (PAPER && !CAST ? NEXUS_HEAD : C.body);
  const MOOD = moodOf(pose);
  const flush = () => {
  if (MOOD === 'angry') {   // the face fills with red from the chin up, pulsing a little
    const k = (NEW ? 0.3 : 0.62) + 0.06 * Math.sin(t * 7);
    const g = ctx.createLinearGradient(0, -R, 0, R * 0.7); g.addColorStop(0, `rgba(214,38,30,${k})`); g.addColorStop(0.55, `rgba(214,38,30,${k * 0.75})`); g.addColorStop(1, 'rgba(214,38,30,0)');
    ctx.fillStyle = g; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
  } else if (MOOD === 'scared') {   // blood drains: cold blue from the forehead down
    const g = ctx.createLinearGradient(0, R, 0, -R * 0.1); g.addColorStop(0, 'rgba(70,96,190,0.6)'); g.addColorStop(1, 'rgba(70,96,190,0)');
    ctx.fillStyle = g; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
  }
  };
  if (NEW) { TF.head(ctx, D!, pose, R, HC, TURN, BACK, flush); drawTopFront(ctx, D!, R, t, accent); }
  else {
  headPath(ctx, hshape, R); ctx.fillStyle = HC; ctx.fill(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline; ctx.stroke();
  // cel shade crescent + glossy highlight (flat shapes, no gradients)
  ctx.save(); headPath(ctx, hshape, R - OUT); ctx.clip();
  if (TR) airbrush(ctx, -R * 0.25, R * 0.3, R * 1.25, HC);
  else { ctx.beginPath(); ctx.arc(-0.18 * R / FIG.headR, 0.14 * R / FIG.headR, R, 0, Math.PI * 2); ctx.rect(-3, -3, 6, 6);
  ctx.fillStyle = D?.headColor || (PAPER && !CAST) ? shade(HC, -0.1) : C.bodyDark; (ctx as any).fill('evenodd'); }
  if (!CLEAN) { ctx.fillStyle = shade(HC, 0.32); ctx.beginPath(); ctx.ellipse(-R * 0.48, R * 0.52, R * 0.2, R * 0.11, -0.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = CLEAN ? 'rgba(0,0,0,0)' : shade(HC, 0.55); ctx.beginPath(); ctx.ellipse(-R * 0.62, R * 0.36, R * 0.05, R * 0.04, -0.7, 0, Math.PI * 2); ctx.fill();
  flush();
  // organ surface details (v1.4)
  if (hshape === 'brain') {
    ctx.strokeStyle = shade(HC, -0.35); ctx.lineWidth = 0.035; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, R * 0.95); ctx.quadraticCurveTo(R * 0.08, R * 0.6, -R * 0.03, R * 0.42); ctx.stroke(); // central fissure
    for (const [x, y, w2] of [[-0.75, 0.45, 0.3], [-0.45, 0.72, 0.28], [0.45, 0.72, 0.28], [0.78, 0.42, 0.28], [-0.95, 0.05, 0.22], [0.95, 0.05, 0.22], [-0.7, -0.45, 0.3], [0.7, -0.45, 0.3]] as [number, number, number][]) {
      ctx.beginPath(); ctx.moveTo((x - w2) * R, y * R); ctx.bezierCurveTo((x - w2 / 2) * R, (y + 0.12) * R, (x + w2 / 2) * R, (y - 0.12) * R, (x + w2) * R, y * R); ctx.stroke();
    }
  }
  if (hshape === 'eyeball') {
    ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 0.022; ctx.lineCap = 'round';
    for (const a of [0.3, 1.2, 2.3, 3.4, 4.3, 5.4]) { const c = Math.cos(a), sn = Math.sin(a); ctx.beginPath(); ctx.moveTo(c * R, sn * R); ctx.quadraticCurveTo(c * R * 0.82 + sn * 0.06, sn * R * 0.82 - c * 0.06, c * R * 0.68, sn * R * 0.68); ctx.stroke(); }
  }
  if (hshape === 'heart') { ctx.fillStyle = shade(HC, 0.4); ctx.beginPath(); ctx.ellipse(-R * 0.55, R * 0.45, R * 0.18, R * 0.1, -0.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  if (D?.hair && D.hair !== 'none' && D.hair !== 'bald' && !BACK && TURN > 0.15) {   // turned heads show hair on the back half down to the nape, never a bald side
    const hc = D.hairColor ?? '#3F2A1A', cx = -R * (1.25 - 0.95 * TURN);   // ref: hair covers the back half of a profile head
    ctx.save(); headPath(ctx, hshape, R - OUT * 0.5); ctx.clip();
    ctx.beginPath(); ctx.ellipse(cx, R * 0.4, R * (0.64 + 0.3 * TURN), R * 0.95, 0, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill();
    ctx.lineWidth = OUT * 1.5; ctx.strokeStyle = shade(hc, -0.7); ctx.stroke(); ctx.restore();
  }
  if (D?.hair && D.hair !== 'none') {   // hair mass sits back in profile
    ctx.save();
    if (TURN > 0.1 && !BACK) {   // 2026-12-06 a turned head: the bangs stop at the brow line on the face side, the face stays readable
      ctx.beginPath(); ctx.rect(-R * 3, -R * 3, R * 6, R * 6); ctx.rect(R * (1.05 - 0.85 * TURN), -R * 3, R * 4, R * 3 + R * 0.42); (ctx as any).clip('evenodd');
    }
    ctx.translate(-TURN * R * 0.12, 0); drawHair(ctx, D, hshape, R); ctx.restore();
  }
  if (D) drawTopFront(ctx, D, R, t, accent);

  if (outfit === 'mailcap') {
    ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 0.95, R * 0.5, 0, 0, Math.PI); ctx.fillStyle = '#1D4ED8'; ctx.fill();
    ctx.lineWidth = 0.08; ctx.strokeStyle = C.outline; ctx.stroke();
    roundRect(ctx, 0.0, R * 0.52, R * 1.15, 0.16, 0.08); ctx.fillStyle = '#1E3A8A'; ctx.fill(); ctx.stroke();
    disc(ctx, [0, R * 0.95], 0.1, '#FBBF24', 0.03);
  }

  if (outfit === 'viking') {
    // steel dome helmet with riveted band (historically accurate: no horns)
    ctx.beginPath(); ctx.ellipse(0, R * 0.3, R * 1.02, R * 0.88, 0, 0, Math.PI); ctx.fillStyle = '#9CA3AF'; ctx.fill();
    ctx.lineWidth = 0.08; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#D1D5DB'; ctx.beginPath(); ctx.ellipse(-R * 0.4, R * 0.8, R * 0.22, R * 0.1, -0.5, 0, Math.PI * 2); ctx.fill();
    roundRect(ctx, -R * 1.06, R * 0.22, R * 2.12, 0.16, 0.06); ctx.fillStyle = '#78350F'; ctx.fill(); ctx.lineWidth = 0.05; ctx.stroke();
    for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) disc(ctx, [x * R, R * 0.22 + 0.08], 0.035, '#FBBF24', 0.01);
    ctx.beginPath(); ctx.moveTo(0, R * 1.18); ctx.lineTo(0, R * 0.3); ctx.lineWidth = 0.06; ctx.strokeStyle = '#111'; ctx.stroke();
  }

  if (outfit === 'army' || outfit === 'army-small') {
    // WW2-style dish helmet (olive) with a wide brim; 'army-small' = comically too small
    const k = outfit === 'army-small' ? 0.55 : 1, y0 = outfit === 'army-small' ? R * 0.92 : R * 0.42;
    ctx.beginPath(); ctx.ellipse(0, y0, R * 0.82 * k, R * 0.62 * k, 0, 0, Math.PI); ctx.fillStyle = '#5B6B2F'; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, y0, R * 1.15 * k, R * 0.14 * k, 0, 0, Math.PI * 2); ctx.fillStyle = '#4B5726'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7C8C45'; ctx.beginPath(); ctx.ellipse(-R * 0.3 * k, y0 + R * 0.35 * k, R * 0.2 * k, R * 0.08 * k, -0.4, 0, Math.PI * 2); ctx.fill();
    if (k === 1) { ctx.beginPath(); ctx.moveTo(-R * 0.75, y0); ctx.quadraticCurveTo(0, -R * 0.95, R * 0.75, y0); ctx.lineWidth = 0.035; ctx.strokeStyle = '#3F2A1A'; ctx.stroke(); }
  }
  if (outfit === 'kepi') { // v5.1 forage cap: soft crown tipped forward, short black visor, brass disc
    ctx.save(); ctx.rotate(-0.1 * curDir);
    ctx.beginPath(); ctx.moveTo(-R * 0.82, R * 0.5); ctx.lineTo(-R * 0.7, R * 1.05); ctx.quadraticCurveTo(R * 0.2, R * 1.22, R * 0.95, R * 0.92); ctx.lineTo(R * 0.86, R * 0.5); ctx.closePath();
    ctx.fillStyle = '#6B7280'; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#4B5563'; ctx.fillRect(-R * 0.82, R * 0.5, R * 1.68, R * 0.14);
    ctx.beginPath(); ctx.ellipse(curDir * R * 0.55, R * 0.47, R * 0.55, R * 0.11, -0.12 * curDir, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    disc(ctx, [curDir * R * 0.15, R * 0.75], 0.07, '#D4A72C', 0.02);
    ctx.restore();
  }
  if (outfit === 'collector') { // tall black top hat, low brim over the brows (mysterious), dark red band
    ctx.save(); ctx.rotate(-0.06 * curDir);
    roundRect(ctx, -R * 0.62, R * 0.62, R * 1.24, R * 1.05, 0.06); ctx.fillStyle = '#18161C'; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#7F1D1D'; ctx.fillRect(-R * 0.6, R * 0.7, R * 1.2, R * 0.16);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(-R * 0.45, R * 0.9, R * 0.12, R * 0.7);
    ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 1.12, R * 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = '#0F0D12'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (outfit === 'cap') { // civilian flat cap
    ctx.beginPath(); ctx.ellipse(0, R * 0.55, R * 0.95, R * 0.45, 0, 0, Math.PI); ctx.fillStyle = '#6B5B4B'; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(curDir * 0 + R * 0.45, R * 0.55, R * 0.7, R * 0.12, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#57483A'; ctx.fill(); ctx.stroke();
  }
  if (outfit === 'visor') { // clerk's green eyeshade
    ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 1.0, R * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-R * 0.95, R * 0.62); ctx.lineTo(R * 0.95, R * 0.62); ctx.lineTo(R * 1.15, R * 0.35); ctx.lineTo(-R * 1.15, R * 0.35); ctx.closePath();
    ctx.fillStyle = 'rgba(34,197,94,0.85)'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#14532D'; ctx.stroke();
  }

  if (outfit === 'admiral') { // white-topped peaked cap, gold braid + badge
    ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 1.0, R * 0.52, 0, 0, Math.PI); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.08; ctx.strokeStyle = '#111'; ctx.stroke();
    roundRect(ctx, -R * 1.0, R * 0.5, R * 2.0, 0.2, 0.08); ctx.fillStyle = '#1E3A8A'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(R * 0.45, R * 0.5, R * 0.7, R * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FBBF24'; ctx.fillRect(-R * 0.95, R * 0.54, R * 1.9, 0.05);
    disc(ctx, [0, R * 0.64], 0.11, '#FBBF24', 0.03);
  }
  if (outfit === 'captain') { // low dark peaked cap: the brim shades the brows (mysterious, face stays readable)
    ctx.beginPath(); ctx.ellipse(0, R * 0.6, R * 0.98, R * 0.5, 0, 0, Math.PI); ctx.fillStyle = '#0B1220'; ctx.fill(); ctx.lineWidth = 0.08; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(R * 0.42, R * 0.56, R * 0.72, R * 0.11, -0.04, 0, Math.PI * 2); ctx.fillStyle = '#05080F'; ctx.fill(); ctx.stroke();
    disc(ctx, [0, R * 0.78], 0.09, '#FBBF24', 0.03);
  }
  if (outfit === 'painter') { // red beret with a stalk
    ctx.beginPath(); ctx.ellipse(-R * 0.1, R * 0.7, R * 1.0, R * 0.34, -0.14, 0, Math.PI * 2); ctx.fillStyle = '#DC2626'; ctx.fill(); ctx.lineWidth = 0.07; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.arc(-R * 0.08, R * 1.05, 0.06, 0, Math.PI * 2); ctx.fillStyle = '#B91C1C'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-R * 0.4, R * 0.78, R * 0.25, R * 0.07, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  if (outfit === 'checkcap') {
    ctx.beginPath(); ctx.ellipse(0, R * 0.6, R * 0.97, R * 0.55, 0, 0, Math.PI); ctx.fillStyle = '#0F172A'; ctx.fill();
    ctx.lineWidth = 0.08; ctx.strokeStyle = '#000'; ctx.stroke();
    roundRect(ctx, -R * 1.05, R * 0.5, R * 2.1, 0.17, 0.08); ctx.fillStyle = '#020617'; ctx.fill(); ctx.stroke();
    roundRect(ctx, -0.26, R * 0.78, 0.52, 0.3, 0.06); ctx.fillStyle = '#FBBF24'; ctx.fill(); ctx.lineWidth = 0.04; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.12, R * 0.93); ctx.lineTo(-0.03, R * 0.85); ctx.lineTo(0.14, R * 1.0); ctx.lineWidth = 0.06; ctx.strokeStyle = '#0F172A'; ctx.stroke();
  }

  // face (v2.5: slides toward the facing side when turned; hidden from behind)
  if (BACK) {
    if (D?.hair && D.hair !== 'none' && D.hair !== 'bald') { ctx.save(); headPath(ctx, hshape, R - OUT); ctx.clip(); const hcb = D.hairColor ?? '#3F2A1A'; ctx.fillStyle = hcb; const y0 = D.hair === 'long' ? -R * 1.3 : -R * 0.75; ctx.fillRect(-R * 1.2, y0, R * 2.4, R * 1.65 - y0);   // 2026-12-06: from behind the hair covers the head down to the nape (long: all of it), never a bare 'face'
      ctx.lineCap = 'round'; ctx.strokeStyle = shade(hcb, -0.6); ctx.globalAlpha = 0.5;   // 2026-12-06 back of the head: strands from the crown down, a shine
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, R * 1.05); ctx.quadraticCurveTo(i * R * 0.2, R * 0.6, i * R * 0.24, -R * 0.4); ctx.lineWidth = i % 2 ? 0.016 : 0.028; ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.strokeStyle = shade(hcb, 0.45); ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, R * 0.1, R * 0.78, Math.PI * 0.6, Math.PI * 0.8); ctx.stroke(); ctx.restore(); }
    if (outfit === 'labcoat-goggles' || outfit === 'labcoat-blindfold') { ctx.beginPath(); ctx.moveTo(-R * 0.98, 0.12); ctx.quadraticCurveTo(0, 0.05, R * 0.98, 0.12); ctx.lineWidth = outfit === 'labcoat-goggles' ? 0.13 : 0.3; ctx.strokeStyle = outfit === 'labcoat-goggles' ? '#1F2937' : '#1E293B'; ctx.stroke(); roundRect(ctx, -0.07, 0.02, 0.14, 0.16, 0.03); ctx.fillStyle = '#64748B'; if (outfit === 'labcoat-goggles') ctx.fill(); }
  }
  // a real profile, the face slides to the front edge and the far eye/brow go round the head
  if (!BACK) { ctx.save(); ctx.translate(TURN * R * 0.78, 0); ctx.scale(1 - 0.55 * TURN, 1); // owner ref: in profile the eye sits near the front edge and the mouth ON the edge
  const ex0 = getExpressionParams(pose.expression, Math.round(t * 30));
  const ex = { ...ex0, ...(pose.face ?? {}), mouthType: pose.face?.mouth ?? ex0.mouthType, blush: pose.face?.blush ?? ex0.blush };
  const exName = pose.expression;
  const eS = (v: number) => 1 + (v - 1) * 0.5;
  const eyeBase = CAST ? (D?.eyes === 'big' ? 0.27 : D?.eyes === 'dots' ? 0.09 : 0.2) * (R / FIG.headR) : CLEAN ? 0.22 : 0.27;
  const eyeStyle = D?.eyes ?? 'round';
  const erx = eyeBase * eS(ex.eyeScaleX), ery = eyeBase * eS(ex.eyeScaleY);
  const eyeY = 0.1;
  const eyeSides0 = D && (eyeStyle === 'cyclops' || eyeStyle === 'visor') ? [0] : D && eyeStyle === 'three' ? [-1, 0, 1] : [-1, 1];
  const eyeSides = TURN > 0.62 ? eyeSides0.filter((s) => s >= 0) : eyeSides0;
  if (D && eyeStyle === 'visor') {
    roundRect(ctx, -R * 0.8, eyeY - 0.13, R * 1.6, 0.26, 0.12); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 0.05; ctx.strokeStyle = C.outline; ctx.stroke();
    const sx = Math.sin(t * 2.5) * R * 0.5; roundRect(ctx, sx - 0.14, eyeY - 0.06, 0.28, 0.12, 0.06); ctx.fillStyle = '#22D3EE'; ctx.fill();
  }
  for (const side of (eyeStyle === 'visor' && D ? [] : eyeSides)) {
    const ec: V = [side * (eyeStyle === 'three' ? 0.36 : 0.33) * (R / FIG.headR), eyeY + (eyeStyle === 'three' && side === 0 ? 0.18 : 0)];
    if (exName === 'laughing') {
      ctx.beginPath(); ctx.arc(ec[0], ec[1] - 0.05, 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 0.09; ctx.strokeStyle = C.outline; ctx.lineCap = 'round'; ctx.stroke();
      // v6.1 : face props stay in EVERY expression
      if (D && eyeStyle === 'glasses') { ctx.beginPath(); ctx.arc(ec[0], ec[1], erx * 1.35, 0, Math.PI * 2); ctx.lineWidth = 0.05; ctx.strokeStyle = '#111'; ctx.stroke(); if (side > 0) { ctx.beginPath(); ctx.moveTo(-ec[0] + erx * 1.35, ec[1]); ctx.lineTo(ec[0] - erx * 1.35, ec[1]); ctx.stroke(); } }
      continue;
    }
    if (D && eyeStyle === 'dots') { disc(ctx, [ec[0] + pose.look[0] * 0.05, ec[1] + pose.look[1] * 0.04], 0.07, '#111', 0); disc(ctx, [ec[0] + 0.02, ec[1] + 0.025], 0.02, '#fff', 0); continue; }
    if (D && eyeStyle === 'button') { disc(ctx, ec, 0.14, '#111', 0.03); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(ec[0] - 0.05, ec[1] - 0.05); ctx.lineTo(ec[0] + 0.05, ec[1] + 0.05); ctx.moveTo(ec[0] + 0.05, ec[1] - 0.05); ctx.lineTo(ec[0] - 0.05, ec[1] + 0.05); ctx.stroke(); continue; }
    if (STICK_EYES && !(D && eyeStyle === 'cyclops')) { // v4.6 — plain black dot eyes, no white eyeball
      const sq = ex.eyeScaleY < 0.8 ? 0.32 : 1;
      const kk = ex.pupilScale * pose.pupil * (exName === 'shocked' || exName === 'horrified' ? 1.25 : 1);
      const rr = Math.max(0.05, erx * 0.62 * kk);
      const sx = ec[0] + pose.look[0] * 0.09 + ex.pupilOffsetX * 3 + TURN * 0.16,   /* turned head: eyes look where it points */ sy = ec[1] + pose.look[1] * 0.08 + ex.pupilOffsetY * 3;
      if (D && eyeStyle === 'glasses') { ctx.beginPath(); ctx.arc(ec[0], ec[1], erx * 1.35, 0, Math.PI * 2); ctx.lineWidth = 0.05; ctx.strokeStyle = '#111'; ctx.stroke(); if (side > 0) { ctx.beginPath(); ctx.moveTo(-ec[0] + erx * 1.35, ec[1]); ctx.lineTo(ec[0] - erx * 1.35, ec[1]); ctx.stroke(); } }
      if (PAPER && ex.eyeScaleY < 0.8) {   // v6.1 lidded eye (smug/deadpan/proud): full dot under a heavy lid line
        const lid = exName === 'smug' ? -0.05 : 0.15;
        ctx.save(); ctx.beginPath(); ctx.ellipse(sx, sy, rr * 1.05, rr * 1.05, 0, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = C.pupil; ctx.fillRect(sx - rr * 2, sy - rr * 2, rr * 4, rr * 4);
        ctx.fillStyle = HC; ctx.fillRect(sx - rr * 2, sy + rr * lid, rr * 4, rr * 3); ctx.restore();
        ctx.beginPath(); ctx.moveTo(sx - rr * 1.5, sy + rr * (lid + 0.1)); ctx.lineTo(sx + rr * 1.5, sy + rr * (lid - 0.05));
        ctx.lineWidth = 0.055; ctx.lineCap = 'round'; ctx.strokeStyle = C.outline; ctx.stroke();
        continue;
      }
      // a D lying down — flat lid on top, round underneath, one
      // white glint. Shock opens it to a full round eye; squints (sq) flatten it. The eye looks a little toward where the head faces.
      const ex2 = sx, hh = Math.max(0.03, rr * 1.25 * (ery / erx) * sq);
      ctx.beginPath();
      if (exName === 'shocked' || exName === 'horrified' || exName === 'scared') ctx.ellipse(ex2, sy, rr * 1.05, rr * 1.15, 0, 0, Math.PI * 2);
      else { ctx.moveTo(ex2 - rr * 1.15, sy + hh * 0.35); ctx.lineTo(ex2 + rr * 1.15, sy + hh * 0.35); ctx.ellipse(ex2, sy + hh * 0.35, rr * 1.15, hh, 0, 0, Math.PI, true); ctx.closePath(); }
      ctx.fillStyle = C.pupil; ctx.fill();
      ctx.beginPath(); ctx.moveTo(ex2 - rr * 1.3, sy + hh * 0.35); ctx.lineTo(ex2 + rr * 1.3, sy + hh * 0.35 + 0.012); ctx.lineWidth = 0.045; ctx.lineCap = 'round'; ctx.strokeStyle = C.outline; ctx.stroke();
      disc(ctx, [ex2 + rr * 0.4, sy - hh * 0.05], Math.max(0.014, rr * 0.28), '#FFFFFF', 0);
      continue;
    }
    const cyc = D && eyeStyle === 'cyclops' ? 1.6 : 1;
    ctx.beginPath(); ctx.ellipse(ec[0], ec[1], erx * cyc, ery * cyc, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.eyes; ctx.fill(); ctx.lineWidth = CLEAN ? 0.045 : 0.07; ctx.strokeStyle = C.outline; ctx.stroke();
    // upper lid line (gives the eye a top weight)
    ctx.beginPath(); ctx.ellipse(ec[0], ec[1], erx * cyc, ery * cyc, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.lineWidth = CLEAN ? 0.06 : 0.1; ctx.strokeStyle = C.outline; ctx.stroke();
    if (D && eyeStyle === 'glasses') { ctx.beginPath(); ctx.arc(ec[0], ec[1], erx * 1.35, 0, Math.PI * 2); ctx.lineWidth = 0.05; ctx.strokeStyle = '#111'; ctx.stroke(); if (side > 0) { ctx.beginPath(); ctx.moveTo(-ec[0] + erx * 1.35, ec[1]); ctx.lineTo(ec[0] - erx * 1.35, ec[1]); ctx.stroke(); } }
    if (D && eyeStyle === 'sleepy') { ctx.save(); ctx.beginPath(); ctx.ellipse(ec[0], ec[1], erx, ery, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = HC; ctx.fillRect(ec[0] - 0.4, ec[1] + ery * 0.1, 0.8, 0.5); ctx.restore(); }
    // lids for half-closed looks
    if (ex.eyeScaleY < 0.8) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(ec[0], ec[1], erx, ery, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = HC; ctx.fillRect(ec[0] - 0.4, ec[1] + ery * (exName === 'smug' ? -0.05 : 0.15), 0.8, 0.5);
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(ec[0] - erx, ec[1] + ery * (exName === 'smug' ? -0.05 : 0.15)); ctx.lineTo(ec[0] + erx, ec[1] + ery * (exName === 'smug' ? -0.05 : 0.15));
      ctx.lineWidth = 0.06; ctx.strokeStyle = C.outline; ctx.stroke();
    }
    const pr = 0.11 * ex.pupilScale * pose.pupil * (exName === 'shocked' || exName === 'horrified' ? 1.3 : 1);
    const px = ec[0] + pose.look[0] * 0.11 + ex.pupilOffsetX * 5;
    const py = ec[1] + pose.look[1] * 0.1 + ex.pupilOffsetY * 5 - (ex.eyeScaleY < 0.8 ? 0.05 : 0);
    if (STICKERS && (exName === 'excited' || exName === 'hyped')) {
      star(ctx, [px, py], 0.17, '#FBBF24', t * 2);
    } else if (STICKERS && exName === 'mindblow') {
      ctx.beginPath();
      for (let i = 0; i < 40; i++) { const a = i * 0.45 + t * 10, r = i * 0.005; ctx.lineTo(ec[0] + Math.cos(a) * r, ec[1] + Math.sin(a) * r); }
      ctx.lineWidth = 0.035; ctx.strokeStyle = C.outline; ctx.stroke();
    } else {
      const cy = D && eyeStyle === 'cyclops' ? 1.5 : 1;
      disc(ctx, [px, py], Math.max(0.035, pr * cy), C.pupil, 0);
      if (!CLEAN) { disc(ctx, [px + pr * 0.38 * cy, py + pr * 0.38 * cy], pr * 0.3 * cy, '#FFFFFF', 0);
      disc(ctx, [px - pr * 0.35 * cy, py - pr * 0.4 * cy], pr * 0.13 * cy, '#FFFFFF', 0); }
    }
  }
  if (PAPER && D?.monocle) {   // v6.1 monocle on the facing-side eye + chain — in every expression
    const lk = exName === 'laughing' ? 0 : 1;   // closed laughing eye: the monocle stays on the eye socket
    const mx = 0.33 * (R / FIG.headR) + pose.look[0] * 0.09 * lk, mey = eyeY + pose.look[1] * 0.08 * lk;
    ctx.beginPath(); ctx.arc(mx, mey, 0.17, 0, Math.PI * 2); ctx.fillStyle = 'rgba(220,235,245,0.35)'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#C9A227'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx + 0.12, mey - 0.12); ctx.quadraticCurveTo(mx + 0.3, mey - 0.5, mx + 0.18, -R * 0.95); ctx.lineWidth = 0.018; ctx.stroke();
  }
  if (D?.spectacles || D?.pinceNez) {   // v6.3 tiny round gold spectacles / rimless pince-nez on the nose (stay in every expression)
    const kx = R / FIG.headR, lk = exName === 'laughing' ? 0 : 1, py = eyeY + pose.look[1] * 0.08 * lk - (D.pinceNez ? 0.06 : 0), px = pose.look[0] * 0.09 * lk;
    const rr = D.pinceNez ? 0.12 : 0.14, col = D.pinceNez ? '#9AA3AD' : '#C9A227';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 0.33 * kx + px, py, rr, 0, Math.PI * 2); ctx.fillStyle = 'rgba(220,235,245,0.3)'; ctx.fill(); ctx.lineWidth = D.pinceNez ? 0.022 : 0.034; ctx.strokeStyle = col; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.33 * kx + rr + px, py); ctx.quadraticCurveTo(px, py + 0.06, 0.33 * kx - rr + px, py); ctx.lineWidth = 0.022; ctx.strokeStyle = col; ctx.stroke();
    if (D.pinceNez) { ctx.beginPath(); ctx.moveTo(0.33 * kx + rr + px, py); ctx.quadraticCurveTo(R * 0.85, -R * 0.4, R * 0.7, -R * 0.85); ctx.lineWidth = 0.012; ctx.strokeStyle = '#1F1A17'; ctx.stroke(); }
  }
  if (D?.freckles) { ctx.fillStyle = '#B8693A'; for (const sd of [-1, 1]) for (const [x, y] of [[0.3, -0.12], [0.42, -0.08], [0.36, -0.2], [0.24, -0.22]]) { ctx.beginPath(); ctx.arc(sd * x * (R / FIG.headR), y, 0.018, 0, Math.PI * 2); ctx.fill(); } }
  if (D?.muttonchops) { const hc = D.hairColor ?? '#8A8A8A'; ctx.save(); headPath(ctx, D.head ?? 'round', R - OUT * 0.5); ctx.clip(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * R * 0.98, eyeY + 0.12); ctx.quadraticCurveTo(sd * R * 0.62, -R * 0.1, sd * R * 0.56, -R * 0.42); ctx.quadraticCurveTo(sd * R * 0.8, -R * 0.62, sd * R * 1.05, -R * 0.2); ctx.closePath(); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = shade(hc, -0.4); ctx.stroke(); } ctx.restore(); }
  if (D?.goggles) { const kx = R / FIG.headR; for (const sd of [-1, 1]) { disc(ctx, [sd * 0.3 * kx, R * 0.62], 0.13, D.goggles, 0.03); disc(ctx, [sd * 0.3 * kx, R * 0.62], 0.08, '#9EC5D8', 0.0); } ctx.beginPath(); ctx.moveTo(-R, R * 0.6); ctx.lineTo(R, R * 0.6); ctx.lineWidth = 0.04; ctx.strokeStyle = '#2A1A10'; ctx.stroke(); }
  if (PAPER && D?.scar) {   // v6.1 stitched scar on the forehead
    const kx = R / FIG.headR;   // stitched scar on the cheek under the far eye (never under a hat)
    ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-0.6 * kx, -0.02); ctx.lineTo(-0.42 * kx, -0.3); ctx.stroke();
    for (let k = 0; k < 3; k++) { const y0 = -0.06 - k * 0.09, x0 = -0.58 * kx + k * 0.06; ctx.beginPath(); ctx.moveTo(x0 - 0.045, y0 - 0.02); ctx.lineTo(x0 + 0.045, y0 + 0.02); ctx.stroke(); }
  }
  // brows
  const browStyle: Record<string, [number, number]> = { // [inner dy, outer dy]
    neutral: [0, 0], shocked: [0.12, 0.12], excited: [0.1, 0.06], confused: [-0.06, 0.1], scared: [0.08, -0.04],
    smug: [-0.03, 0.06], deadpan: [-0.02, -0.02], thinking: [-0.07, 0.02], laughing: [0.06, 0.06], panic: [0.1, -0.06],
    proud: [-0.02, 0.06], embarrassed: [0.07, -0.03], horrified: [0.14, 0.02], hyped: [0.1, 0.1], mindblow: [0.12, 0.12],
    angry: [-0.17, 0.1], sad: [0.13, -0.05],
  };
  const tkm = pose.talk?.mood;
  const [bi, bo] = pose.face?.brows ? pose.face.brows : tkm === 'angry' ? [-0.17, 0.1] : tkm === 'shout' ? [0.1, 0.12] : tkm === 'laugh' ? [0.07, 0.09] : (browStyle[exName] ?? [0, 0]);
  for (const side of (TURN > 0.62 ? [1] : [-1, 1])) {
    const by = eyeY + ery + 0.1 + ex.browOffsetY * 2;
    const extra = exName === 'confused' && side > 0 ? 0.08 : 0;
    const wav = exName === 'scared' || exName === 'panic' ? 0.03 : 0;
    ctx.beginPath(); ctx.moveTo(side * 0.13, by + bi + extra);
    ctx.quadraticCurveTo(side * 0.32, by + (bi + bo) / 2 + 0.05 + extra + wav, side * 0.5, by + bo + extra);
    ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.strokeStyle = C.outline; ctx.stroke();
  }
  // v6.1 beard drawn BEFORE the mouth, so every mouth shape stays visible on top of it
  if (D?.beard) { const hc0 = D.hairColor ?? '#3F2A1A'; ctx.save(); headPath(ctx, D.head ?? 'round', R - OUT * 0.5); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, -R * 0.62, R * 0.95, R * 0.5, 0, 0, Math.PI * 2); ctx.fillStyle = hc0; ctx.fill(); ctx.restore(); }
  // mouth
  const my = -0.4 * (R / FIG.headR);
  const mStyle = D?.mouth ?? 'normal';
  if (D && mStyle === 'beak') { ctx.beginPath(); ctx.moveTo(-0.14, my + 0.08); ctx.lineTo(0.14, my + 0.08); ctx.lineTo(0, my - 0.14); ctx.closePath(); ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = C.outline; ctx.stroke(); }
  if (D && mStyle === 'snout') { ctx.beginPath(); ctx.ellipse(0, my + 0.04, 0.2, 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = shade(C.body, 0.35); ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = C.outline; ctx.stroke(); disc(ctx, [0, my + 0.09], 0.05, '#111', 0); }
  if (D && mStyle === 'grille') { roundRect(ctx, -0.2, my - 0.08, 0.4, 0.14, 0.03); ctx.fillStyle = '#1F2937'; ctx.fill(); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 0.02; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.07, my - 0.06); ctx.lineTo(k * 0.07, my + 0.04); ctx.stroke(); } }
  if (D && mStyle === 'fangs') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.1, my - 0.02); ctx.lineTo(sd * 0.05, my - 0.02); ctx.lineTo(sd * 0.075, my - 0.13); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = C.outline; ctx.stroke(); } }
  const skipMouth = D && (mStyle === 'beak' || mStyle === 'grille' || mStyle === 'none');
  ctx.lineWidth = 0.07; ctx.strokeStyle = C.outline; ctx.lineCap = 'round';
  const mouthFill = (fn: () => void) => { ctx.beginPath(); fn(); ctx.fillStyle = '#1F0A2E'; ctx.fill(); ctx.stroke(); };
  const tkOn = !!pose.talk; // stays on for the whole speech window: no flip back to the idle mouth between syllables
  if (!skipMouth && tkOn) { // v4.11 talking mouth: shape by mood, opening follows the syllables
    const { open, mood } = pose.talk!;
    const cfg = mood === 'angry' ? { w: 0.27, endY: my - 0.03, topMid: my + 0.05, drop: 0.05 + 0.2 * open, teeth: open > 0.2, tongue: 0.4 }
      : mood === 'laugh' ? { w: 0.31, endY: my + 0.11, topMid: my - 0.01, drop: 0.06 + 0.3 * open, teeth: true, tongue: 0.5 }
      : mood === 'shout' ? { w: 0.22, endY: my, topMid: my + 0.04, drop: 0.07 + 0.32 * open, teeth: open > 0.3, tongue: 0.5 }
      : { w: 0.16 + 0.03 * open, endY: my + 0.02, topMid: my + 0.01, drop: 0.03 + 0.22 * open, teeth: false, tongue: 0.6 };
    const { w, endY, topMid, drop } = cfg;
    const botMid = topMid - drop;
    const path = () => { ctx.beginPath(); ctx.moveTo(-w, endY); ctx.quadraticCurveTo(0, 2 * topMid - endY, w, endY); ctx.quadraticCurveTo(0, 2 * botMid - endY, -w, endY); ctx.closePath(); };
    path(); ctx.fillStyle = '#1F0A2E'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (cfg.teeth) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, topMid - 0.07, w * 2, 0.07 + (endY - topMid > 0 ? 0 : 0.02)); }
    if (open > cfg.tongue * 0.5) disc(ctx, [0.02, botMid + 0.02], Math.min(0.14, w * 0.5), '#F472B6', 0);
    ctx.restore();
    path(); ctx.stroke();
  }
  if (!skipMouth && !tkOn) switch (ex.mouthType) {
    case 'shock': case 'horror': case 'scream': {
      const w = ex.mouthType === 'scream' ? 0.24 : 0.15, h = ex.mouthType === 'scream' ? 0.22 : 0.19;
      mouthFill(() => ctx.ellipse(0, my, w, h, 0, 0, Math.PI * 2));
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, my, w, h, 0, 0, Math.PI * 2); ctx.clip();
      disc(ctx, [0, my - h], w * 0.7, '#F472B6', 0); ctx.restore();
      if (ex.mouthType === 'horror') { ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.7, my + h * 0.45, w * 1.4, 0.06); }
      break;
    }
    case 'excited': case 'laugh': case 'grin': {
      mouthFill(() => { ctx.moveTo(-0.32, my + 0.08); ctx.quadraticCurveTo(0, my - 0.42, 0.32, my + 0.08); ctx.closePath(); });
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-0.28, my + 0.06); ctx.lineTo(0.28, my + 0.06); ctx.lineTo(0.22, my - 0.02); ctx.lineTo(-0.22, my - 0.02); ctx.fill();
      if (PAPER) { ctx.strokeStyle = '#9CA3AF'; ctx.lineWidth = 0.014; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 0.07, my + 0.06); ctx.lineTo(k * 0.065, my - 0.02); ctx.stroke(); } ctx.strokeStyle = C.outline; ctx.lineWidth = 0.07; }
      if (ex.mouthType !== 'grin') { ctx.save(); ctx.beginPath(); ctx.moveTo(-0.32, my + 0.08); ctx.quadraticCurveTo(0, my - 0.42, 0.32, my + 0.08); ctx.clip(); disc(ctx, [0.04, my - 0.22], 0.13, '#F472B6', 0); ctx.restore(); }
      break;
    }
    case 'smirk':
      if (PAPER) {   // v6.1 ref9/ref10 sly toothy grin: lopsided, a full row of teeth
        const pth = () => { ctx.beginPath(); ctx.moveTo(-0.26, my + 0.02); ctx.quadraticCurveTo(0.0, my - 0.06, 0.3, my + 0.14); ctx.quadraticCurveTo(0.08, my - 0.24, -0.26, my + 0.02); ctx.closePath(); };
        pth(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.save(); pth(); ctx.clip(); ctx.strokeStyle = '#9CA3AF'; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(-0.26, my - 0.05); ctx.quadraticCurveTo(0.05, my - 0.1, 0.3, my + 0.04); ctx.stroke();
        for (let k = -3; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 0.065, my + 0.1); ctx.lineTo(k * 0.065 + 0.01, my - 0.2); ctx.stroke(); } ctx.restore();
        pth(); ctx.lineWidth = 0.05; ctx.strokeStyle = C.outline; ctx.stroke(); break;
      }
      ctx.beginPath(); ctx.moveTo(-0.2, my - 0.02); ctx.quadraticCurveTo(0.05, my - 0.06, 0.24, my + 0.1); ctx.stroke(); break;
    case 'deadpan':
      ctx.beginPath(); ctx.moveTo(-0.18, my); ctx.lineTo(0.18, my); ctx.stroke(); break;
    case 'frown':   // angry: tight down-turned mouth
      ctx.beginPath(); ctx.moveTo(-0.22, my - 0.07); ctx.quadraticCurveTo(0, my + 0.1, 0.22, my - 0.07); ctx.stroke(); break;
    case 'sad':
      ctx.beginPath(); ctx.moveTo(-0.17, my - 0.06); ctx.quadraticCurveTo(0, my + 0.07, 0.17, my - 0.06); ctx.stroke(); break;
    case 'scared': case 'nervous': {
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) { const x = -0.24 + i * 0.06; const y = my + (i % 2 ? 0.035 : -0.035); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); break;
    }
    case 'squiggle': {
      ctx.beginPath(); ctx.moveTo(-0.2, my); ctx.bezierCurveTo(-0.1, my + 0.1, 0.0, my - 0.1, 0.2, my + 0.03); ctx.stroke(); break;
    }
    case 'thinking':
      ctx.beginPath(); ctx.moveTo(-0.12, my - 0.02); ctx.quadraticCurveTo(0.05, my - 0.02, 0.14, my + 0.06); ctx.stroke(); break;
    default:
      ctx.beginPath(); ctx.moveTo(-0.22, my + 0.04); ctx.quadraticCurveTo(0, my - 0.12, 0.22, my + 0.04); ctx.stroke();
  }
  if (D?.cheeks) for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(side * 0.5 * (R / FIG.headR), -0.2, 0.1, 0.055, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(244,114,182,0.5)'; ctx.fill(); }
  if (ex.blush || pose.fx.includes('blush')) {
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(side * 0.52, -0.22, 0.13, 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(236,72,153,0.75)'; ctx.fill(); }
  }
  if (outfit === 'viking') { // nose guard over the face
    roundRect(ctx, -0.06, eyeY - 0.12, 0.12, R * 0.3 + 0.18, 0.04); ctx.fillStyle = '#9CA3AF'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
  }
  if (outfit === 'labcoat-goggles') { // v2.6: science-tech goggles — graphite visor frame, cyan lenses, strap only at the sides
    const lx = 0.33, lw = 0.29, lh = 0.26, fw = lx + lw + 0.08, fh = lh + 0.08;
    ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * fw, eyeY + 0.02); ctx.lineTo(sd * R * 0.99, eyeY + 0.04); ctx.lineWidth = 0.12; ctx.strokeStyle = '#1F2937'; ctx.stroke(); }
    ctx.beginPath();
    (ctx as any).roundRect(-fw, eyeY - fh, fw * 2, fh * 2, 0.2);
    for (const sd of [-1, 1]) (ctx as any).roundRect(sd * lx - lw, eyeY - lh, lw * 2, lh * 2, 0.12);
    ctx.fillStyle = '#3F4A5A'; (ctx as any).fill('evenodd'); ctx.lineWidth = 0.05; ctx.strokeStyle = '#0B0F14'; ctx.stroke();
    for (const sd of [-1, 1]) {
      ctx.beginPath(); (ctx as any).roundRect(sd * lx - lw, eyeY - lh, lw * 2, lh * 2, 0.12);
      ctx.fillStyle = 'rgba(103,232,249,0.2)'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#22D3EE'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sd * lx - lw * 0.6, eyeY + lh * 0.55); ctx.lineTo(sd * lx - lw * 0.1, eyeY + lh * 0.55); ctx.lineWidth = 0.03; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-fw + 0.08, eyeY + fh - 0.035); ctx.lineTo(fw - 0.08, eyeY + fh - 0.035); ctx.lineWidth = 0.025; ctx.strokeStyle = '#64748B'; ctx.stroke();
    disc(ctx, [fw - 0.1, eyeY + fh - 0.1], 0.035, '#67E8F9', 0.012);
    ctx.beginPath(); ctx.arc(fw - 0.1, eyeY + fh - 0.1, 0.07, 0, Math.PI * 2); ctx.fillStyle = 'rgba(103,232,249,0.25)'; ctx.fill();
  }
  if (outfit === 'labcoat-blindfold') { // v2.4: dark cloth band over the eyes, knot tails at the back
    ctx.beginPath(); ctx.moveTo(-R * 1.0, eyeY + 0.2); ctx.quadraticCurveTo(0, eyeY + 0.28, R * 1.0, eyeY + 0.2); ctx.lineTo(R * 1.0, eyeY - 0.22); ctx.quadraticCurveTo(0, eyeY - 0.3, -R * 1.0, eyeY - 0.22); ctx.closePath();
    ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 0.06; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-R * 0.9, eyeY + 0.08); ctx.quadraticCurveTo(0, eyeY + 0.14, R * 0.9, eyeY + 0.08); ctx.lineWidth = 0.03; ctx.strokeStyle = '#334155'; ctx.stroke();
    for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(-R * 0.98, eyeY); ctx.quadraticCurveTo(-R * 1.25, eyeY - 0.2 - k * 0.15, -R * 1.18 - k * 0.12, eyeY - 0.5 - k * 0.1); ctx.lineWidth = 0.1; ctx.strokeStyle = '#1E293B'; ctx.stroke(); }
  }
  if (outfit === 'sunglasses') {
    ctx.fillStyle = '#0b0b0f';
    for (const side of [-1, 1]) { roundRect(ctx, side * 0.33 - 0.25, eyeY - 0.15, 0.5, 0.3, 0.1); ctx.fill(); }
    ctx.fillRect(-0.1, eyeY + 0.05, 0.2, 0.05);
  }
  if (D?.mustache || D?.beard) {
    const hc = D.hairColor ?? '#3F2A1A';
    if (D.walrus) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -R * 0.1); ctx.quadraticCurveTo(sd * R * 0.42, -R * 0.08, sd * R * 0.5, -R * 0.45); ctx.quadraticCurveTo(sd * R * 0.3, -R * 0.32, 0, -R * 0.3); ctx.closePath(); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = C.outline; ctx.stroke(); }
    else if (D.pencil) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * R * 0.16, -R * 0.17, R * 0.15, R * 0.035, sd * -0.12, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); }
    else for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * R * 0.17, -R * 0.2, R * 0.2, R * 0.09, sd * -0.25, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = C.outline; ctx.stroke(); }
  }
  ctx.restore(); } // face
  }   // old head
  if (!BACK) moodHead(ctx, moodOf(pose), R, t);
  ctx.restore(); // head
  if (!BACK) moodWorld(ctx, moodOf(pose), headC, R * HK, t);
  armPts.forEach((pts, i) => { if (nearFace[i]) drawArm(ctx, pts, i, t); });

  // v6.1 paper sandwich: the 'hands' layer (drawn in front of a held 3D prop) keeps only the hands
  if (ONLY_HANDS) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW * res, CH * res); ctx.restore(); }
  // ── hands (after head so they can cover the face)
  hands.forEach((hd, i) => {
    const big = pose.fx.includes('pointcam') && i === 1;
    if (big) { disc(ctx, hd, 0.17, C.body); disc(ctx, [hd[0] + 0.02, hd[1] + 0.02], 0.08, C.bodyDark, 0.02); disc(ctx, [hd[0] - 0.05, hd[1] + 0.06], 0.035, shade(C.body, 0.35), 0); return; }
    const mode = (i === 1 ? pose.handR : pose.handL) ?? 'open';
    HANDC = D && D.headColor && D.skinHands !== false ? D.headColor : '';
    if (NEW) {
      const f = forearms[i], l = Math.hypot(f[0], f[1]) || 1, c: V = [hd[0] - (f[0] / l) * 0.15, hd[1] - (f[1] / l) * 0.15];   // the wrist
      if (D?.watch && i === 0) { disc(ctx, c, 0.1, D.watch === true ? '#3A2A22' : D.watch, 0.022); disc(ctx, c, 0.064, '#F4F1E6', 0.016); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + 0.045); ctx.lineWidth = 0.01; ctx.strokeStyle = '#1F1A17'; ctx.stroke(); }
      if (D?.bracelet && i === 1) { ctx.beginPath(); ctx.arc(c[0], c[1], 0.07, 0, Math.PI * 2); ctx.lineWidth = 0.022; ctx.strokeStyle = D.bracelet === true ? '#E8C14A' : D.bracelet; ctx.stroke(); }
      TF.hand(ctx, hd, forearms[i], mode); return;
    }
    if (TR) { drawMitten(ctx, hd, forearms[i], LIMB_INK, mode, false); return; }   // pure black arms end in small black hands (no white balls)
    if (TR && mode !== 'point') { disc(ctx, hd, 0.1, '#F8F7F2', 0.025); return; }   // ref: small round white hands
    if (CLEAN && PAPER) { drawMitten(ctx, hd, forearms[i], D?.gloves || !CAST ? '#F8F7F2' : (HANDC || (nearFace[i] ? shade(C.body, 0.28) : C.body)), mode, !!D?.gloves || !CAST); return; }
    if (CLEAN) { disc(ctx, hd, nearFace[i] ? 0.1 : 0.08, HANDC || (nearFace[i] ? shade(C.body, 0.28) : C.body), nearFace[i] ? OUT * 1.6 : OUT); return; }
    drawHand(ctx, hd, forearms[i], mode);
  });

  if (ONLY_HANDS) return;
  // ── held items (right hand = facing side)
  const hR = hands[1];
  if (pose.held === 'magnifier') {
    const c: V = [hR[0] + 0.32, hR[1] + 0.32];
    limbStroke(ctx, [hR, [c[0] - 0.18, c[1] - 0.18]], 0.09, '#78350F');
    ctx.beginPath(); ctx.arc(c[0], c[1], 0.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(186,230,253,0.92)'; ctx.fill();
    ctx.lineWidth = 0.09; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.arc(c[0] - 0.08, c[1] + 0.08, 0.15, Math.PI * 0.6, Math.PI * 0.95); ctx.lineWidth = 0.04; ctx.strokeStyle = '#fff'; ctx.stroke();
  } else if (pose.held === 'letter') {
    ctx.save(); ctx.translate(hR[0] + 0.1, hR[1] + 0.05); ctx.rotate(0.2);
    roundRect(ctx, -0.25, -0.16, 0.5, 0.32, 0.03); ctx.fillStyle = '#FEF3C7'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.25, 0.16); ctx.lineTo(0, -0.02); ctx.lineTo(0.25, 0.16); ctx.stroke();
    disc(ctx, [0, -0.02], 0.05, '#DC2626', 0.015); ctx.restore();
  } else if (pose.held === 'phone') {
    ctx.save(); ctx.translate(hR[0] - 0.02, hR[1] + 0.12); ctx.rotate(0.15);
    roundRect(ctx, -0.12, -0.2, 0.24, 0.4, 0.05); ctx.fillStyle = '#111827'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#000'; ctx.stroke();
    roundRect(ctx, -0.095, -0.16, 0.19, 0.32, 0.03); ctx.fillStyle = '#7DD3FC'; ctx.fill();
    ctx.fillStyle = '#F472B6'; ctx.fillRect(-0.07, 0.04 - ((t * 0.4) % 0.2), 0.14, 0.05); ctx.fillStyle = '#FDE047'; ctx.fillRect(-0.07, -0.06 - ((t * 0.4) % 0.2), 0.14, 0.05);
    ctx.restore();
  } else if (pose.held === 'clipboard') {
    ctx.save(); ctx.translate(hR[0] + 0.05, hR[1] + 0.18); ctx.rotate(-0.1);
    roundRect(ctx, -0.22, -0.3, 0.44, 0.6, 0.04); ctx.fillStyle = '#92400E'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(-0.17, -0.24, 0.34, 0.46);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 0.025; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.12, 0.12 - i * 0.1); ctx.lineTo(0.12, 0.12 - i * 0.1); ctx.stroke(); }
    ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.1, -0.12); ctx.lineTo(0.08, 0.06); ctx.moveTo(0.08, -0.12); ctx.lineTo(-0.1, 0.06); ctx.stroke();
    roundRect(ctx, -0.08, 0.26, 0.16, 0.08, 0.02); ctx.fillStyle = '#9CA3AF'; ctx.fill();
    ctx.restore();
  } else if (pose.held === 'megaphone') {
    ctx.save(); ctx.translate(hR[0], hR[1] + 0.05); ctx.rotate(0.35);
    ctx.beginPath(); ctx.moveTo(0, -0.08); ctx.lineTo(0.55, -0.24); ctx.lineTo(0.55, 0.24); ctx.lineTo(0, 0.08); ctx.closePath();
    ctx.fillStyle = '#F97316'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.55, 0, 0.06, 0.24, 0, 0, Math.PI * 2); ctx.fillStyle = '#FDBA74'; ctx.fill(); ctx.stroke();
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(0.6, 0, 0.12 + i * 0.13 + ((t * 2) % 0.13), -0.6, 0.6); ctx.lineWidth = 0.035; ctx.strokeStyle = '#FDE047'; ctx.stroke(); }
    ctx.restore();
  } else if (pose.held === 'crystal') {
    ctx.save(); ctx.translate(hR[0] + 0.02, hR[1] + 0.3); ctx.rotate(0.1);
    ctx.beginPath(); ctx.moveTo(0, 0.32); ctx.lineTo(0.13, 0.16); ctx.lineTo(0.13, -0.16); ctx.lineTo(0, -0.3); ctx.lineTo(-0.13, -0.16); ctx.lineTo(-0.13, 0.16); ctx.closePath();
    ctx.fillStyle = 'rgba(186,230,253,0.9)'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#0C4A6E'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.06, 0.18); ctx.lineTo(-0.06, -0.12); ctx.lineWidth = 0.03; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    star(ctx, [0.12, 0.3], 0.07 + 0.03 * Math.sin(t * 8), '#FEF9C3', t * 3);
    ctx.restore();
  } else if (pose.held === 'crate') {
    const c: V = [(hands[0][0] + hands[1][0]) / 2 + 0.05, (hands[0][1] + hands[1][1]) / 2];
    ctx.save(); ctx.translate(c[0], c[1]);
    roundRect(ctx, -0.32, -0.24, 0.64, 0.48, 0.04); ctx.fillStyle = '#A16207'; ctx.fill(); ctx.lineWidth = 0.045; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.strokeStyle = '#713F12'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.32, 0); ctx.lineTo(0.32, 0); ctx.moveTo(-0.32, -0.24); ctx.lineTo(0.32, 0.24); ctx.stroke();
    text(ctx, 'AMMO', [0, 0.1], 0.11, '#FDE68A');
    ctx.restore();
  } else if (pose.held === 'parcel') { // v6.2 brown-paper parcel, red string cross, a stamp corner (mailbank)
    const c: V = [(hands[0][0] + hands[1][0]) / 2 + 0.05, (hands[0][1] + hands[1][1]) / 2];
    ctx.save(); ctx.translate(c[0], c[1]);
    roundRect(ctx, -0.3, -0.2, 0.6, 0.4, 0.03); ctx.fillStyle = '#B98A55'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.strokeStyle = '#C8161D'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.3, 0.02); ctx.lineTo(0.3, 0.02); ctx.moveTo(0.02, -0.2); ctx.lineTo(0.02, 0.2); ctx.stroke();
    ctx.fillStyle = '#F4EEDC'; ctx.fillRect(0.14, 0.07, 0.11, 0.09); ctx.fillStyle = '#2F6E6A'; ctx.fillRect(0.16, 0.09, 0.07, 0.05);
    ctx.restore();
  } else if (pose.held === 'pen') {
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.6);
    roundRect(ctx, -0.02, -0.04, 0.04, 0.3, 0.015); ctx.fillStyle = '#1F2937'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#D4A72C'; ctx.fillRect(-0.02, 0.2, 0.04, 0.04);
    ctx.restore();
  } else if (pose.held === 'stamp') {
    ctx.save(); ctx.translate(hR[0] + 0.04, hR[1] + 0.06); ctx.rotate(0.2);
    ctx.fillStyle = '#F4EEDC'; ctx.fillRect(-0.08, -0.1, 0.16, 0.2); ctx.lineWidth = 0.015; ctx.strokeStyle = '#000'; ctx.strokeRect(-0.08, -0.1, 0.16, 0.2);
    ctx.fillStyle = '#2F6E6A'; ctx.fillRect(-0.055, -0.07, 0.11, 0.14);
    ctx.restore();
  } else if (pose.held === 'bill') { // long cream bill hanging from both fists, unrolls with pose.drip, lines + a big red total
    const c: V = [(hands[0][0] + hands[1][0]) / 2, (hands[0][1] + hands[1][1]) / 2];
    const len = 0.25 + (pose.drip ?? 0) * Math.max(0.2, c[1] - 0.05);
    ctx.save(); ctx.translate(c[0], c[1]);
    ctx.fillStyle = '#F2E8CF'; ctx.fillRect(-0.2, -len, 0.4, len + 0.04); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.strokeRect(-0.2, -len, 0.4, len + 0.04);
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 0.018; for (let y = -0.08; y > -len + 0.12; y -= 0.09) { ctx.beginPath(); ctx.moveTo(-0.14, y); ctx.lineTo(0.06, y); ctx.moveTo(0.09, y); ctx.lineTo(0.14, y); ctx.stroke(); }
    if ((pose.drip ?? 0) > 0.85) text(ctx, '$$$$', [0, -len + 0.07], 0.09, '#B91C1C');
    ctx.beginPath(); ctx.ellipse(0, -len, 0.21, 0.045, 0, 0, Math.PI * 2); ctx.fillStyle = '#E6D9B8'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'shell') {
    const c: V = [(hands[0][0] + hands[1][0]) / 2 + 0.05, (hands[0][1] + hands[1][1]) / 2];
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(-0.5);
    roundRect(ctx, -0.1, -0.32, 0.2, 0.46, 0.03); ctx.fillStyle = '#CA8A04'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.1, 0.14); ctx.quadraticCurveTo(0, 0.42, 0.1, 0.14); ctx.closePath(); ctx.fillStyle = '#6B7280'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'map') {
    const c: V = [(hands[0][0] + hands[1][0]) / 2, (hands[0][1] + hands[1][1]) / 2 + 0.1];
    ctx.save(); ctx.translate(c[0], c[1]);
    roundRect(ctx, -0.42, -0.26, 0.84, 0.52, 0.03); ctx.fillStyle = '#FDE7B0'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#78350F'; ctx.stroke();
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.3, -0.1); ctx.bezierCurveTo(-0.1, 0.15, 0.05, -0.2, 0.3, 0.1); ctx.stroke();
    ctx.setLineDash([0.04, 0.03]); ctx.beginPath(); ctx.moveTo(-0.25, 0.15); ctx.lineTo(0.25, -0.15); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  } else if (pose.held === 'ruler') { // v4.3 giant yellow measuring ruler, continues the forearm line
    const fa = forearms[1]; const L0 = Math.hypot(fa[0], fa[1]) || 1; const ang = Math.atan2(fa[1] / L0, fa[0] / L0);
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(ang);
    roundRect(ctx, -0.25, -0.07, 1.9, 0.14, 0.02); ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i <= 18; i++) { const x = -0.2 + i * 0.1; ctx.moveTo(x, 0.07); ctx.lineTo(x, i % 5 === 0 ? -0.03 : 0.025); } ctx.lineWidth = 0.018; ctx.stroke();
    ctx.fillStyle = '#B45309'; ctx.fillRect(1.6, -0.07, 0.05, 0.14);
    ctx.restore();
  } else if (pose.held === 'sack') { // coin sack hanging from the fist
    const c: V = [hR[0] + 0.02, hR[1] - 0.38];
    ctx.beginPath(); ctx.moveTo(c[0] - 0.08, c[1] + 0.3); ctx.quadraticCurveTo(c[0] - 0.42, c[1] + 0.1, c[0] - 0.3, c[1] - 0.22); ctx.quadraticCurveTo(c[0], c[1] - 0.36, c[0] + 0.3, c[1] - 0.22); ctx.quadraticCurveTo(c[0] + 0.42, c[1] + 0.1, c[0] + 0.08, c[1] + 0.3); ctx.closePath();
    ctx.fillStyle = '#A97C50'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    roundRect(ctx, c[0] - 0.11, c[1] + 0.27, 0.22, 0.07, 0.03); ctx.fillStyle = '#7C2D12'; ctx.fill(); ctx.stroke();
    disc(ctx, [c[0] + 0.02, c[1] - 0.06], 0.1, '#EAB308', 0.03); ctx.beginPath(); ctx.arc(c[0] + 0.02, c[1] - 0.06, 0.055, 0, Math.PI * 2); ctx.lineWidth = 0.02; ctx.strokeStyle = '#92400E'; ctx.stroke();
  } else if (pose.held === 'bread') { // baguette
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(0.9);
    ctx.beginPath(); ctx.ellipse(0.25, 0, 0.55, 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#D69A4E'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const x = -0.1 + i * 0.22; ctx.moveTo(x, 0.06); ctx.lineTo(x + 0.1, -0.06); } ctx.lineWidth = 0.025; ctx.strokeStyle = '#8A5A22'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'spoon') { // v4.15 long halo-halo spoon with a bit of ube on it
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(0.5);
    roundRect(ctx, -0.03, -0.05, 0.06, 0.6, 0.03); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.6, 0.07, 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.62, 0.05, 0.06, 0, 0, Math.PI * 2); ctx.fillStyle = '#9D4EDD'; ctx.fill();
    ctx.restore();
  } else if (pose.held === 'milk') { // evaporated milk can, tipped (pour stream when the arm is forward)
    ctx.save(); ctx.translate(hR[0] + 0.08, hR[1] + 0.1); ctx.rotate(-0.9);
    roundRect(ctx, -0.13, -0.17, 0.26, 0.34, 0.03); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#2563EB'; ctx.fillRect(-0.13, -0.06, 0.26, 0.12); ctx.fillStyle = '#DC2626'; ctx.fillRect(-0.13, -0.02, 0.26, 0.04);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(hR[0] + 0.25, hR[1] + 0.05); ctx.quadraticCurveTo(hR[0] + 0.34, hR[1] - 0.25, hR[0] + 0.33, hR[1] - 0.7); ctx.lineWidth = 0.05; ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFDF5'; ctx.stroke();
  } else if (pose.held === 'langka' || pose.held === 'ube' || pose.held === 'flan' || pose.held === 'pinipig') { // v4.15 halo-halo toppings in a small dish
    ctx.save(); ctx.translate(hR[0] + 0.06, hR[1] + 0.12);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.26, 0.08, 0, 0, Math.PI); ctx.lineTo(-0.26, 0); ctx.fillStyle = '#F1F5F9'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    if (pose.held === 'langka') for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-0.15 + i * 0.1, 0.06, 0.05, 0.09, 0.3 * (i - 1.5), 0, Math.PI * 2); ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.lineWidth = 0.02; ctx.stroke(); }
    if (pose.held === 'ube') { ctx.beginPath(); ctx.arc(0, 0.07, 0.15, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#7E22CE'; ctx.fill(); ctx.lineWidth = 0.025; ctx.stroke(); }
    if (pose.held === 'flan') { roundRect(ctx, -0.17, 0.0, 0.34, 0.14, 0.03); ctx.fillStyle = '#FCD34D'; ctx.fill(); ctx.lineWidth = 0.025; ctx.stroke(); ctx.fillStyle = '#92400E'; ctx.fillRect(-0.16, 0.1, 0.32, 0.035); }
    if (pose.held === 'pinipig') for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(-0.18 + (i % 5) * 0.09, 0.04 + Math.floor(i / 5) * 0.05, 0.035, 0.02, i, 0, Math.PI * 2); ctx.fillStyle = '#84CC16'; ctx.fill(); }
    ctx.restore();
  } else if (pose.held === 'peso' || pose.held === 'bente') { // v4.15 Philippine peso bills: a fan (1000 blue, 500 yellow, 20 orange) or one crisp 20 with a shine
    const set: [string, string, string, number][] = pose.held === 'peso' ? [['#60A5FA', '#1E3A8A', '1000', -0.3], ['#FDE047', '#854D0E', '500', -0.05], ['#FB923C', '#7C2D12', '20', 0.2]] : [['#FB923C', '#7C2D12', '20', 0.1]];
    set.forEach(([fill, ink, val, rot], k) => {
      ctx.save(); ctx.translate(hR[0] + 0.05 + k * 0.05, hR[1] + 0.22 + k * 0.02); ctx.rotate(rot);
      roundRect(ctx, -0.3, -0.14, 0.6, 0.28, 0.02); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = ink; ctx.stroke();
      roundRect(ctx, -0.24, -0.09, 0.48, 0.18, 0.02); ctx.lineWidth = 0.015; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-0.1, 0, 0.065, 0.075, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
      text(ctx, val, [0.13, 0], val.length > 2 ? 0.1 : 0.13, '#FFFFFF', 0);
      ctx.restore();
    });
    if (pose.held === 'bente') { const s2 = 0.5 + 0.5 * Math.sin(t * 5); ctx.save(); ctx.translate(hR[0] + 0.3, hR[1] + 0.38); ctx.rotate(t); ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * s2})`; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.03 : 0.1 + 0.03 * s2, a = (i * Math.PI) / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (pose.held === 'receipt') { // v4.15 school receipt: TUITION PAID
    ctx.save(); ctx.translate(hR[0] + 0.12, hR[1] + 0.45); ctx.rotate(0.05); ctx.scale(1.6, 1.6);
    roundRect(ctx, -0.3, -0.42, 0.6, 0.84, 0.02); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    text(ctx, 'TUITION', [0, 0.25], 0.12, '#1E3A8A'); ctx.fillStyle = '#9CA3AF'; for (let i = 0; i < 3; i++) ctx.fillRect(-0.22, 0.08 - i * 0.08, 0.44, 0.025);
    ctx.save(); ctx.translate(0, -0.25); ctx.rotate(0.25); roundRect(ctx, -0.24, -0.08, 0.48, 0.16, 0.03); ctx.lineWidth = 0.035; ctx.strokeStyle = '#DC2626'; ctx.stroke(); ctx.restore();
    text(ctx, 'PAID', [0, -0.25], 0.13, '#DC2626', 0.25);
    ctx.restore();
  } else if (pose.held === 'diyaryo') { // v4.15 Tagalog tabloid
    ctx.save(); ctx.translate(hR[0] + 0.0, hR[1] + 0.1); ctx.rotate(0.04);
    roundRect(ctx, -0.42, -0.46, 0.84, 0.92, 0.02); ctx.fillStyle = '#F4F0E4'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    // v7: the Tagalog masthead only on the FB Pinoy route; YT (paper heads) gets a wordless masthead bar (pictograms/numbers only)
    if (PAPER_HEADS) { ctx.fillStyle = '#B91C1C'; ctx.fillRect(-0.34, 0.24, 0.68, 0.12); } else text(ctx, 'BALITA', [0, 0.3], 0.17, '#B91C1C');
    ctx.fillStyle = '#9CA3AF'; ctx.fillRect(-0.34, -0.05, 0.3, 0.3);
    ctx.fillStyle = '#6B7280'; for (let i = 0; i < 5; i++) ctx.fillRect(0.02, 0.18 - i * 0.07, 0.32, 0.025);
    for (let i = 0; i < 3; i++) ctx.fillRect(-0.34, -0.15 - i * 0.08, 0.68, 0.025);
    ctx.restore();
  } else if (pose.held === 'bills') { // v4.3 two dollar bills fanned in the hand
    for (const [k, rot] of [[0, -0.25], [1, 0.12]] as [number, number][]) {
      ctx.save(); ctx.translate(hR[0] + 0.05 + k * 0.06, hR[1] + 0.22); ctx.rotate(rot);
      roundRect(ctx, -0.28, -0.13, 0.56, 0.26, 0.02); ctx.fillStyle = '#9CC79A'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#1F4D2B'; ctx.stroke();
      roundRect(ctx, -0.22, -0.08, 0.44, 0.16, 0.02); ctx.strokeStyle = '#2F6B3E'; ctx.lineWidth = 0.015; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 0.06, 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = '#E6F2E2'; ctx.fill(); ctx.stroke();
      text(ctx, '1', [-0.17, 0], 0.12, '#1F4D2B', 0); text(ctx, '1', [0.17, 0], 0.12, '#1F4D2B', 0);
      ctx.restore();
    }
  } else if (pose.held === 'candy' || pose.held === 'goo') { // chocolate bar in a red wrapper; 'goo' = melted, dripping
    ctx.save(); ctx.translate(hR[0] + 0.05, hR[1] + 0.12); ctx.rotate(0.15);
    if (pose.held === 'candy') {
      roundRect(ctx, -0.3, -0.08, 0.6, 0.16, 0.03); ctx.fillStyle = '#B91C1C'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.fillStyle = '#FDE68A'; ctx.fillRect(-0.12, -0.05, 0.24, 0.1);
    } else {
      ctx.beginPath(); ctx.moveTo(-0.32, 0.04); ctx.quadraticCurveTo(-0.1, 0.14, 0.08, 0.06); ctx.quadraticCurveTo(0.3, 0.1, 0.34, 0.0);
      ctx.quadraticCurveTo(0.2, -0.06, 0.12, -0.08); ctx.lineTo(0.1, -0.3); ctx.quadraticCurveTo(0.06, -0.36, 0.02, -0.3); ctx.lineTo(0.0, -0.09);
      ctx.quadraticCurveTo(-0.12, -0.1, -0.18, -0.07); ctx.lineTo(-0.2, -0.2); ctx.quadraticCurveTo(-0.24, -0.25, -0.27, -0.2); ctx.lineTo(-0.28, -0.05); ctx.closePath();
      ctx.fillStyle = '#5B3416'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-0.12, 0.05, 0.08, 0.025, 0.2, 0, Math.PI * 2); ctx.fill();
      roundRect(ctx, -0.36, -0.04, 0.12, 0.12, 0.02); ctx.fillStyle = '#B91C1C'; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (pose.held === 'popcorn') { // paper bag of kernels
    ctx.save(); ctx.translate(hR[0] + 0.05, hR[1] + 0.25);
    ctx.beginPath(); ctx.moveTo(-0.2, -0.25); ctx.lineTo(0.2, -0.25); ctx.lineTo(0.24, 0.25); ctx.lineTo(-0.24, 0.25); ctx.closePath();
    ctx.fillStyle = '#D9B97A'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.strokeStyle = '#B91C1C'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.08, -0.25); ctx.lineTo(-0.06, 0.25); ctx.moveTo(0.08, -0.25); ctx.lineTo(0.07, 0.25); ctx.stroke();
    ctx.fillStyle = '#F5D76E'; for (const [x, y] of [[-0.12, 0.3], [0.0, 0.32], [0.12, 0.29], [-0.05, 0.36], [0.07, 0.36]]) { ctx.beginPath(); ctx.arc(x, y, 0.045, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  } else if (pose.held === 'hammer') {
    const fa = forearms[1]; const L0 = Math.hypot(fa[0], fa[1]) || 1; const ang = Math.atan2(fa[1] / L0, fa[0] / L0);
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(ang + Math.PI / 2);
    roundRect(ctx, -0.03, -0.1, 0.06, 0.55, 0.02); ctx.fillStyle = '#92400E'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    roundRect(ctx, -0.16, 0.42, 0.32, 0.12, 0.02); ctx.fillStyle = '#6B7280'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'axe') { // v4.11: long wooden handle, steel wedge head; v4.12: the handle EXTENDS past the fist along the forearm (overhead when raised, at the side when idle)
    const fa = forearms[1]; const L0 = Math.hypot(fa[0], fa[1]) || 1; const ang = Math.atan2(fa[1] / L0, fa[0] / L0);
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(ang - Math.PI / 2 - 0.1);
    roundRect(ctx, -0.04, -0.2, 0.08, 1.15, 0.03); ctx.fillStyle = '#92400E'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.03, 0.74); ctx.lineTo(0.3, 0.64); ctx.quadraticCurveTo(0.38, 0.86, 0.3, 1.08); ctx.lineTo(0.03, 0.98); ctx.closePath();
    ctx.fillStyle = '#9CA3AF'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.3, 0.7); ctx.quadraticCurveTo(0.35, 0.86, 0.3, 1.02); ctx.lineWidth = 0.02; ctx.strokeStyle = '#F3F4F6'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'syringe') { // v4.12: syringe pointing forward-down, plunger pushes in with pose.drip
    const push = pose.drip ?? 0;
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.55);
    roundRect(ctx, -0.05, -0.06, 0.62, 0.12, 0.03); ctx.fillStyle = 'rgba(220,240,255,0.9)'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#F7F7F2'; ctx.fillRect(0.08 + push * 0.4, -0.045, 0.45 - push * 0.4, 0.09);
    ctx.fillStyle = '#9CA3AF'; ctx.fillRect(-0.32 + push * 0.4, -0.02, 0.4, 0.04); ctx.strokeRect(-0.32 + push * 0.4, -0.02, 0.4, 0.04);
    ctx.fillRect(-0.36 + push * 0.4, -0.08, 0.05, 0.16);
    ctx.beginPath(); ctx.moveTo(0.57, 0); ctx.lineTo(0.8, 0); ctx.lineWidth = 0.018; ctx.strokeStyle = '#6B7280'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'dropper' && pose.drip !== undefined) { // v4.12: dropper tip DOWN over the bird, bulb squeezes, milk drips fall
    const ph = pose.drip, sq = ph < 0.25 ? Math.sin(ph / 0.25 * Math.PI) : 0;
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(Math.PI - 0.08);
    roundRect(ctx, -0.04, 0.0, 0.08, 0.5, 0.03); ctx.fillStyle = 'rgba(220,240,255,0.85)'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#F7F7F2'; ctx.fillRect(-0.035, 0.24, 0.07, 0.24);
    ctx.beginPath(); ctx.ellipse(0, -0.12, 0.08 * (1 - 0.35 * sq), 0.15 * (1 + 0.15 * sq), 0, 0, Math.PI * 2); ctx.fillStyle = '#E5483A'; ctx.fill(); ctx.stroke();
    ctx.restore();
    if (ph > 0.2 && ph < 0.75) {                       // one drop forms at the tip, stretches and falls
      const u = (ph - 0.2) / 0.55, y = hR[1] - 0.55 - u * u * 0.9;
      ctx.beginPath(); ctx.ellipse(hR[0] - 0.04, y, 0.045, 0.06 + u * 0.03, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1; ctx.fill(); ctx.lineWidth = 0.018; ctx.strokeStyle = '#9CA3AF'; ctx.stroke(); ctx.globalAlpha = 1;
    }
  } else if (pose.held === 'dropper') { // glass eyedropper with a red bulb
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.1);
    roundRect(ctx, -0.04, 0.0, 0.08, 0.5, 0.03); ctx.fillStyle = 'rgba(220,240,255,0.85)'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#F7F7F2'; ctx.fillRect(-0.035, 0.02, 0.07, 0.26);
    ctx.beginPath(); ctx.ellipse(0, -0.12, 0.08, 0.15, 0, 0, Math.PI * 2); ctx.fillStyle = '#E5483A'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'plate') { // empty plate with a fork: dinner that never came
    ctx.save(); ctx.translate(hR[0], hR[1] + 0.05);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.42, 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = '#F7F7F2'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.02, 0.26, 0.07, 0, 0, Math.PI * 2); ctx.strokeStyle = '#B8BEC6'; ctx.lineWidth = 0.02; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.1, 0.1); ctx.lineTo(0.3, 0.42); ctx.lineWidth = 0.04; ctx.strokeStyle = '#9CA3AF'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'scissors') { // v4.13 red-handled scissors, blades open/close with pose.drip
    const ph = pose.drip ?? 0, op = 0.42 * Math.abs(Math.sin(ph * Math.PI));
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(0.15);
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.rotate(sd * op * 0.5);
      ctx.beginPath(); ctx.moveTo(0.02, 0); ctx.lineTo(0.48, sd * 0.015); ctx.lineTo(0.46, sd * 0.05); ctx.lineTo(0.02, sd * 0.05); ctx.closePath();
      ctx.fillStyle = '#D6DBE0'; ctx.fill(); ctx.lineWidth = 0.022; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-0.1, sd * 0.08, 0.09, 0.06, 0, 0, Math.PI * 2); ctx.lineWidth = 0.05; ctx.strokeStyle = '#DC2626'; ctx.stroke();
      ctx.restore();
    }
    disc(ctx, [0.02, 0], 0.025, '#6B7280', 0.012); ctx.restore();
  } else if (pose.held === 'pudding' || pose.held === 'wrapper') { // v4.13 chocolate pudding cup with a foil lid + barcode; 'wrapper' = just the peeled lid
    ctx.save(); ctx.translate(hR[0] + 0.06, hR[1] + 0.14);
    if (pose.held === 'pudding') {
      ctx.beginPath(); ctx.moveTo(-0.17, 0.12); ctx.lineTo(0.17, 0.12); ctx.lineTo(0.12, -0.14); ctx.lineTo(-0.12, -0.14); ctx.closePath();
      ctx.fillStyle = '#F7F1E3'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.fillStyle = '#6B3A1E'; ctx.fillRect(-0.15, 0.0, 0.3, 0.08);
      roundRect(ctx, -0.19, 0.11, 0.38, 0.05, 0.02); ctx.fillStyle = '#D6DBE0'; ctx.fill(); ctx.stroke();
    } else {
      ctx.rotate(-0.3); roundRect(ctx, -0.2, -0.13, 0.4, 0.26, 0.03); ctx.fillStyle = '#D6DBE0'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-0.09, -0.11, 0.18, 0.09);
    ctx.fillStyle = '#111'; for (let i = 0; i < 8; i++) ctx.fillRect(-0.08 + i * 0.021, -0.1, i % 3 ? 0.008 : 0.013, 0.07);
    ctx.restore();
  } else if (pose.held === 'scanner') { // v4.13 handheld barcode gun with a red beam
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.5);
    roundRect(ctx, -0.04, -0.2, 0.1, 0.24, 0.03); ctx.fillStyle = '#1F2937'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#000'; ctx.stroke();
    roundRect(ctx, -0.04, 0.0, 0.34, 0.13, 0.04); ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.3, 0.065); ctx.lineTo(0.62, 0.0); ctx.lineTo(0.62, 0.13); ctx.closePath(); ctx.fillStyle = 'rgba(239,68,68,0.45)'; ctx.fill();
    ctx.restore();
  } else if (pose.held === 'newspaper') { // v4.13 folded newspaper, big headline
    ctx.save(); ctx.translate(hR[0] + 0.12, hR[1] + 0.2); ctx.rotate(0.08);
    roundRect(ctx, -0.3, -0.36, 0.6, 0.72, 0.02); ctx.fillStyle = '#F4F0E4'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    text(ctx, 'Y2K!', [0, 0.18], 0.2, '#B91C1C');
    ctx.fillStyle = '#6B7280'; for (let i = 0; i < 4; i++) ctx.fillRect(-0.22, -0.02 - i * 0.08, 0.44, 0.03);
    ctx.restore();
  } else if (pose.held === 'banana') { // v4.13 one sad banana
    ctx.save(); ctx.translate(hR[0] + 0.04, hR[1] + 0.1); ctx.rotate(0.4);
    ctx.beginPath(); ctx.arc(0, -0.3, 0.42, Math.PI * 0.2, Math.PI * 0.8); ctx.arc(0, -0.38, 0.4, Math.PI * 0.78, Math.PI * 0.22, true); ctx.closePath();
    ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'coin') {
    disc(ctx, [hR[0] + 0.05, hR[1] + 0.12], 0.1, '#EAB308', 0.03);
  } else if (pose.held === 'brush') {
    // v4.9: BIG house-painter's brush, gripped in the fist
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.4); ctx.scale(1.9, 1.9);
    ctx.lineWidth = 0.02; ctx.strokeStyle = '#111';
    roundRect(ctx, -0.04, -0.12, 0.08, 0.78, 0.03); ctx.fillStyle = '#92400E'; ctx.fill(); ctx.stroke();            // handle
    ctx.fillStyle = '#9CA3AF'; ctx.fillRect(-0.1, 0.62, 0.2, 0.14); ctx.strokeRect(-0.1, 0.62, 0.2, 0.14);            // ferrule
    ctx.beginPath(); ctx.moveTo(-0.11, 0.76); ctx.lineTo(0.11, 0.76); ctx.lineTo(0.14, 0.98); ctx.lineTo(-0.14, 0.98); ctx.closePath();
    ctx.fillStyle = '#F4EBD0'; ctx.fill(); ctx.stroke();                                                               // bristles
    ctx.beginPath(); ctx.moveTo(-0.14, 0.98); ctx.lineTo(0.14, 0.98); ctx.lineTo(0.13, 1.06); ctx.lineTo(-0.13, 1.06); ctx.closePath();
    ctx.fillStyle = (pose as any).brushColor || '#15171C'; ctx.fill(); ctx.stroke();                                   // paint-loaded tip
    ctx.restore();
  } else if (pose.held === 'saw') {
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.25);
    roundRect(ctx, -0.1, -0.07, 0.18, 0.16, 0.04); ctx.fillStyle = '#92400E'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.08, 0.06); ctx.lineTo(0.62, 0.02); ctx.lineTo(0.62, -0.06); ctx.lineTo(0.08, -0.1); ctx.closePath(); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const x = 0.1 + i * 0.058; ctx.moveTo(x, -0.1 + i * 0.004); ctx.lineTo(x + 0.03, -0.14 + i * 0.004); ctx.lineTo(x + 0.058, -0.1 + i * 0.004); } ctx.lineWidth = 0.015; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'camera') {
    ctx.save(); ctx.translate(hR[0] + 0.05, hR[1] + 0.12);
    roundRect(ctx, -0.2, -0.13, 0.4, 0.26, 0.04); ctx.fillStyle = '#1F2937'; ctx.fill(); ctx.lineWidth = 0.035; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0.05, 0, 0.09, 0, Math.PI * 2); ctx.fillStyle = '#475569'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0.05, 0, 0.045, 0, Math.PI * 2); ctx.fillStyle = '#0EA5E9'; ctx.fill();
    roundRect(ctx, -0.17, 0.13, 0.12, 0.08, 0.02); ctx.fillStyle = '#94A3B8'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'chalk') {
    ctx.save(); ctx.translate(hR[0] + 0.06, hR[1] + 0.05); ctx.rotate(0.5); roundRect(ctx, -0.02, 0, 0.04, 0.16, 0.015); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore();
  } else if (pose.held === 'sword') { // v5.1 cavalry sabre: grip in the fist, brass guard, long curved steel blade continuing the forearm
    const fa = forearms[1]; const L0 = Math.hypot(fa[0], fa[1]) || 1; const ang = Math.atan2(fa[1] / L0, fa[0] / L0);
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(ang - Math.PI / 2);
    roundRect(ctx, -0.035, -0.14, 0.07, 0.2, 0.02); ctx.fillStyle = '#3F2A14'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.08, 0.13, 0.04, 0, 0, Math.PI * 2); ctx.fillStyle = '#C9972B'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.035, 0.1); ctx.quadraticCurveTo(0.02, 0.8, 0.14, 1.4); ctx.lineTo(0.05, 1.32); ctx.quadraticCurveTo(-0.04, 0.8, 0.035, 0.1); ctx.closePath();
    ctx.fillStyle = '#D9DEE4'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.0, 0.15); ctx.quadraticCurveTo(0.04, 0.8, 0.12, 1.3); ctx.lineWidth = 0.015; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'medbottle' || pose.held === 'winebottle' || pose.held === 'colabottle') { // v5.1 bottles; pose.drip tips the neck toward the mouth/pot
    const tip = (pose.drip ?? 0), wine = pose.held === 'winebottle', cola = pose.held === 'colabottle';
    const sc = wine ? 1.25 : cola ? 1.0 : 0.75;
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-tip * (wine ? 2.3 : 1.9)); ctx.scale(sc, sc);
    const glassC = wine ? '#1F4D2B' : cola ? '#3B1A0A' : '#6B3410';
    ctx.beginPath(); ctx.moveTo(-0.1, -0.12); ctx.lineTo(-0.1, 0.18); ctx.quadraticCurveTo(-0.1, 0.26, -0.04, 0.3); ctx.lineTo(-0.035, 0.44); ctx.lineTo(0.035, 0.44); ctx.lineTo(0.04, 0.3); ctx.quadraticCurveTo(0.1, 0.26, 0.1, 0.18); ctx.lineTo(0.1, -0.12); ctx.closePath();
    ctx.fillStyle = glassC; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = wine ? '#7F1D1D' : '#F1E6C8'; ctx.fillRect(-0.1, -0.06, 0.2, 0.15); ctx.strokeRect(-0.1, -0.06, 0.2, 0.15);
    if (cola) { ctx.fillStyle = '#B91C1C'; ctx.fillRect(-0.1, -0.01, 0.2, 0.05); }
    ctx.fillStyle = cola ? '#C9972B' : '#B08A5A'; ctx.fillRect(-0.04, 0.44, 0.08, 0.05);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-0.075, 0.12, 0.025, 0.14);
    ctx.restore();
  } else if (pose.held === 'colaglass') { // v5.1 fluted soda glass of brown fizz: bubbles rise, foam head; pose.drip tips it to the mouth
    const tip = (pose.drip ?? 0);
    ctx.save(); ctx.translate(hR[0], hR[1] + 0.04); ctx.rotate(-tip * 1.4);
    ctx.beginPath(); ctx.moveTo(-0.07, -0.08); ctx.lineTo(-0.13, 0.3); ctx.lineTo(0.13, 0.3); ctx.lineTo(0.07, -0.08); ctx.closePath();
    ctx.fillStyle = '#4A1F0B'; ctx.fill();
    ctx.fillStyle = '#F6EBD9'; ctx.beginPath(); ctx.ellipse(0, 0.27, 0.125, 0.035, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,200,0.9)';
    for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i * 0.37) % 1; ctx.beginPath(); ctx.arc(-0.06 + ((i * 0.43) % 1) * 0.12, -0.05 + ph * 0.3, 0.012 + (i % 2) * 0.006, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-0.075, -0.1); ctx.lineTo(-0.14, 0.32); ctx.lineTo(0.14, 0.32); ctx.lineTo(0.075, -0.1); ctx.closePath();
    ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0.05, 0.0, 0.02, 0.22);
    ctx.restore();
  } else if (pose.held === 'paddle') { // v5.1 long wooden stirring paddle (was 'spoon' before the cloud merge) pointing down into the pot
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(0.35);
    roundRect(ctx, -0.03, -0.75, 0.06, 0.95, 0.02); ctx.fillStyle = '#A16A35'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -0.78, 0.07, 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = '#5A2A0E'; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'leafnut') { // v5.1 a green coca leaf in the right hand, a brown kola nut in the left
    ctx.save(); ctx.translate(hR[0] + 0.05, hR[1] + 0.12); ctx.rotate(0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.09, 0.17, 0, 0, Math.PI * 2); ctx.fillStyle = '#2F8A3A'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -0.17); ctx.lineTo(0, 0.17); ctx.lineWidth = 0.015; ctx.strokeStyle = '#A7E3A0'; ctx.stroke();
    ctx.restore();
    const hL = hands[0];
    ctx.save(); ctx.translate(hL[0] + 0.03, hL[1] + 0.09);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.1, 0.08, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#8A4B22'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.07, 0.02); ctx.quadraticCurveTo(0, -0.03, 0.07, 0.03); ctx.lineWidth = 0.015; ctx.strokeStyle = '#3A1C08'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'masher') { // v5.2 potato masher: wooden handle, zig-zag steel head pointing down
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(0.15);
    roundRect(ctx, -0.035, -0.05, 0.07, 0.3, 0.03); ctx.fillStyle = '#A16A35'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -0.05); ctx.lineTo(0, -0.32); ctx.lineWidth = 0.03; ctx.strokeStyle = '#9CA3AF'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.14, -0.32); for (let i = 0; i <= 6; i++) ctx.lineTo(-0.14 + i * 0.047, -0.32 - (i % 2 ? 0.05 : 0)); ctx.lineWidth = 0.035; ctx.strokeStyle = '#6B7280'; ctx.stroke();
    ctx.restore();
  } else if (pose.held === 'fork') { // v5.2 fork with a curl of red spaghetti
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-0.4);
    roundRect(ctx, -0.02, -0.02, 0.04, 0.3, 0.015); ctx.fillStyle = '#C9CED4'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#111'; ctx.stroke();
    for (const x of [-0.04, 0, 0.04]) { ctx.beginPath(); ctx.moveTo(x, 0.28); ctx.lineTo(x, 0.4); ctx.lineWidth = 0.02; ctx.strokeStyle = '#9CA3AF'; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0.36, 0.07, 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = '#E0A050'; ctx.fill(); ctx.lineWidth = 0.015; ctx.strokeStyle = '#7A3A10'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.01, 0.38, 0.05, 0.025, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#C81E1A'; ctx.fill();
    ctx.restore();
  } else if (pose.held === 'candle') { // v5.2 a little birthday candle with a flame
    ctx.save(); ctx.translate(hR[0], hR[1] + 0.05);
    roundRect(ctx, -0.025, 0, 0.05, 0.22, 0.01); ctx.fillStyle = '#F472B6'; ctx.fill(); ctx.lineWidth = 0.015; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.27, 0.025, 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = '#FDBA4C'; ctx.fill();
    ctx.restore();
  } else if (pose.held === 'ketchup') { // v5.2 red ketchup bottle with a cream label; pose.drip tips it upside down (pouring / shaking)
    const tip = (pose.drip ?? 0);
    ctx.save(); ctx.translate(hR[0], hR[1]); ctx.rotate(-tip * 2.6);
    ctx.beginPath(); ctx.moveTo(-0.09, -0.12); ctx.lineTo(-0.09, 0.16); ctx.quadraticCurveTo(-0.09, 0.24, -0.035, 0.28); ctx.lineTo(-0.03, 0.4); ctx.lineTo(0.03, 0.4); ctx.lineTo(0.035, 0.28); ctx.quadraticCurveTo(0.09, 0.24, 0.09, 0.16); ctx.lineTo(0.09, -0.12); ctx.closePath();
    ctx.fillStyle = '#C81E1A'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#F6E7B2'; ctx.fillRect(-0.09, -0.05, 0.18, 0.13); ctx.strokeRect(-0.09, -0.05, 0.18, 0.13);
    ctx.fillStyle = '#F4F1EA'; ctx.fillRect(-0.035, 0.4, 0.07, 0.05);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-0.07, 0.1, 0.02, 0.14);
    ctx.restore();
  } else if (pose.held === 'bottle') {
    ctx.save(); ctx.translate(hR[0], hR[1] + 0.2);
    roundRect(ctx, -0.13, -0.3, 0.26, 0.6, 0.08); ctx.fillStyle = 'rgba(56,189,248,0.85)'; ctx.fill(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#111'; ctx.stroke();
    roundRect(ctx, -0.07, 0.3, 0.14, 0.1, 0.02); ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.stroke(); ctx.restore();
  }

  // ── effects around the head
  // v4.3 :
  // cartoon stickers (floating ! ? stars, sparkles, sweat drops, lightbulb, aura, star/spiral eyes) are off.
  // v4.3 egg in the face — drawn INTO the character (same outline + flat colours), not a 3D object on top
  // .
  if (pose.fx.includes('egg')) {
    const R0 = R * HK; { const R = R0 * 0.72;
    const cx = headC[0] + R * 0.22, cy = headC[1] + R * 0.42;   // forehead + one eye: the other eye stays free for the deadpan
    const blob = (pts: [number, number, number][], fill: string) => {
      ctx.beginPath(); for (const [x, y, r] of pts) { ctx.moveTo(cx + x * R + r * R, cy + y * R); ctx.arc(cx + x * R, cy + y * R, r * R, 0, Math.PI * 2); }
      ctx.fillStyle = fill; ctx.fill();
    };
    const whitePts: [number, number, number][] = [[0, 0.1, 0.42], [-0.38, 0.25, 0.26], [0.35, 0.3, 0.24], [-0.25, -0.22, 0.22], [0.3, -0.15, 0.2], [0.02, 0.48, 0.2], [-0.55, -0.05, 0.14], [0.58, 0.05, 0.13]];
    // outline pass (thick, same ink as the character), then fill
    ctx.save(); ctx.lineWidth = OUT * 2.4; ctx.strokeStyle = C.outline;
    for (const [x, y, r] of whitePts) { ctx.beginPath(); ctx.arc(cx + x * R, cy + y * R, r * R, 0, Math.PI * 2); ctx.stroke(); }
    // drips running down the face (they slowly lengthen and wobble)
    const drips: [number, number, string][] = [[-0.3, 0.55, '#FFFDF5'], [0.12, 0.7, '#FFC61A'], [0.4, 0.45, '#FFFDF5']];
    for (const [x, len, col] of drips) {
      const L = len * R * (0.85 + 0.15 * Math.sin(t * 1.3 + x * 5));
      const x0 = cx + x * R, y0 = cy - 0.1 * R;
      ctx.beginPath(); ctx.moveTo(x0 - 0.05, y0); ctx.lineTo(x0 - 0.035, y0 - L); ctx.arc(x0, y0 - L, 0.045, Math.PI, 0, false); ctx.lineTo(x0 + 0.05, y0); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = OUT * 1.6; ctx.strokeStyle = C.outline; ctx.stroke();
    }
    ctx.restore();
    blob(whitePts, '#FFFDF5');
    // the broken yolk: two lumps + a runny spread, glossy highlight
    ctx.save(); ctx.lineWidth = OUT * 2; ctx.strokeStyle = C.outline;
    for (const [x, y, r] of [[0.06, 0.12, 0.22], [-0.16, 0.28, 0.12]] as [number, number, number][]) {
      ctx.beginPath(); ctx.ellipse(cx + x * R, cy + y * R, r * R * 1.15, r * R, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#FFB81C'; ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(cx + 0.0 * R, cy + 0.2 * R, 0.07 * R, 0.035 * R, -0.5, 0, Math.PI * 2); ctx.fill();
    // shell shards
    ctx.fillStyle = '#F1DFC6';
    for (const [x, y, a] of [[-0.48, 0.45, 0.4], [0.5, 0.42, -0.6], [0.28, -0.32, 1.2], [-0.12, 0.62, 2.0]] as [number, number, number][]) {
      ctx.save(); ctx.translate(cx + x * R, cy + y * R); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-0.07, -0.04); ctx.lineTo(0.08, -0.02); ctx.lineTo(0.0, 0.07); ctx.closePath(); ctx.fill(); ctx.lineWidth = OUT * 1.4; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  } }
  if (!STICKERS) return;
  const top: V = add(headC, [0, R * HK + 0.35]);
  if (pose.fx.includes('aura')) {
    ctx.save(); ctx.globalCompositeOperation = 'destination-over';
    // v2.3: subtle and tight, so the glow never spills onto other characters
    const g = ctx.createRadialGradient(0, hipY + 1.4, 0.4, 0, hipY + 1.4, 1.55);
    g.addColorStop(0, 'rgba(167,139,250,0.22)'); g.addColorStop(1, 'rgba(139,92,246,0)');
    ctx.fillStyle = g; ctx.fillRect(-1.7, hipY - 0.2, 3.4, 3.4); ctx.restore();
  }
  if (pose.fx.includes('question')) {
    const b = Math.sin(t * 5) * 0.06;
    text(ctx, '?', [top[0] + 0.55, top[1] + 0.15 + b], 0.55, '#FBBF24', -0.2);
    text(ctx, '?', [top[0] - 0.5, top[1] + 0.02 - b], 0.4, '#06B6D4', 0.25);
  }
  if (pose.fx.includes('exclaim')) text(ctx, '!', [top[0] + 0.45, top[1] + 0.2], 0.7, '#EC4899', -0.15);
  if (pose.fx.includes('lightbulb')) {
    const c: V = [top[0] + 0.1, top[1] + 0.35];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; limbStroke(ctx, [[c[0] + Math.cos(a) * 0.38, c[1] + Math.sin(a) * 0.38], [c[0] + Math.cos(a) * 0.52, c[1] + Math.sin(a) * 0.52]], 0.04, '#FDE68A'); }
    disc(ctx, c, 0.27, '#FBBF24'); roundRect(ctx, c[0] - 0.12, c[1] - 0.42, 0.24, 0.16, 0.03); ctx.fillStyle = '#9CA3AF'; ctx.fill(); ctx.stroke();
  }
  if (pose.fx.includes('stars')) {
    for (let i = 0; i < 3; i++) { const a = t * 6 + (i * Math.PI * 2) / 3; star(ctx, [headC[0] + Math.cos(a) * 1.05, top[1] - 0.1 + Math.sin(a) * 0.18], 0.13, '#FBBF24', a); }
  }
  if (pose.fx.includes('sparkle')) {
    for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i * 0.25) % 1; const a = i * 1.7; star(ctx, [Math.cos(a) * 1.3, hipY + 1.4 + Math.sin(a) * 1.1], 0.1 * Math.sin(ph * Math.PI), '#FEF9C3', 0); }
  }
  if (pose.fx.includes('sweat')) {
    for (let i = 0; i < 2; i++) {
      const ph = (t * 1.2 + i * 0.5) % 1;
      const c: V = [headC[0] + (i ? -0.85 : 0.88), headC[1] + 0.35 - ph * 0.6];
      ctx.beginPath(); ctx.moveTo(c[0], c[1] + 0.16); ctx.quadraticCurveTo(c[0] + 0.1, c[1], c[0], c[1] - 0.04); ctx.quadraticCurveTo(c[0] - 0.1, c[1], c[0], c[1] + 0.16);
      ctx.fillStyle = C.sweat; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = C.outline; ctx.stroke();
    }
  }
  if (TR && !NEW && clear) {   // ref: a soft warm glow rim around the whole figure, behind it
    const cv = ctx.canvas, g = new OffscreenCanvas(cv.width, cv.height), gx = g.getContext('2d')!;
    gx.filter = `blur(${5 * res}px)`; gx.drawImage(cv, 0, 0); gx.filter = 'none';
    gx.globalCompositeOperation = 'source-in'; gx.fillStyle = 'rgba(255,236,205,0.7)'; gx.fillRect(0, 0, cv.width, cv.height);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(g, 0, 0); ctx.restore();
  }
}

export interface NexusFigureProps {
  pose: Pose;
  t: number;
  pos: [number, number, number]; // feet position in world (y = floor height)
  reachL?: [number, number, number];  // v2.3: world point the left hand grips (arm IK)
  reachR?: [number, number, number];  // v2.3: world point the right hand grips
  scale?: number;                // world units per figure unit (figure ≈ 4.1 units tall)
  dir?: number;                  // 1 faces/walks right, -1 left (screen-space mirror)
  cam: [number, number, number]; // camera position (for yaw billboard)
  outfit?: Outfit;
  shadow?: boolean;
  palette?: Palette;  // supporting cast only — never purple
  design?: CastDesign; // unique look for this character (makeCharacter / hand-picked parts)
  clean?: boolean;     // v2 clean figure style
  /** v2.5: world yaw the character faces (0 = +z, PI/2 = +x). The drawing turns: 3/4, profile, or back view. Overrides dir. */
  heading?: number;
  /** v2.5: background extra — not part of the face-cut check (cut-off extras at the edge are fine). */
  extra?: boolean;
}

export const NexusFigure: React.FC<NexusFigureProps> = ({ pose, t, pos, scale = 0.42, dir = 1, cam, outfit = 'none', shadow = true, palette, design, clean = false, reachL, reachR, heading, extra }) => {
  const camera = useThree((st) => st.camera);
  const local = useCurrentFrame(); const fctx = React.useContext(FaceFrameCtx); const frameNo = fctx ? fctx.g : local;
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CW; canvas.height = CH;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, tex };
  }, []);
  const ctx = canvas.getContext('2d')!;
  const lit = React.useContext(LitCtx);
  const litMats = useMemo(() => lit ? { mat: litCardMaterial(tex), depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide }) } : null, [lit, tex]);
  const yaw = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]);
  let turn = 0, back = false;
  if (heading !== undefined) { const rel = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw)); const sd = Math.sin(rel); if (Math.abs(sd) > 0.05) dir = sd > 0 ? 1 : -1; turn = Math.min(1, Math.abs(sd) * 1.1); back = Math.cos(rel) < -0.35; }
  const lift = pose.lift * scale;
  // world point -> figure units (x mirrored by facing, squash undone) for hand IK
  const toFig = (w: [number, number, number]): [number, number] => {
    const u = (w[0] - pos[0]) * Math.cos(yaw) - (w[2] - pos[2]) * Math.sin(yaw);
    return [u / (scale * dir) * Math.sqrt(pose.squash), (w[1] - pos[1] - lift) / (scale * pose.squash)];
  };
  if (reachL || reachR) pose = { ...pose, reachL: reachL ? toFig(reachL) : undefined, reachR: reachR ? toFig(reachR) : undefined };
  drawNexus(ctx, pose, t, dir, outfit, 1, true, palette, design, clean, turn, back);
  tex.needsUpdate = true;
  if (!extra && (!fctx || fctx.check)) faceCheck(camera, frameNo, [pos[0] + Math.cos(yaw) * dir * LAST_HEAD.x * scale, pos[1] + lift + LAST_HEAD.y * scale * LAST_HEAD.sq, pos[2] - Math.sin(yaw) * dir * LAST_HEAD.x * scale], LAST_HEAD.r * scale);
  const groundOffset = (GROUND / PX) * scale;
  const sh = Math.max(0.35, 1 - pose.lift * 0.6);
  return (
    <group position={pos}>
      {shadow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[sh, sh * 0.55, 1]} renderOrder={1}>
          <circleGeometry args={[0.95 * scale, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.38 * sh} depthWrite={false} />
        </mesh>
      )}
      <group rotation={[0, yaw, 0]} position={[0, lift, 0]}>
        {litMats ? (
          <mesh position={[0, (PLANE_H / 2) * scale - groundOffset, 0]} renderOrder={5} castShadow receiveShadow material={litMats.mat} customDepthMaterial={litMats.depth} userData={{ inkMask: true }}>
            <planeGeometry args={[PLANE_W * scale, PLANE_H * scale]} />
          </mesh>
        ) : (
          <mesh position={[0, (PLANE_H / 2) * scale - groundOffset, 0]} renderOrder={5} userData={{ inkMask: true }}>
            <planeGeometry args={[PLANE_W * scale, PLANE_H * scale]} />
            <meshBasicMaterial map={tex} transparent alphaTest={0.04} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/**
 * v2.3 face-cut check: a face partly outside the frame (not an intended extreme close-up, not fully out)
 * is logged as "FACECUT <frame>" (collected by scripts/render-check.mjs into faces.json for tools/look_check.py).
 */
const _v = new THREE.Vector3(), _u = new THREE.Vector3();
/** Absolute frame for the face check (set by the director; check:false in dissolve overlays). */
export const FaceFrameCtx = React.createContext<{ g: number; check: boolean } | null>(null);
/** v2.9: when true, character cards are LIT by the scene (tint + shadows) and cast silhouette shadows. */
export const LitCtx = React.createContext(false);
/** Scene-lit card (technique from the MIT repo mromidev/claude-animated-shorts, cardshade.ts; our own shader):
 *  the card takes the colour of the light falling on it, darkens in shadow, keeps a brightness floor so faces read,
 *  and the tint share is limited so Nexus stays Nexus purple. */
export const LIT_CARD = { uRef: 3.2, uFloor: 0.62, uMax: 1.06, uTintK: 0.5, uGamma: 0.55 };
function litCardMaterial(tex: THREE.Texture) {
  const m = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
  m.toneMapped = false;
  m.onBeforeCompile = (sh) => {
    for (const [k, v] of Object.entries(LIT_CARD)) sh.uniforms[k] = { value: v };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRef; uniform float uFloor; uniform float uMax; uniform float uTintK; uniform float uGamma;')
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        'vec3 E = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb * RECIPROCAL_PI, vec3(0.02));\n'
        + 'float El = dot(E, vec3(0.2126, 0.7152, 0.0722));\n'
        + 'vec3 tint = mix(vec3(1.0), E / max(El, 1e-3), uTintK);\n'
        + 'float b = clamp(pow(El / uRef, uGamma), uFloor, uMax);\n'
        + 'vec3 outgoingLight = diffuseColor.rgb * tint * b;');
  };
  m.customProgramCacheKey = () => 'nexus-litcard-1';
  return m;
}
function faceCheck(camera: THREE.Camera, frame: number, c: [number, number, number], r: number) {
  const cam = camera as THREE.PerspectiveCamera; if (!cam.isPerspectiveCamera) return;
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  _v.set(c[0], c[1], c[2]).project(cam); if (_v.z > 1 || _v.z < -1) return;
  _u.set(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(r).add(new THREE.Vector3(c[0], c[1], c[2])).project(cam);
  const ry = Math.abs(_u.y - _v.y), rx = ry / cam.aspect;
  if (ry > 0.7) return;                                            // intended extreme close-up
  const tol = 0.25;                                                // allow a quarter of the head over the edge
  const cutX = Math.abs(_v.x) + rx * (1 - tol) > 1 && Math.abs(_v.x) - rx < 1;
  const cutY = Math.abs(_v.y) + ry * (1 - tol) > 1 && Math.abs(_v.y) - ry < 1;
  if ((cutX || cutY) && Math.abs(_v.x) < 1 + rx && Math.abs(_v.y) < 1 + ry) {
    const w = window as unknown as { __NEXUS_FACES?: number[] };
    (w.__NEXUS_FACES ??= []).push(frame);
    console.log('FACECUT ' + frame);
  }
}

/** Figure height in world units for a given scale (feet → hair tip). */
/** Canvas size of one Nexus drawing at res = 1 (for 2D layouts). */
export const NEXUS_CANVAS = { w: CW, h: CH, px: PX, ground: GROUND };

export const nexusHeight = (scale: number) => 4.4 * scale;


/** v6 hair : real VOLUME — a tufted mass that rises above the skull line,
 *  separate tapered fringe locks (swept for 'side'), a darker underside band, light strands on top. Never a flat cap. */
/** Hair: YT paper route = tufted v6 ; FB page = one clean solid shape
 *  . Both kept in the cloud merge 2026-11-30. */
function drawHair(ctx: CanvasRenderingContext2D, d: CastDesign, shape: NonNullable<CastDesign['head']>, R: number) {
  if (PAPER_HEADS) drawHairYT(ctx, d, shape, R); else drawHairFB(ctx, d, shape, R);
}

function drawHairYT(ctx: CanvasRenderingContext2D, d: CastDesign, shape: NonNullable<CastDesign['head']>, R: number) {
  const hc = d.hairColor ?? '#3F2A1A', st = d.hair!;
  const dark = shade(hc, -0.35), light = shade(hc, 0.45), ink = shade(hc, -0.7);
  if (st === 'bald') {
    ctx.save(); headPath(ctx, shape, R + OUT * 0.6); ctx.clip();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * R * 0.95, R * 0.1, R * 0.18, R * 0.35, 0, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); }
    ctx.restore(); return;
  }
  if (st === 'buzz') {
    ctx.save(); headPath(ctx, shape, R + OUT * 0.6); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-R * 1.5, R * 2); ctx.lineTo(-R * 1.5, R * 0.6);
    for (let i = 0; i <= 12; i++) ctx.lineTo(-R * 1.2 + i * R * 0.2, R * (0.6 + (i % 2 ? -0.03 : 0.02)));
    ctx.lineTo(R * 1.5, R * 0.6); ctx.lineTo(R * 1.5, R * 2); ctx.closePath();
    ctx.globalAlpha = 0.85; ctx.fillStyle = hc; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = light; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-R * 0.6 + (i % 7) * R * 0.2, R * (0.8 + Math.floor(i / 7) * 0.14), 0.012, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); return;
  }
  // 2026-12-06 owner ("the hair is not aligned properly, unclean, unrecognizable"): ONE clean cap that hugs the skull, sideburns
  // that end at the ears, a soft rounded fringe above the brows; a style reads by its hairline, never by spikes or tufts.
  const curly = st === 'curly', long = st === 'long', bun = st === 'bun', side = st === 'side', spiky = st === 'spiky';   // spiky = the the mascot mascot only
  const Rm = R * (curly ? 1.1 : 1.06), sb = long ? 0.6 : 0.08;   // short sideburns end at the ear line, long hair frames the cheeks
  const a1 = Math.PI + sb, a2 = -sb;                                   // left / right sideburn ends, over the top
  const P = (x: number, y: number): V => [x * R, y * R];
  const cap = () => {
    ctx.beginPath();
    const N = curly ? 10 : spiky || side ? 11 : 24;
    for (let i = 0; i <= N; i++) {
      const a = a1 + (a2 - a1) * i / N;
      if (i === 0) { ctx.moveTo(Math.cos(a) * Rm, Math.sin(a) * Rm); continue; }
      if (spiky || side) { const am = a1 + (a2 - a1) * (i - 0.45) / N, k = Math.sin(am) > 0.55 ? (spiky ? 1.34 : 1.14) + 0.05 * Math.sin(i * 2.3) : 1.0; ctx.lineTo(Math.cos(am) * Rm * k, Math.sin(am) * Rm * k); ctx.lineTo(Math.cos(a) * Rm, Math.sin(a) * Rm); continue; }
      if (curly) { const am = a1 + (a2 - a1) * (i - 0.5) / N; ctx.quadraticCurveTo(Math.cos(am) * Rm * 1.1, Math.sin(am) * Rm * 1.1, Math.cos(a) * Rm, Math.sin(a) * Rm); }
      else ctx.lineTo(Math.cos(a) * Rm, Math.sin(a) * Rm);
    }
    // hairline, right → left
    const q = (cx: number, cy: number, x: number, y: number) => ctx.quadraticCurveTo(cx * R, cy * R, x * R, y * R);
    if (long) { ctx.lineTo(...P(0.78, -0.58)); q(0.84, 0.1, 0.62, 0.45); q(0.3, 0.72, 0.03, 0.74); q(-0.3, 0.72, -0.62, 0.45); q(-0.84, 0.1, -0.78, -0.58); }
    else if (side) {   // ("not like that student hair ... anime like"): pointed anime bangs swept to one side
      ctx.lineTo(...P(0.84, 0.0)); ctx.lineTo(...P(0.88, 0.24));
      for (const [x, y] of [[0.7, 0.62], [0.5, 0.34], [0.3, 0.66], [0.06, 0.36], [-0.14, 0.68], [-0.4, 0.4], [-0.58, 0.64], [-0.8, 0.3]] as V[]) ctx.lineTo(...P(x, y));
      ctx.lineTo(...P(-0.84, 0.0));
    }
    else if (bun) { ctx.lineTo(...P(0.84, 0.0)); ctx.lineTo(...P(0.86, 0.34)); q(0, 0.86, -0.86, 0.34); ctx.lineTo(...P(-0.84, 0.0)); }
    else {   // short / curly: rounded locks hanging a little over the forehead
      ctx.lineTo(...P(0.84, 0.0)); ctx.lineTo(...P(0.86, 0.3));
      const xs = curly ? [0.86, 0.57, 0.29, 0, -0.29, -0.57, -0.86] : [0.86, 0.43, 0, -0.43, -0.86];
      const y = (x: number) => 0.66 - 0.36 * (x * x) / 0.74;
      for (let i = 1; i < xs.length; i++) { const xm = (xs[i - 1] + xs[i]) / 2; q(xm, y(xm) - (curly ? 0.1 : 0.17), xs[i], y(xs[i])); }
      ctx.lineTo(...P(-0.84, 0.0));
    }
    ctx.closePath();
  };
  if (bun) {   // the bun sits behind the cap, a hair tie where they meet
    ctx.beginPath(); ctx.arc(0, R * 1.2, R * 0.3, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = OUT * 1.5; ctx.strokeStyle = ink; ctx.stroke();
  }
  cap(); ctx.fillStyle = hc; ctx.fill();
  ctx.save(); cap(); ctx.clip();   // soft depth: darker under the crown edge, lighter shine band on top
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(R * 0.25, -R * 0.15, R * 1.05, 0, Math.PI * 2); ctx.rect(-3, -3, 6, 6); (ctx as any).fill('evenodd');
  ctx.restore();
  // drawn hair, not a flat cap — strands that flow from the crown/part
  // down to the hairline, darker lock separations, and a broken glossy shine band across the top.
  ctx.save(); cap(); ctx.clip(); ctx.lineCap = 'round';
  const crown: V = side ? [R * 0.45, R * 1.05] : [0, R * 1.08];
  for (let i = 0; i < 13; i++) {
    const u = i / 12, a = Math.PI * (1.08 - 1.16 * u);              // hairline angle, left side → right side
    const tx = Math.cos(a) * R * 0.98, ty = Math.max(R * 0.28, Math.sin(a) * R * 0.98) - (long && Math.abs(Math.cos(a)) > 0.7 ? R * 0.4 : 0);
    const mx = (crown[0] + tx) / 2 + (tx - crown[0]) * 0.18, my = (crown[1] + ty) / 2 + R * 0.12;
    ctx.beginPath(); ctx.moveTo(crown[0], crown[1]); ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.lineWidth = i % 3 === 0 ? 0.03 : 0.016; ctx.strokeStyle = i % 3 === 0 ? ink : dark; ctx.globalAlpha = i % 3 === 0 ? 0.55 : 0.4; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = light; ctx.lineWidth = 0.045;                   // the shine: a band of short glossy dashes following the skull
  for (const [a0, a1] of [[0.6, 0.66], [0.69, 0.74], [0.77, 0.8], [0.32, 0.4]] as V[]) { ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.8, Math.PI * a0, Math.PI * a1); ctx.stroke(); }
  ctx.restore();
  cap(); ctx.lineWidth = OUT * 1.5; ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.stroke();
  if (bun) { ctx.beginPath(); ctx.ellipse(0, R * 0.96, R * 0.2, R * 0.06, 0, 0, Math.PI * 2); ctx.fillStyle = shade(hc, 0.25); ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = ink; ctx.stroke(); }
}

type Mood = 'angry' | 'scared' | 'sad' | 'embarrassed' | 'shocked' | null;
/** 2026-12-06 .
 *  Effects are drawn INTO the character (same ink, flat colours), never floating stickers . */
function moodOf(pose: Pose): Mood {
  const e = pose.expression, m = pose.talk?.mood;
  if (e === 'angry' || m === 'angry') return 'angry';
  if (e === 'scared' || e === 'panic' || e === 'horrified') return 'scared';
  if (e === 'sad' || e === 'teary' || e === 'crying') return 'sad';
  if (e === 'embarrassed' || e === 'nervous') return 'embarrassed';
  if (e === 'shocked' || e === 'mindblow') return 'shocked';
  return null;
}
function drop(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 1.6); ctx.quadraticCurveTo(x + s, y + s * 0.2, x, y - s * 0.6); ctx.quadraticCurveTo(x - s, y + s * 0.2, x, y + s * 1.6); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = OUT * 1.1; ctx.strokeStyle = C.outline; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - s * 0.3, y + s * 0.15, s * 0.18, s * 0.28, 0.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
}
/** head space (scaled with the head): anger vein, tear, sweat drop */
function moodHead(ctx: CanvasRenderingContext2D, m: Mood, R: number, t: number) {
  if (m === 'angry') {   // the popping vein mark on the temple
    const c: V = [R * 0.5, R * 0.62], k = 1 + 0.12 * Math.sin(t * 9);
    ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(k, k); ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); ctx.beginPath(); ctx.moveTo(0.05, 0.13); ctx.quadraticCurveTo(0.05, 0.05, 0.13, 0.05);
      ctx.lineWidth = 0.075; ctx.strokeStyle = C.outline; ctx.stroke(); ctx.lineWidth = 0.04; ctx.strokeStyle = '#E8322A'; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  if (m === 'sad' && NEW) {   // two streams running down from the eyes
    ctx.lineCap = 'round'; for (const k of [-1, 1]) { const x = TURN * R * 0.74 + k * R * 0.33 * (1 - 0.22 * TURN), y0 = -R * 0.12, y1 = -R * (0.52 + 0.06 * Math.sin(t * 5 + k)); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + k * 0.02, y1); ctx.lineWidth = 0.075; ctx.strokeStyle = '#8FD3F4'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 0.015, y0); ctx.lineTo(x, y1 + 0.05); ctx.lineWidth = 0.02; ctx.strokeStyle = '#E8F8FF'; ctx.stroke(); }
  } else if (m === 'sad') { const ph = (t * 0.7) % 1; drop(ctx, 0.36, 0.0 - ph * 0.45, 0.06, '#8FD3F4'); }
  if (m === 'scared' || m === 'embarrassed') { const ph = m === 'scared' ? (t * 0.9) % 1 : 0.2; drop(ctx, NEW ? R * 1.38 : -R * 0.7, R * (NEW ? 0.7 : 0.22) - ph * 0.3, 0.1, '#BFE7FA'); }
}
/** world space (around the head): steam from the ears when angry, shock lines when shocked */
function moodWorld(ctx: CanvasRenderingContext2D, m: Mood, hc: V, Rw: number, t: number) {
  if (m === 'angry') {
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const ph = (t * 1.3 + i / 3 + (sd > 0 ? 0.17 : 0)) % 1;
      const x = hc[0] + sd * (Rw * 0.95 + ph * 0.25), y = hc[1] + Rw * 0.15 + ph * 0.75, r = 0.07 + ph * 0.13;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.95;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.7, y + r * 0.3, r * 0.75, 0, Math.PI * 2); ctx.arc(x - r * 0.6, y + r * 0.35, r * 0.65, 0, Math.PI * 2);
      ctx.lineWidth = OUT * 2.2; ctx.strokeStyle = '#9AA0A6'; ctx.stroke(); ctx.fillStyle = '#F4F4F2'; ctx.fill();   // stroke first, fill over: one clean outer outline
      ctx.globalAlpha = 1;
    }
  }
  if (m === 'shocked') {   // three short lines bursting from the top of the head
    ctx.lineCap = 'round'; ctx.lineWidth = 0.05; ctx.strokeStyle = C.outline; const k = 0.9 + 0.1 * Math.sin(t * 12);
    for (const a of [-0.5, 0, 0.5]) { const ux = Math.sin(a), uy = Math.cos(a);
      ctx.beginPath(); ctx.moveTo(hc[0] + ux * Rw * 1.2, hc[1] + uy * Rw * 1.2); ctx.lineTo(hc[0] + ux * Rw * (1.2 + 0.3 * k), hc[1] + uy * Rw * (1.2 + 0.3 * k)); ctx.stroke(); }
  }
}

/** Head-top features drawn BEHIND the head (ears, horns, antennae, hair volume). */
function drawHairFB(ctx: CanvasRenderingContext2D, d: CastDesign, shape: NonNullable<CastDesign['head']>, R: number) {
  // v4.15 : hair is ONE clean solid shape —
  // smooth fringe curve, full opacity, one outline; no zigzag fringe, no strand lines, no tuft sticking out of the head.
  const hc = d.hairColor ?? '#3F2A1A', st = d.hair!;
  const fringe = st === 'buzz' ? 0.6 : st === 'bald' ? 9 : 0.4;
  ctx.save(); headPath(ctx, shape, R + OUT * 0.6); ctx.clip();
  if (st !== 'bald') {
    ctx.beginPath(); ctx.moveTo(-R * 1.5, R * 2);
    if (st === 'side') { ctx.lineTo(-R * 1.5, R * 0.3); ctx.quadraticCurveTo(-R * 0.1, R * 0.25, R * 1.5, R * 0.6); }
    else if (st === 'long') { ctx.lineTo(-R * 1.5, R * 0.05); ctx.quadraticCurveTo(-R * 0.55, R * 0.3, R * 0.22, R * 1.05); ctx.quadraticCurveTo(R * 0.7, R * 0.62, R * 1.5, R * 0.35); } // side part, fringe swept to one side
    else { ctx.lineTo(-R * 1.5, R * (fringe + 0.06)); ctx.quadraticCurveTo(0, R * (fringe - 0.1), R * 1.5, R * (fringe + 0.06)); }
    ctx.lineTo(R * 1.5, R * 2); ctx.closePath();
    ctx.fillStyle = hc; ctx.fill();
    ctx.lineWidth = OUT * 1.2; ctx.lineJoin = 'round'; ctx.strokeStyle = shade(hc, -0.45); ctx.stroke();
    if (st === 'long') { ctx.beginPath(); ctx.arc(-R * 0.1, R * 0.15, R * 0.78, Math.PI * 0.62, Math.PI * 0.82); ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; ctx.strokeStyle = shade(hc, 0.3); ctx.stroke(); }
  } else {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * R * 0.95, R * 0.1, R * 0.18, R * 0.35, 0, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); }
  }
  ctx.restore();
  if (st === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.2, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); } }
  if (st === 'bun') { ctx.beginPath(); ctx.arc(0, R * 1.12, R * 0.32, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = OUT * 1.2; ctx.strokeStyle = shade(hc, -0.45); ctx.stroke(); }
}

/** Head-top features drawn BEHIND the head (ears, horns, antennae, hair volume). */
function drawTopBehind(ctx: CanvasRenderingContext2D, d: CastDesign, R: number, t: number, accent: string) {
  const o = C.outline; ctx.lineWidth = 0.06; ctx.strokeStyle = o;
  const fillStroke = (c: string) => { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  switch (d.top) {
    case 'ears-cat': for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * R * 0.35, R * 0.75); ctx.lineTo(sd * R * 0.85, R * 1.3); ctx.lineTo(sd * R * 0.95, R * 0.4); ctx.closePath(); fillStroke(C.body); } break;
    case 'ears-round': for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * R * 0.72, R * 0.78, R * 0.32, 0, Math.PI * 2); fillStroke(C.body); ctx.beginPath(); ctx.arc(sd * R * 0.72, R * 0.78, R * 0.16, 0, Math.PI * 2); ctx.fillStyle = shade(C.body, 0.4); ctx.fill(); } break;
    case 'ears-long': for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * R * 0.42, R * 1.35, R * 0.2, R * 0.65, sd * -0.2 + Math.sin(t * 3) * 0.05, 0, Math.PI * 2); fillStroke(C.body); } break;
    case 'horns': for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * R * 0.4, R * 0.75); ctx.quadraticCurveTo(sd * R * 1.05, R * 1.0, sd * R * 0.95, R * 1.5); ctx.quadraticCurveTo(sd * R * 0.75, R * 1.05, sd * R * 0.7, R * 0.6); ctx.closePath(); fillStroke('#FEF3C7'); } break;
    case 'antenna': { ctx.beginPath(); ctx.moveTo(0, R * 0.9); ctx.lineTo(Math.sin(t * 3) * 0.06, R * 1.55); ctx.lineWidth = 0.05; ctx.stroke(); ctx.beginPath(); ctx.arc(Math.sin(t * 3) * 0.06, R * 1.6, 0.09, 0, Math.PI * 2); ctx.lineWidth = 0.04; fillStroke(Math.floor(t * 3) % 2 ? '#EF4444' : '#FDE047'); break; }
    case 'antennae': for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * R * 0.3, R * 0.85); ctx.quadraticCurveTo(sd * R * 0.6, R * 1.4, sd * R * 0.45 + Math.sin(t * 4 + sd) * 0.05, R * 1.6); ctx.lineWidth = 0.045; ctx.stroke(); ctx.beginPath(); ctx.arc(sd * R * 0.45 + Math.sin(t * 4 + sd) * 0.05, R * 1.62, 0.08, 0, Math.PI * 2); ctx.lineWidth = 0.04; fillStroke(accent); } break;
    case 'hair-bun': ctx.beginPath(); ctx.arc(0, R * 1.1, R * 0.38, 0, Math.PI * 2); fillStroke(accent); break;
    case 'bolts': for (const sd of [-1, 1]) { ctx.beginPath(); roundRect(ctx, sd * R * 1.05 - 0.08, -0.08, 0.16, 0.2, 0.04); fillStroke('#94A3B8'); } break;
    default: break;
  }
}
/** v6.1 paper mitten: palm along the forearm, thumb, cuff (gloves), pointing finger; ink outline. */
function drawMitten(ctx: CanvasRenderingContext2D, hd: V, fa: V, col: string, mode: string, gloves: boolean) {
  const ang = Math.atan2(fa[1], fa[0]);
  const gs = D?.troupe ? 1.05 : 1.55;   // v7 troupe: small hands like refs ref13-17 (the 1.55 glove read as floating hands)
  ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(ang); ctx.scale(gs, gs);
  ctx.lineWidth = OUT * 1.15; ctx.strokeStyle = C.outline; ctx.fillStyle = col; ctx.lineJoin = 'round';
  if (gloves) { ctx.beginPath(); roundRect(ctx, -0.1, -0.07, 0.07, 0.14, 0.025); ctx.fill(); ctx.stroke(); }
  const fist = mode === 'fist';
  ctx.beginPath(); ctx.ellipse(0.04, 0, fist ? 0.085 : 0.1, fist ? 0.08 : 0.085, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0.0, 0.075, 0.05, 0.032, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (mode === 'point') { ctx.beginPath(); roundRect(ctx, 0.08, -0.03, 0.17, 0.06, 0.03); ctx.fill(); ctx.stroke(); }
  ctx.lineWidth = OUT * 0.7; ctx.beginPath(); ctx.moveTo(0.07, -0.045); ctx.quadraticCurveTo(0.1, 0.0, 0.07, 0.04); ctx.stroke();
  ctx.restore();
}

/** Head-top features drawn IN FRONT of the head (hair, hats, halo, crown). */
function drawTopFront(ctx: CanvasRenderingContext2D, d: CastDesign, R: number, t: number, accent: string) {
  const o = C.outline; ctx.lineWidth = 0.06; ctx.strokeStyle = o;
  const fillStroke = (c: string) => { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  switch (d.top) {
    case 'hair-spiky': ctx.beginPath(); ctx.moveTo(-R * 0.95, R * 0.25); for (let k = 0; k <= 6; k++) { const x = -R * 0.95 + (k / 6) * R * 1.9; ctx.lineTo(x - R * 0.12, R * (0.75 + (k % 2 ? 0.0 : 0.45))); } ctx.lineTo(R * 0.95, R * 0.25); ctx.quadraticCurveTo(0, R * 0.55, -R * 0.95, R * 0.25); ctx.closePath(); fillStroke(accent); break;
    case 'hair-bun': ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 0.92, R * 0.42, 0, Math.PI, 0, true); fillStroke(accent); break;
    case 'mohawk': ctx.beginPath(); ctx.moveTo(-R * 0.18, R * 0.85); for (let k = 0; k <= 4; k++) ctx.lineTo(-R * 0.18 + k * R * 0.09, R * (1.2 + (k % 2) * 0.25)); ctx.lineTo(R * 0.18, R * 0.85); ctx.closePath(); fillStroke(accent); break;
    case 'halo': ctx.beginPath(); ctx.ellipse(0, R * 1.3 + Math.sin(t * 3) * 0.04, R * 0.6, R * 0.16, 0, 0, Math.PI * 2); ctx.lineWidth = 0.09; ctx.strokeStyle = '#FDE047'; ctx.stroke(); break;
    case 'propeller': { ctx.beginPath(); roundRect(ctx, -0.03, R * 0.9, 0.06, 0.25, 0.02); fillStroke('#94A3B8'); const a = t * 25; ctx.save(); ctx.translate(0, R * 0.9 + 0.27); ctx.scale(Math.cos(a), 1); ctx.beginPath(); ctx.ellipse(0, 0, 0.45, 0.06, 0, 0, Math.PI * 2); fillStroke('#EF4444'); ctx.restore(); break; }
    case 'crown': ctx.beginPath(); ctx.moveTo(-R * 0.55, R * 0.82); ctx.lineTo(-R * 0.6, R * 1.35); ctx.lineTo(-R * 0.3, R * 1.1); ctx.lineTo(0, R * 1.45); ctx.lineTo(R * 0.3, R * 1.1); ctx.lineTo(R * 0.6, R * 1.35); ctx.lineTo(R * 0.55, R * 0.82); ctx.closePath(); fillStroke('#FBBF24'); for (const x of [-0.3, 0, 0.3]) { ctx.beginPath(); ctx.arc(x * R, R * 0.98, 0.05, 0, Math.PI * 2); ctx.fillStyle = '#EF4444'; ctx.fill(); } break;
    case 'leaf': ctx.beginPath(); ctx.moveTo(0, R * 0.9); ctx.quadraticCurveTo(R * 0.6, R * 1.5, R * 0.1, R * 1.75); ctx.quadraticCurveTo(-R * 0.25, R * 1.3, 0, R * 0.9); fillStroke('#22C55E'); break;
    case 'wizard-hat': ctx.beginPath(); ctx.moveTo(-R * 1.1, R * 0.62); ctx.lineTo(R * 1.1, R * 0.62); ctx.lineTo(R * 0.1, R * 2.2); ctx.closePath(); fillStroke(accent); for (const [x, y] of [[-0.2, 1.0], [0.25, 1.3], [0.0, 1.65]]) { ctx.beginPath(); ctx.arc(x * R, y * R, 0.05, 0, Math.PI * 2); ctx.fillStyle = '#FDE047'; ctx.fill(); } break;
    case 'chef-hat': { // v4.3 baker: tall puffy white toque
      ctx.beginPath(); roundRect(ctx, -R * 0.62, R * 0.62, R * 1.24, R * 0.32, 0.05); fillStroke('#F8F6F0');
      ctx.beginPath(); ctx.arc(-R * 0.38, R * 1.12, R * 0.36, 0, Math.PI * 2); ctx.arc(R * 0.38, R * 1.12, R * 0.36, 0, Math.PI * 2); ctx.arc(0, R * 1.3, R * 0.42, 0, Math.PI * 2); fillStroke('#FFFFFF');
      ctx.strokeStyle = '#D6D3CC'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 0.66); ctx.lineTo(-R * 0.2, R * 0.92); ctx.moveTo(R * 0.2, R * 0.66); ctx.lineTo(R * 0.2, R * 0.92); ctx.stroke();
      break; }
    case 'kerchief': // headscarf knotted at the back
      ctx.beginPath(); ctx.ellipse(0, R * 0.32, R * 1.02, R * 0.82, 0, 0, Math.PI); fillStroke(accent);
      ctx.fillStyle = shade(accent, 0.35); for (const [x, y] of [[-0.45, 0.55], [0.1, 0.8], [0.5, 0.45], [-0.1, 0.4]]) { ctx.beginPath(); ctx.arc(x * R, y * R, 0.045, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'straw-hat':
      ctx.beginPath(); ctx.ellipse(0, R * 0.6, R * 1.35, R * 0.16, 0, 0, Math.PI * 2); fillStroke('#E2B85C');
      ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 0.7, R * 0.52, 0, Math.PI, 0, true); fillStroke('#D9A944');
      ctx.fillStyle = '#9A3412'; ctx.fillRect(-R * 0.68, R * 0.66, R * 1.36, R * 0.1);
      break;
    case 'peaked-cap': {   // v6.1 officer's cap (ref9/ref10): wide crown, coloured band, badge, black visor
      const cc = d.capColor ?? accent, band = d.capBand ?? '#B91C1C';
      ctx.beginPath(); ctx.moveTo(-R * 0.86, R * 0.72); ctx.quadraticCurveTo(-R * 1.25, R * 1.12, -R * 0.55, R * 1.2); ctx.quadraticCurveTo(0, R * 1.32, R * 0.55, R * 1.2); ctx.quadraticCurveTo(R * 1.25, R * 1.12, R * 0.86, R * 0.72); ctx.closePath(); fillStroke(cc);
      ctx.beginPath(); roundRect(ctx, -R * 0.86, R * 0.6, R * 1.72, R * 0.2, 0.04); fillStroke(band);
      ctx.beginPath(); ctx.moveTo(-R * 0.8, R * 0.62); ctx.quadraticCurveTo(0, R * 0.38, R * 0.8, R * 0.62); ctx.quadraticCurveTo(0, R * 0.5, -R * 0.8, R * 0.62); fillStroke('#0F0F12');
      disc(ctx, [0, R * 0.92], 0.07, '#D9B44A', 0.015);
      break; }
    case 'bowler': { // v6.2 banker's bowler (mailbank): round dome, curled brim, ribbon band (capColor, capBand)
      const cc = d.capColor ?? '#1F1A17', band = d.capBand ?? '#3A2A20';
      ctx.beginPath(); ctx.ellipse(0, R * 0.72, R * 1.08, R * 0.16, 0, 0, Math.PI * 2); fillStroke(cc);
      ctx.beginPath(); ctx.ellipse(0, R * 0.8, R * 0.72, R * 0.72, 0, Math.PI, 0, true); ctx.closePath(); fillStroke(cc);
      ctx.fillStyle = band; ctx.fillRect(-R * 0.71, R * 0.8, R * 1.42, R * 0.14);
      ctx.beginPath(); ctx.ellipse(-R * 0.28, R * 1.22, R * 0.16, R * 0.08, -0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
      break;
    }
    case 'cowboy-hat': { // v6.2 rancher's hat: wide brim curled up at the sides, pinched crown with a dent, band (capColor, capBand)
      const cc = d.capColor ?? '#A0703C', band = d.capBand ?? '#3A2414';
      ctx.beginPath(); ctx.moveTo(-R * 1.45, R * 0.95); ctx.quadraticCurveTo(-R * 1.1, R * 0.62, 0, R * 0.64); ctx.quadraticCurveTo(R * 1.1, R * 0.62, R * 1.45, R * 0.95);
      ctx.quadraticCurveTo(R * 1.1, R * 0.78, 0, R * 0.8); ctx.quadraticCurveTo(-R * 1.1, R * 0.78, -R * 1.45, R * 0.95); ctx.closePath(); fillStroke(cc);
      ctx.beginPath(); ctx.moveTo(-R * 0.62, R * 0.78); ctx.quadraticCurveTo(-R * 0.7, R * 1.45, -R * 0.25, R * 1.5); ctx.quadraticCurveTo(0, R * 1.38, R * 0.25, R * 1.5);
      ctx.quadraticCurveTo(R * 0.7, R * 1.45, R * 0.62, R * 0.78); ctx.closePath(); fillStroke(cc);
      ctx.fillStyle = band; ctx.fillRect(-R * 0.63, R * 0.8, R * 1.26, R * 0.13);
      break;
    }
    case 'small-top-hat': { const cc = d.capColor ?? '#15151A', band = d.capBand ?? '#3A2A20';   // v6.3 banker's small topper
      ctx.beginPath(); ctx.ellipse(0, R * 0.74, R * 0.95, R * 0.13, 0, 0, Math.PI * 2); fillStroke(cc);
      ctx.beginPath(); ctx.moveTo(-R * 0.55, R * 0.76); ctx.lineTo(-R * 0.6, R * 1.42); ctx.quadraticCurveTo(0, R * 1.5, R * 0.6, R * 1.42); ctx.lineTo(R * 0.55, R * 0.76); ctx.closePath(); fillStroke(cc);
      ctx.fillStyle = band; ctx.fillRect(-R * 0.56, R * 0.8, R * 1.12, R * 0.14);
      ctx.beginPath(); ctx.moveTo(-R * 0.4, R * 1.0); ctx.lineTo(-R * 0.42, R * 1.35); ctx.lineWidth = 0.03; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke(); ctx.strokeStyle = o; ctx.lineWidth = 0.06; break; }
    case 'floppy-hat': { const cc = d.capColor ?? '#7A5434', band = d.capBand ?? '#3A2414';   // v6.3 driver's floppy felt hat, brim drooping
      ctx.beginPath(); ctx.moveTo(-R * 1.4, R * 0.5); ctx.quadraticCurveTo(-R * 1.0, R * 0.82, 0, R * 0.78); ctx.quadraticCurveTo(R * 1.0, R * 0.82, R * 1.42, R * 0.46); ctx.quadraticCurveTo(R * 1.0, R * 0.62, 0, R * 0.62); ctx.quadraticCurveTo(-R * 1.0, R * 0.64, -R * 1.4, R * 0.5); ctx.closePath(); fillStroke(cc);
      ctx.beginPath(); ctx.moveTo(-R * 0.66, R * 0.74); ctx.quadraticCurveTo(-R * 0.75, R * 1.38, -R * 0.1, R * 1.36); ctx.quadraticCurveTo(R * 0.72, R * 1.42, R * 0.66, R * 0.74); ctx.closePath(); fillStroke(cc);
      ctx.fillStyle = band; ctx.fillRect(-R * 0.66, R * 0.76, R * 1.32, R * 0.1); break; }
    case 'leather-cap': { const cc = d.capColor ?? '#5A3418';   // v6.3 driver's leather cap (goggles drawn on its band by the face pass)
      ctx.beginPath(); ctx.ellipse(0, R * 0.68, R * 0.98, R * 0.62, 0, Math.PI, 0, true); ctx.closePath(); fillStroke(cc);
      ctx.beginPath(); ctx.moveTo(R * 0.4, R * 0.66); ctx.quadraticCurveTo(R * 1.05, R * 0.58, R * 1.2, R * 0.46); ctx.quadraticCurveTo(R * 0.9, R * 0.74, R * 0.4, R * 0.76); fillStroke(shade(cc, -0.2));
      ctx.strokeStyle = shade(cc, -0.35); ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0, R * 1.28); ctx.lineTo(0, R * 0.7); ctx.stroke(); ctx.strokeStyle = o; ctx.lineWidth = 0.06; break; }
    case 'bonnet': { const cc = d.capColor ?? '#E9D9B8', band = d.capBand ?? '#B45309';   // v6.3 prairie bonnet framing the face
      ctx.beginPath(); ctx.moveTo(-R * 1.12, -R * 0.15); ctx.quadraticCurveTo(-R * 1.3, R * 1.25, 0, R * 1.32); ctx.quadraticCurveTo(R * 1.3, R * 1.25, R * 1.12, -R * 0.15); ctx.quadraticCurveTo(R * 0.95, R * 0.95, 0, R * 1.0); ctx.quadraticCurveTo(-R * 0.95, R * 0.95, -R * 1.12, -R * 0.15); ctx.closePath(); fillStroke(cc);
      ctx.strokeStyle = shade(cc, -0.25); ctx.lineWidth = 0.02; for (const k of [0.35, 0.65]) { ctx.beginPath(); ctx.ellipse(0, R * 0.2, R * (1.0 + k * 0.15), R * (0.8 + k * 0.35), 0, Math.PI * 1.05, Math.PI * 1.95, true); ctx.stroke(); }
      ctx.strokeStyle = band; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-R * 0.98, -R * 0.3); ctx.quadraticCurveTo(-R * 0.4, -R * 1.05, 0, -R * 1.02); ctx.stroke(); ctx.strokeStyle = o; ctx.lineWidth = 0.06; break; }
    case 'top-hat': ctx.beginPath(); roundRect(ctx, -R * 0.95, R * 0.7, R * 1.9, 0.12, 0.05); fillStroke('#111827'); ctx.beginPath(); roundRect(ctx, -R * 0.6, R * 0.75, R * 1.2, R * 0.85, 0.05); fillStroke('#111827'); ctx.fillStyle = accent; ctx.fillRect(-R * 0.6, R * 0.82, R * 1.2, 0.1); break;
    default: break;
  }
}


/**  a fabric print inside the body shape (figure units, y up, origin at the pelvis) */
export function drawPrint(ctx: CanvasRenderingContext2D, kind: string, col: string, TW: number, TH: number) {
  const x0 = -TW * 0.7, x1 = TW * 0.7, y0 = -0.3, y1 = TH + 0.1;
  ctx.save();
  if (kind === 'floral') {   // scattered 5-petal flowers with a yellow heart and two leaves, jittered rows
    let k = 0;
    for (let y = y0 + 0.05; y < y1; y += 0.2) for (let x = x0 + ((Math.round(y * 10) % 2) ? 0.1 : 0); x < x1; x += 0.22) {
      k++; const jx = x + 0.04 * Math.sin(k * 2.7), jy = y + 0.04 * Math.cos(k * 1.9), r = 0.045 + 0.012 * Math.sin(k * 1.3);
      ctx.fillStyle = '#3E8E4E'; for (const a of [0.6, 3.6]) { ctx.beginPath(); ctx.ellipse(jx + Math.cos(a + k) * r * 1.5, jy + Math.sin(a + k) * r * 1.5, r * 0.7, r * 0.3, a + k, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 + k; ctx.beginPath(); ctx.arc(jx + Math.cos(a) * r * 0.75, jy + Math.sin(a) * r * 0.75, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
      ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(jx, jy, r * 0.38, 0, Math.PI * 2); ctx.fillStyle = '#F2C230'; ctx.fill();
    }
  } else if (kind === 'plaid') {   // tartan: wide soft bands both ways + thin dark lines
    ctx.globalAlpha = 0.35; ctx.fillStyle = col;
    for (let x = x0; x < x1; x += 0.24) ctx.fillRect(x, y0, 0.1, y1 - y0);
    for (let y = y0; y < y1; y += 0.24) ctx.fillRect(x0, y, x1 - x0, 0.1);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = shade(col, -0.5); ctx.lineWidth = 0.01;
    for (let x = x0 + 0.17; x < x1; x += 0.24) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
    for (let y = y0 + 0.17; y < y1; y += 0.24) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  } else if (kind === 'stripes') {
    ctx.fillStyle = col; ctx.globalAlpha = 0.85; for (let y = y0; y < y1; y += 0.16) ctx.fillRect(x0, y, x1 - x0, 0.06);
  } else if (kind === 'dots') {
    ctx.fillStyle = col; let k = 0; for (let y = y0; y < y1; y += 0.13) for (let x = x0 + (k++ % 2) * 0.065; x < x1; x += 0.13) { ctx.beginPath(); ctx.arc(x, y, 0.022, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

/**  necklines, lapels, plackets, pockets, hems drawn ON the bean body */
function drawGarment(ctx: CanvasRenderingContext2D, d: CastDesign, TW: number, TH: number, accent: string) {
  const ink = C.outline, body = C.body, dk = shade(body, -0.22), lw = 0.022, g = d.garment;
  const stroke = () => { ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.stroke(); };
  const top = TH + 0.03, neckW = TW * 0.2;
  ctx.save(); ctx.lineCap = 'round';
  if (g === 'duster') {   // house dress: scalloped white lace round the neckline + a tiny bow, a soft hem frill
    ctx.beginPath(); ctx.moveTo(-TW * 0.36, top - 0.02); ctx.quadraticCurveTo(0, TH * 0.68, TW * 0.36, top - 0.02); ctx.quadraticCurveTo(0, TH * 0.86, -TW * 0.36, top - 0.02); ctx.fillStyle = SKIN; ctx.fill(); stroke();
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = -TW * 0.36 + u * TW * 0.72, y = top - 0.02 - Math.sin(u * Math.PI) * (top - TH * 0.68 - 0.02) * 0.5 - 0.02;
      ctx.beginPath(); ctx.arc(x, y - 0.015, 0.032, 0, Math.PI * 2); ctx.fillStyle = '#FFFDF6'; ctx.fill(); ctx.lineWidth = 0.008; ctx.strokeStyle = 'rgba(80,60,60,0.6)'; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-0.045, TH * 0.72, 0.04, 0.025, 0.4, 0, Math.PI * 2); ctx.ellipse(0.045, TH * 0.72, 0.04, 0.025, -0.4, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill(); stroke();
  } else if (g === 'blazer') {   // open jacket over a white shirt: shirt V, notched lapels, shirt buttons, breast pocket with a fold
    ctx.beginPath(); ctx.moveTo(-neckW, top); ctx.lineTo(neckW, top); ctx.lineTo(0, TH * 0.3); ctx.closePath(); ctx.fillStyle = d.inner ?? '#FBFBF7'; ctx.fill(); stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * neckW, top); ctx.lineTo(sd * 0.02, TH * 0.3); ctx.lineTo(sd * TW * 0.2, TH * 0.62); ctx.lineTo(sd * TW * 0.15, TH * 0.75); ctx.lineTo(sd * TW * 0.3, top - 0.02); ctx.closePath(); ctx.fillStyle = dk; ctx.fill(); stroke(); }
    for (let i = 0; i < 3; i++) disc(ctx, [0, TH * 0.62 - i * TH * 0.12], 0.018, '#FFFFFF', 0.008);
    ctx.beginPath(); ctx.moveTo(0, TH * 0.3); ctx.lineTo(0, -0.12); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
    roundRect(ctx, TW * 0.12, TH * 0.4, TW * 0.24, TH * 0.16, 0.015); ctx.fillStyle = shade(body, -0.08); ctx.fill(); stroke();
    ctx.beginPath(); ctx.moveTo(TW * 0.12, TH * 0.52); ctx.lineTo(TW * 0.36, TH * 0.52); ctx.lineWidth = 0.012; ctx.stroke();
  } else if (g === 'polo' || g === 'blouse') {   // pointed collar + placket with buttons (blouse: rounded collar)
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, TH * 0.86); ctx.lineTo(sd * neckW * 1.6, top + 0.02); if (g === 'polo') ctx.lineTo(sd * neckW * 1.2, TH * 0.78); else ctx.quadraticCurveTo(sd * neckW * 1.7, TH * 0.78, sd * 0.03, TH * 0.82); ctx.closePath(); ctx.fillStyle = d.inner ?? shade(body, 0.4); ctx.fill(); stroke(); }
    roundRect(ctx, -0.035, TH * 0.5, 0.07, TH * 0.34, 0.01); ctx.fillStyle = shade(body, -0.08); ctx.fill(); stroke();
    for (let i = 0; i < 2; i++) disc(ctx, [0, TH * 0.76 - i * TH * 0.14], 0.016, '#FFFFFF', 0.006);
  } else if (g === 'cardigan') {   // open knit cardigan over a blouse: inner panel, ribbed edges with buttons, knit hem
    ctx.beginPath(); ctx.moveTo(-neckW, top); ctx.lineTo(neckW, top); ctx.lineTo(TW * 0.12, -0.18); ctx.lineTo(-TW * 0.12, -0.18); ctx.closePath(); ctx.fillStyle = d.inner ?? '#FBFBF7'; ctx.fill(); stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * neckW, top); ctx.lineTo(sd * TW * 0.12, -0.18); ctx.lineWidth = 0.05; ctx.strokeStyle = shade(body, -0.15); ctx.stroke(); }
    for (let i = 0; i < 4; i++) disc(ctx, [-TW * 0.12 - 0.01 + (TH * 0.7 - i * TH * 0.2) * 0, TH * 0.7 - i * TH * 0.2], 0.02, shade(body, -0.45), 0.006);
    ctx.strokeStyle = shade(body, -0.25); ctx.lineWidth = 0.008; for (let x = -TW * 0.6; x < TW * 0.6; x += 0.035) { ctx.beginPath(); ctx.moveTo(x, -0.2); ctx.lineTo(x, -0.1); ctx.stroke(); }
  } else if (g === 'sando') {   // white tank top: scoop neck and deep armholes show the skin
    ctx.beginPath(); ctx.moveTo(-TW * 0.28, top); ctx.quadraticCurveTo(0, TH * 0.62, TW * 0.28, top); ctx.closePath(); ctx.fillStyle = SKIN; ctx.fill(); stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * TW * 0.5, TH * 0.82, TW * 0.13, TH * 0.22, 0, 0, Math.PI * 2); ctx.fillStyle = SKIN; ctx.fill(); stroke(); }
  } else if (g === 'toga') {   // graduation gown: front zip line, gold honour cord + stole down both sides
    ctx.beginPath(); ctx.moveTo(0, TH * 0.8); ctx.lineTo(0, -0.18); ctx.lineWidth = 0.012; ctx.strokeStyle = shade(body, 0.3); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * neckW, top); ctx.lineTo(sd * TW * 0.16, -0.1); ctx.lineWidth = 0.085; ctx.strokeStyle = accent; ctx.stroke(); ctx.lineWidth = 0.02; ctx.strokeStyle = shade(accent, 0.4); ctx.beginPath(); ctx.moveTo(sd * (neckW + 0.05), top - 0.03); ctx.lineTo(sd * (TW * 0.16 + 0.05), -0.05); ctx.stroke(); }
  } else if (g === 'hoodie') {   // hood behind the neck, drawstrings, kangaroo pocket
    ctx.beginPath(); ctx.moveTo(-TW * 0.36, top - 0.04); ctx.quadraticCurveTo(0, top + 0.12, TW * 0.36, top - 0.04); ctx.quadraticCurveTo(0, TH * 0.82, -TW * 0.36, top - 0.04); ctx.fillStyle = dk; ctx.fill(); stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.06, TH * 0.86); ctx.lineTo(sd * 0.07, TH * 0.6); ctx.lineWidth = 0.014; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-TW * 0.3, TH * 0.08); ctx.lineTo(-TW * 0.22, TH * 0.36); ctx.lineTo(TW * 0.22, TH * 0.36); ctx.lineTo(TW * 0.3, TH * 0.08); ctx.closePath(); ctx.fillStyle = shade(body, -0.08); ctx.fill(); stroke();
  }
  // every garment: two soft cloth folds near the hem
  ctx.strokeStyle = shade(body, -0.35); ctx.lineWidth = 0.012; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.moveTo(-TW * 0.3, TH * 0.12); ctx.quadraticCurveTo(-TW * 0.26, TH * 0.02, -TW * 0.2, -0.05); ctx.moveTo(TW * 0.28, TH * 0.16); ctx.quadraticCurveTo(TW * 0.3, TH * 0.04, TW * 0.24, -0.06); ctx.stroke();
  ctx.restore();
}
