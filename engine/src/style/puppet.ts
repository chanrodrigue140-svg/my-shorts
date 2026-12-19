/**
 * puppet.ts — NEXUS character definition
 * Purple 2D stickman: chaotic, expressive, physics-driven
 * Extend this file; never change Nexus's core colors.
 */

export const NEXUS_COLORS = {
  body: '#8B5CF6',       // Nexus Purple — NEVER change
  bodyDark: '#7C3AED',   // Depth / shadow
  outline: '#000000',    // All outlines
  eyes: '#FFFFFF',       // Eye whites
  pupil: '#000000',      // Pupils
  shoes: '#1a1a1a',      // Dark shoes
  blush: '#EC4899',      // Blush marks (pink)
  sweat: '#06B6D4',      // Sweat drops (cyan tint)
  aura: '#8B5CF6',       // Glow aura color
} as const;

export const NEXUS_PROPORTIONS = {
  headRadius: 0.14,       // 28% of canvas width / 2
  torsoWidth: 0.09,
  torsoHeight: 0.14,
  limbWidth: 0.012,
  eyeRadius: 0.038,
  pupilRadius: 0.016,
  shoeWidth: 0.055,
  shoeHeight: 0.028,
  outlineWidth: 0.008,   // 3px equivalent at 720px
} as const;

// Walk constant: walk = distanceTraveled * WALK_K
export const WALK_K = 2.8;

export type NexusExpression =
  | 'neutral'
  | 'shocked'
  | 'excited'
  | 'confused'
  | 'scared'
  | 'smug'
  | 'deadpan'
  | 'thinking'
  | 'laughing'
  | 'panic'
  | 'proud'
  | 'embarrassed'
  | 'horrified'
  | 'hyped'
  | 'mindblow'
  | 'angry'
  | 'sad' | 'worried' | 'tired'
  | 'forced' | 'teary' | 'crying' | 'nervous' | 'bitter' | 'eyeroll' | 'beam' | 'happy' | 'asleep';   //

export type NexusAction =
  | 'idle'
  | 'mano' | 'give' | 'sniff' | 'count' | 'bike-mime' | 'phone-happy' | 'peek' | 'palm-out' | 'grab' | 'read' | 'cook' | 'seat-give' | 'crank' | 'seat-eat' | 'seat-peek' | 'pour'
  | 'phone-panic'
  | 'buckle' | 'lick-stamp' | 'sign' | 'reins' | 'fist-shake' | 'nail-up' | 'unroll' | 'pat'
  | 'chop' | 'scoop' | 'cradle' | 'put-down'
  | 'measure' | 'duck-walk' | 'step-up' | 'pay' | 'sigh' | 'strut' | 'look-up' | 'beckon'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'point'
  | 'present'
  | 'examine'
  | 'eureka'
  | 'explode-brain'
  | 'mindblow'
  | 'thinking'
  | 'panic-run'
  | 'spin-out'
  | 'dramatic-fall'
  | 'double-take'
  | 'facepalm'
  | 'fourth-wall'
  | 'shocked-jump'
  | 'proud'
  | 'embarrassed'
  | 'horrified'
  | 'hyped'
  | 'smug'
  | 'sad-slump'
  | 'laugh';

export interface NexusProps {
  frame: number;
  fps?: number;

  // Position
  x?: number;
  y?: number;
  z?: number;
  scale?: number;
  flip?: boolean; // flip horizontal (walking left)

  // Animation
  action?: NexusAction;
  expression?: NexusExpression;
  walk?: number;      // cumulative walk distance (auto-cycles limbs)
  speed?: number;     // walk speed multiplier
  nerv?: number;      // 0–1, trembling nervousness (only above 0.5 visible)
  sweat?: boolean;    // show sweat drops
  aura?: boolean;     // show purple glow aura

  // Outfit
  outfit?: 'none' | 'labcoat' | 'hoodie' | 'gradcap' | 'sunglasses';
}

/**
 * Returns animation params for a given action + frame.
 * Use these to drive Three.js group positions/rotations.
 */
export function getNexusAnimParams(props: NexusProps) {
  const { frame, fps = 30, action = 'idle', walk = 0, speed = 1, nerv = 0 } = props;
  const t = frame / fps;

  // Breathing (always on)
  const breathY = Math.sin(t * Math.PI * 2 * 0.5) * 0.004;

  // Idle bounce (always on when idle/talking)
  const idleBounce = action === 'idle' ? Math.sin(t * Math.PI * 2 * 1.0) * 0.003 : 0;

  // Walk cycle
  const walkCycle = walk * WALK_K;
  const leftLegAngle = action === 'walk' || action === 'run'
    ? Math.sin(walkCycle) * (action === 'run' ? 0.6 : 0.4)
    : 0;
  const rightLegAngle = -leftLegAngle;
  const leftArmAngle = -leftLegAngle * 0.7;
  const rightArmAngle = -rightLegAngle * 0.7;

  // Jump
  const jumpProgress = action === 'jump'
    ? Math.min(1, (frame % (fps * 0.8)) / (fps * 0.8))
    : 0;
  const jumpY = action === 'jump'
    ? Math.sin(jumpProgress * Math.PI) * 0.25
    : 0;
  const squashY = action === 'jump'
    ? (jumpProgress < 0.1 || jumpProgress > 0.9 ? 0.85 : 1.0 + jumpProgress * 0.15)
    : 1.0;

  // Nervousness trembling
  const nervTremble = nerv > 0.5
    ? Math.sin(t * Math.PI * 2 * 12) * (nerv - 0.5) * 0.015
    : 0;

  // Panic run (exaggerated run)
  const panicCycle = action === 'panic-run' ? walk * WALK_K * 2 : 0;

  return {
    bodyY: breathY + idleBounce + jumpY + nervTremble,
    scaleY: squashY,
    leftLegAngle,
    rightLegAngle,
    leftArmAngle,
    rightArmAngle,
    panicCycle,
    breathY,
  };
}

/**
 * Returns eye/pupil params for an expression.
 */
export function getExpressionParams(expression: NexusExpression, frame: number, fps = 30) {
  const t = frame / fps;

  const base = {
    eyeScaleX: 1,
    eyeScaleY: 1,
    pupilOffsetX: 0,
    pupilOffsetY: 0,
    pupilScale: 1,
    browOffsetY: 0,
    browAngle: 0, // 0=flat, positive=raised, negative=furrowed
    mouthType: 'neutral' as string,
    blush: false,
  };

  switch (expression) {
    case 'shocked':
      return { ...base, eyeScaleX: 1.6, eyeScaleY: 1.6, pupilScale: 0.5, browOffsetY: 0.03, mouthType: 'shock' };
    case 'excited':
      return { ...base, eyeScaleX: 1.3, eyeScaleY: 1.3, browOffsetY: 0.025, browAngle: 0.2, mouthType: 'excited' };
    case 'confused':
      return { ...base, browAngle: 0.3, pupilOffsetX: -0.01, mouthType: 'squiggle' };
    case 'scared':
      return { ...base, eyeScaleX: 1.4, eyeScaleY: 1.2, pupilScale: 0.4, browAngle: -0.4, mouthType: 'scared' };
    case 'smug':
      return { ...base, eyeScaleY: 0.6, browAngle: 0.15, mouthType: 'smirk' };
    case 'deadpan':
      return { ...base, eyeScaleY: 0.5, browAngle: 0, mouthType: 'deadpan' };
    case 'thinking':
      return { ...base, pupilOffsetY: 0.015, browAngle: -0.1, mouthType: 'thinking' };
    case 'laughing':
      return { ...base, eyeScaleY: 0.3, browOffsetY: 0.02, mouthType: 'laugh', blush: true };
    case 'panic':
      return {
        ...base,
        eyeScaleX: 1.5,
        eyeScaleY: 1.5,
        pupilOffsetX: Math.sin(t * Math.PI * 2 * 8) * 0.02,
        browAngle: -0.5,
        mouthType: 'scream',
      };
    case 'angry':   // 2026-12-06 owner: angry = face flushes red + steam (drawn into the character, NexusFigure moodFx)
      return { ...base, eyeScaleX: 0.95, eyeScaleY: 0.75, mouthType: 'frown' };
    case 'worried': case 'tired':
    case 'sad':     // a tear runs down; brows up in the middle
      return { ...base, eyeScaleY: 0.85, pupilOffsetY: -0.02, mouthType: 'sad' };
    case 'proud':
      return { ...base, eyeScaleY: 0.7, browAngle: 0.1, mouthType: 'grin' };
    case 'embarrassed':
      return { ...base, eyeScaleY: 0.6, pupilOffsetX: 0.015, mouthType: 'nervous', blush: true };
    case 'horrified':
      return { ...base, eyeScaleX: 1.8, eyeScaleY: 1.8, pupilScale: 0.3, browAngle: -0.5, mouthType: 'horror' };
    case 'hyped':
      return { ...base, eyeScaleX: 1.2, eyeScaleY: 1.3, browOffsetY: 0.03, mouthType: 'excited' };
    case 'mindblow':
      const spin = t * Math.PI * 2 * 2;
      return {
        ...base,
        pupilOffsetX: Math.cos(spin) * 0.02,
        pupilOffsetY: Math.sin(spin) * 0.02,
        mouthType: 'shock',
        eyeScaleX: 1.3,
        eyeScaleY: 1.3,
      };
    default: // neutral
      return { ...base, mouthType: 'slight-smile' };
  }
}

// ════════════════════════════════════════════════════════════════════════
// POSE SOLVER (v1.1) — joint angles for the 2D Nexus figure (NexusFigure.tsx)
// Units: Nexus is ~4 units tall at scale 1. Angles in radians.
// arm.s shoulder: 0 = hanging down, + = raised outward/up (each arm mirrored)
// arm.e elbow bend: + = forearm folds up toward head
// leg.h hip swing: + = toward facing direction
// leg.k knee bend (shin folds back)
// The figure auto-grounds: the lowest foot always touches y = 0.
// ════════════════════════════════════════════════════════════════════════

export const FIG = {
  thigh: 0.62, shin: 0.6, hipW: 0.2, shoulderY: 0.95, shoulderW: 0.36,
  upper: 0.72, fore: 0.72, torsoH: 1.05, torsoW: 0.78, neck: 0.1,
  headR: 0.86, shoeH: 0.2, limb: 0.13,
} as const;

export interface Limb { s: number; e: number }
export interface Leg { h: number; k: number }

export type Fx = 'sweat' | 'question' | 'lightbulb' | 'stars' | 'aura' | 'blush' | 'exclaim' | 'sparkle' | 'pointcam' | 'egg' | 'wound' | 'bandage' | 'socks' | 'slippers' | 'bare' | 'hood' | 'bite' | 'scratch';   // kagat: hood up, two neck marks (troupe.ts head)
export type Held = 'magnifier' | 'letter' | 'bottle' | 'phone' | 'clipboard' | 'megaphone' | 'crystal' | 'crate' | 'shell' | 'map' | 'brush' | 'saw' | 'camera' | 'chalk' | 'ruler' | 'sack' | 'bread' | 'coin' | 'bills' | 'candy' | 'goo' | 'popcorn' | 'hammer' | 'axe' | 'dropper' | 'plate' | 'syringe' | 'scissors' | 'pudding' | 'scanner' | 'wrapper' | 'newspaper' | 'banana' | 'sword' | 'medbottle' | 'winebottle' | 'colaglass' | 'colabottle' | 'spoon' | 'leafnut' | 'masher' | 'fork' | 'candle' | 'ketchup' | 'peso' | 'bente' | 'receipt' | 'diyaryo' | 'milk' | 'langka' | 'ube' | 'flan' | 'pinipig' | 'paddle' | 'parcel' | 'pen' | 'stamp' | 'bill' | 'notice' | 'hands' | 'none';   // 'hands' = load-carrying hands, no drawn prop (the load is a real 3D prop)

export interface Pose {
  armL: Limb; armR: Limb; legL: Leg; legR: Leg;
  lean: number;        // torso tilt (+ = toward facing)
  headTilt: number;
  lift: number;        // world units above ground (jumps)
  squash: number;      // vertical scale (1 = rest)
  shake: number;       // horizontal tremble offset
  expression: NexusExpression;
  look: [number, number]; // pupil target (-1..1)
  blink?: boolean;     // eyes shut this frame (poseFromTrack)
  pupil: number;       // pupil scale multiplier (key-fact widen)
  fx: Fx[];
  held: Held;
  hairLag: number;     // secondary motion of the hair tuft (-1..1)
  handL?: 'open' | 'point' | 'fist';
  handR?: 'open' | 'point' | 'fist';
  /** v2.3: hand targets in FIGURE units (x right of facing, y up from ground). Arms are solved (2-bone IK) to reach them. */
  reachL?: [number, number] | [number, number, number];   // figure point the hand grips; optional 3rd = blend weight 0..1
  reachR?: [number, number] | [number, number, number];
  /** v4.11 talking mouth : open 0..1 per frame, mood picks the mouth shape + brows */
  talk?: { open: number; mood: string };
  /** v7 custom face for this moment : overrides the expression's eyes/brows/mouth */
  face?: { eyeScaleX?: number; eyeScaleY?: number; pupilScale?: number; browOffsetY?: number; brows?: [number, number]; mouth?: string; blush?: boolean };
  /** v4.12: dropper drip / syringe plunger phase 0..1 (cradle) */
  drip?: number;
  /** forward(+)/back(-) arm swing angles [L, R] in figure x (walk/run), added to the arms by drawNexus */
  swing?: [number, number];
}

export interface ActionOpts {
  dist?: number;     // distance travelled (walk/run) in world units / scale
  dir?: number;      // facing for walking (1 right, -1 left)
  amount?: number;   // generic intensity
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const easeOutBack = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const t = clamp01(x) - 1; return 1 + c3 * t * t * t + c1 * t * t; };

export const restPose = (): Pose => ({
  armL: { s: 0.2, e: 0.18 }, armR: { s: 0.2, e: 0.18 },
  legL: { h: -0.07, k: 0 }, legR: { h: 0.07, k: 0 },
  lean: 0, headTilt: 0, lift: 0, squash: 1, shake: 0,
  expression: 'neutral', look: [0, 0], pupil: 1, fx: [], held: 'none', hairLag: 0,
});

/** Stride-matched walk: phase advances with distance → zero foot sliding. */
function walkLegs(p: Pose, phase: number, amp: number, kneeAmp: number) {
  const a = Math.sin(phase), b = Math.sin(phase + Math.PI);
  p.legR = { h: a * amp, k: kneeAmp * Math.max(0, Math.cos(phase)) };
  p.legL = { h: b * amp, k: kneeAmp * Math.max(0, Math.cos(phase + Math.PI)) };
}

/**
 * Pose for an action at local time tau (seconds since the action started).
 * Global t drives always-on breathing / idle bounce.
 */
export function actionPose(action: NexusAction | string, tau: number, t: number, o: ActionOpts = {}): Pose {
  const p = restPose();
  const breath = Math.sin(t * Math.PI * 2 * 0.5);
  const bounce = (Math.sin(t * Math.PI * 2 * 1.0) + 1) * 0.5;
  p.squash = 1 + breath * 0.012;
  // no head bob; feet stay planted, the body breathes and slowly shifts its weight
  p.lift = 0; void bounce;
  const sway = Math.sin(t * Math.PI * 2 * 0.23);
  p.lean = sway * 0.035; p.headTilt = -sway * 0.03 + Math.sin(t * Math.PI * 2 * 0.37) * 0.015;   // 2026-12-07 nobody is frozen: the whole figure sways a few degrees
  p.legL.h -= sway * 0.02; p.legR.h -= sway * 0.02;
  p.armL.s += breath * 0.03; p.armR.s += breath * 0.03;

  switch (action) {
    case 'walk': {
      // (bible/refs.md §3): a new pose on EVERY frame. Noodle legs bend at the knee on the pass,
      // the body drops on each contact and rises on the pass, the whole figure rocks foot to foot, the hair trails.
      const ph = (o.dist ?? 0) * WALK_K;
      walkLegs(p, ph, 0.5, 0.75);
      const sw = Math.sin(ph);
      p.armL = { s: 0.12, e: 0.1 }; p.armR = { s: 0.12, e: 0.1 };
      p.swing = [-sw * 0.6, sw * 0.6];                // arms against the legs
      p.lift = 0.05 * (0.5 + 0.5 * Math.cos(ph * 2)); p.squash = 1 - 0.018 * Math.cos(ph * 2 + Math.PI);
      p.lean = 0.05 + 0.035 * sw; p.headTilt = -0.04 * Math.sin(ph - 0.5);
      p.hairLag = -0.4 + 0.3 * Math.sin(ph * 2 - 0.8);
      break;
    }
    case 'tiptoe': { // sneaking out (tetano): knees high, one foot at a time, both hands up at the chest (they carry something)
      const ph = (o.dist ?? 0) * WALK_K * 1.25;
      walkLegs(p, ph, 0.42, 1.5);
      p.armL = ikArm(0.12, 0.62); p.armR = ikArm(0.12, 0.62);
      p.lean = 0.14 + 0.04 * Math.sin(ph); p.lift = 0.05 * Math.abs(Math.cos(ph)); p.headTilt = -0.05;
      break;
    }
    case 'limp': { // the right foot hurts: a short step on it, the body drops over the good leg, a hand on the thigh
      const ph = (o.dist ?? 0) * WALK_K, sw = Math.sin(ph);
      walkLegs(p, ph, 0.32, 0.55); p.legR.h *= 0.45;
      p.armR = ikArm(0.2, 0.05); p.armL = { s: 0.7 + 0.2 * sw, e: 0.3 };
      p.lean = 0.05 + 0.17 * Math.max(0, sw); p.squash = 1 - 0.05 * Math.max(0, sw); p.headTilt = -0.08 * sw;
      break;
    }
    case 'lie': { // flat on the back (cast `roll` lays the card down): straight legs, arms along the body, only the breath moves
      p.legL = { h: -0.05, k: 0 }; p.legR = { h: 0.05, k: 0 }; p.armL = { s: 0.04, e: 0.02 }; p.armR = { s: 0.04, e: 0.02 };
      p.lean = 0; p.headTilt = 0; p.squash = 1 + breath * 0.01;
      break;
    }
    case 'sleep': { // asleep on the back, the card laid FLAT on the bed (Act.sleep): head dropped to one side, hands resting on the hips, slow deep breath (refs refs 2026-12-08)
      const b = Math.sin(t * Math.PI * 2 * 0.22), k = b * Math.abs(b) * 0.4 + b * 0.6;
      p.legL = { h: -0.1, k: 0 }; p.legR = { h: 0.12, k: 0 }; p.armL = { s: 0.42, e: 0.95 }; p.armR = { s: 0.42, e: 0.95 };
      p.lean = 0; p.headTilt = 0.6 + 0.035 * k; p.squash = 1 + 0.028 * k;
      break;
    }
    case 'run':
    case 'panic-run': {
      const ph = (o.dist ?? 0) * WALK_K * 0.64;
      walkLegs(p, ph, 0.8, 1.2);
      p.lean = 0.2; p.lift = Math.abs(Math.sin(ph)) * 0.12; p.hairLag = -1;
      if (action === 'panic-run') {
        p.armL = { s: 2.4 + Math.sin(t * 18) * 0.5, e: 0.4 };
        p.armR = { s: 2.4 + Math.cos(t * 18) * 0.5, e: 0.4 };
        p.expression = 'panic';
      } else {
        p.armL = { s: 0.3 + Math.sin(ph) * 0.6, e: 1.2 };
        p.armR = { s: 0.3 - Math.sin(ph) * 0.6, e: 1.2 };
      }
      break;
    }
    case 'point': { p.handR = 'point';
      const k = easeOutBack(tau / 0.3);
      p.armR = { s: 0.2 + 1.35 * k, e: 0.18 * (1 - k) };
      p.lean = 0.05 * k;
      break;
    }
    case 'point-up': { p.handR = 'point';
      const k = easeOutBack(tau / 0.3);
      p.armR = { s: 0.2 + 2.5 * k, e: 0.1 };
      p.look = [0.4, 1];
      break;
    }
    case 'point-camera': {
      const k = easeOutBack(tau / 0.3);
      const cam = ikArm(0.25, 1.0);
      p.armR = { s: lerp(0.2, cam.s, k), e: lerp(0.18, cam.e, k) }; p.fx = ['pointcam'];
      p.look = [0, 0];
      break;
    }
    case 'present': {
      const k = easeOutBack(tau / 0.45);
      p.armR = { s: 0.4 + 1.0 * k, e: 0.25 };
      p.armL = { s: 0.3 + 0.5 * k, e: 0.5 };
      p.lean = -0.04 * k;
      break;
    }
    case 'examine': {
      const k = ease(tau / 0.4);
      p.lean = 0.22 * k;
      p.armR = { s: 0.6 + 0.9 * k, e: -0.15 };
      p.armL = ikArm(-0.1, 0.3);
      p.held = 'magnifier';
      p.expression = 'thinking';
      p.look = [0.8, -0.3];
      break;
    }
    case 'thinking': {
      const k = ease(tau / 0.35);
      const chin = ikArm(-0.12, CHIN), cross = ikArm(-0.25, 0.45);
      p.armR = { s: lerp(0.2, chin.s, k), e: lerp(0.18, chin.e, k) };
      p.armL = { s: lerp(0.2, cross.s, k), e: lerp(0.18, cross.e, k) };
      p.headTilt = 0.12 * k;
      p.expression = 'thinking';
      p.look = [0.4, 0.9];
      p.fx = ['question'];
      break;
    }
    case 'shrug': {
      const k = easeOutBack(tau / 0.3);
      p.armL = { s: 0.2 + 0.8 * k, e: -1.1 * k };
      p.armR = { s: 0.2 + 0.8 * k, e: -1.1 * k };
      p.headTilt = 0.18 * k;
      p.lift = 0.04 * k;
      p.expression = 'confused';
      p.fx = ['question'];
      break;
    }
    case 'step-up': {
      // climb onto a step / into a vehicle (moves.board): dip (anticipation) -> lead knee high + hand grabs the rail
      // above -> push up, the back leg trails -> settle onto both feet (0.8 s)
      const u = tau / 0.8;
      const dip = u < 0.2 ? ease(u / 0.2) : 1 - ease((u - 0.2) / 0.15);
      const up = u < 0.15 ? 0 : u < 0.55 ? ease((u - 0.15) / 0.4) : 1 - ease((u - 0.7) / 0.3);
      p.squash = 1 - 0.08 * dip;
      p.legL = { h: -0.05 - 0.3 * up, k: 0.3 * dip + 0.5 * up };
      p.legR = { h: 0.05 + 0.55 * up, k: 0.4 * dip + 1.1 * up };
      p.armR = { s: 0.2 + 2.0 * Math.max(up, dip * 0.4), e: 0.3 };
      p.armL = { s: 0.2 - 0.4 * up, e: 0.5 };
      p.lean = 0.08 + 0.18 * Math.max(up, dip); p.headTilt = 0.06 * up; p.hairLag = up > 0.5 ? 0.6 : -0.4;
      break;
    }
    case 'jump':
    case 'eureka':
    case 'shocked-jump': {
      // anticipate → stretch → peak → squash on land → settle
      const T = 0.62;
      const u = tau / T;
      if (u < 0.18) { const c = u / 0.18; p.squash = 1 - 0.18 * ease(c); p.legL.k = p.legR.k = 0.9 * ease(c); p.legL.h = -0.35 * ease(c); p.legR.h = 0.35 * ease(c); }
      else if (u < 0.82) { const c = (u - 0.18) / 0.64; p.lift = Math.sin(c * Math.PI) * 0.9; p.squash = 1 + 0.14 * Math.sin(c * Math.PI * 0.5 + 0.2) * (1 - c); p.legL.k = p.legR.k = 0.5; p.hairLag = c < 0.5 ? -1 : 1; }
      else if (u < 1.05) { const c = (u - 0.82) / 0.23; p.squash = 1 - 0.2 * Math.sin(c * Math.PI); p.legL.k = p.legR.k = 0.7 * Math.sin(c * Math.PI); p.legL.h = -0.25; p.legR.h = 0.25; }
      const air = u > 0.12 && u < 1.0;
      if (action === 'shocked-jump') {
        const hh = ikArm(0.82, HEAD_C + 0.15);
        p.armL = air ? { s: 2.7, e: -0.2 } : hh;
        p.armR = air ? { s: 2.7, e: -0.2 } : hh;
        p.expression = 'shocked'; p.pupil = 0.6; p.fx = ['exclaim'];
      } else {
        p.armR = { s: air ? (action === 'jump' ? 1.9 : 2.8) : 1.6, e: 0.3 }; p.armL = { s: air ? 1.2 : 0.6, e: -0.4 };   // jump: arm out, not up (2.8 crosses the eye on the big heads)
        p.expression = action === 'eureka' ? 'excited' : 'hyped';
        if (action === 'eureka') p.fx = ['lightbulb'];
      }
      break;
    }
    case 'double-take': {
      // look away (0–0.35s) → snap back with shock face
      if (tau < 0.35) { p.look = [-1, 0.2]; p.headTilt = -0.15; p.expression = 'neutral'; }
      else { const k = easeOutBack((tau - 0.35) / 0.15); p.look = [0.6, 0]; p.headTilt = 0.1 * (1 - k); p.expression = 'shocked'; p.armL = { s: 1.2 * k, e: 1.4 }; p.armR = { s: 1.2 * k, e: 1.4 }; p.lean = -0.1 * k; p.fx = ['exclaim']; }
      break;
    }
    case 'hyped': { p.handR = 'fist';
      const pump = Math.abs(Math.sin(tau * Math.PI * 3));
      p.armR = { s: 2.4 + pump * 0.4, e: 0.8 - pump * 0.5 };
      p.armL = ikArm(0.4, 0.12);
      p.lift = pump * 0.18; p.expression = 'hyped'; p.fx = ['aura'];
      break;
    }
    case 'proud': {
      const k = easeOutBack(tau / 0.35);
      const hip = ikArm(0.4, 0.12);
      p.armL = { s: lerp(0.2, hip.s, k), e: lerp(0.18, hip.e, k) }; p.armR = { ...p.armL };
      p.lean = -0.07 * k; p.expression = 'proud'; p.fx = ['sparkle'];
      break;
    }
    case 'smug': {
      const k = ease(tau / 0.35);
      const a1 = ikArm(-0.3, 0.55), a2 = ikArm(-0.25, 0.68);
      p.armL = { s: lerp(0.2, a1.s, k), e: lerp(0.18, a1.e, k) }; p.armR = { s: lerp(0.2, a2.s, k), e: lerp(0.18, a2.e, k) };
      p.lean = -0.09 * k; p.headTilt = -0.08 * k; p.expression = 'smug';
      break;
    }
    case 'facepalm': {
      const k = easeOutBack(tau / 0.25);
      const face = ikArm(-0.05, HEAD_C - 0.05);
      p.armR = { s: lerp(0.2, face.s, k), e: lerp(0.18, face.e, k) }; p.headTilt = 0.15 * k;
      p.shake = tau > 0.25 ? Math.sin(tau * 50) * 0.03 * Math.max(0, 1 - (tau - 0.25) * 2) : 0;
      p.expression = 'deadpan';
      break;
    }
    case 'fourth-wall': {
      p.look = [0, 0]; p.expression = 'deadpan'; p.lift = 0; p.squash = 1 + breath * 0.006;
      break;
    }
    case 'embarrassed': {
      const shuffle = Math.sin(tau * Math.PI * 3) * 0.12;
      p.armL = ikArm(-0.02, 0.25); p.armR = ikArm(-0.02, 0.3);
      p.legR = { h: 0.07 + shuffle, k: Math.max(0, shuffle) * 2 };
      p.headTilt = 0.14; p.look = [0.9, -0.5]; p.expression = 'embarrassed'; p.fx = ['blush'];
      break;
    }
    case 'horrified': {
      const k = ease(tau / 0.5);
      p.lean = -0.18 * k; p.armL = { s: 1.2, e: 1.2 }; p.armR = { s: 1.2, e: 1.2 };
      p.expression = 'horrified'; p.pupil = 0.5; p.shake = Math.sin(t * 24) * 0.012;
      break;
    }
    case 'poke': {
      // jab forward then recoil (amount: 1 = hard surface recoil, 0 = soft sink)
      const hard = (o.amount ?? 1) > 0.5;
      const jab = tau < 0.18 ? ease(tau / 0.18) : hard ? Math.max(0, 1 - (tau - 0.18) * 4) : Math.max(0.6, 1 - (tau - 0.18) * 0.8);
      p.armR = { s: 0.3 + 1.2 * jab, e: 0.6 * (1 - jab) };
      p.lean = 0.1 * jab;
      if (hard && tau > 0.18 && tau < 0.6) { p.shake = Math.sin(tau * 80) * 0.02; p.expression = 'shocked'; p.fx = ['stars']; }
      else p.expression = hard ? 'neutral' : 'excited';
      break;
    }
    case 'saw': { // push-pull sawing, leaning over the work
      const k = ease(tau / 0.25); const st = Math.sin(t * 13);
      p.armR = ikArm(0.32 + st * 0.13, 0.42); p.armL = ikArm(0.28, 0.38); p.handR = 'fist';
      p.lean = 0.22 * k; p.held = 'saw'; p.shake = st * 0.004;
      break;
    }
    case 'paint': { // brush strokes up and down on a surface in front
      const k = ease(tau / 0.25); const st = Math.sin(t * 9);
      p.armR = ikArm(0.42, 0.5 + st * 0.16); p.armL = ikArm(0.15, 0.3); p.handR = 'fist';
      p.lean = 0.1 * k; p.held = 'brush';
      break;
    }
    case 'salute': { // right hand snaps to the brow, chest out
      const k = easeOutBack(tau / 0.25);
      const brow = ikArm(-0.02, CHIN + 0.42);
      p.armR = { s: lerp(0.2, brow.s, k), e: lerp(0.18, brow.e, k) }; p.handR = 'open';
      p.lean = -0.05 * k; p.lift = 0; p.expression = 'proud';
      break;
    }
    case 'chop': { // v4.12 two-handed axe chop : raise 0-0.4 s, tremble 0.4-1.5, swing 1.5-1.62, impact at 1.62 s, recover
      const rest = ikArm(0.35, 0.45), up = ikArm(0.25, 2.3), down = ikArm(1.43, 0.05);
      let arm: Limb, ln = 0;
      if (tau < 0.4) { const k = ease(tau / 0.4); arm = lerpLimb(rest, up, k); ln = -0.14 * k; }
      else if (tau < 1.5) { arm = { s: up.s + Math.sin(tau * 40) * 0.025, e: up.e }; ln = -0.16; p.shake = Math.sin(tau * 47) * 0.004; }
      else if (tau < 1.62) { const k = (tau - 1.5) / 0.12; arm = lerpLimb(up, down, k * k); ln = lerp(-0.16, 0.32, k); }
      else if (tau < 2.05) { arm = down; ln = 0.32; const d = 1 - (tau - 1.62) / 0.43; p.shake = Math.sin(tau * 95) * 0.03 * d; p.squash = 1 - 0.04 * d; }
      else { const k = ease((tau - 2.05) / 0.8); arm = lerpLimb(down, rest, k); ln = lerp(0.32, 0.05, k); }
      p.armL = { ...arm }; p.armR = { ...arm }; p.handL = 'fist'; p.handR = 'fist';
      p.legL = { h: -0.28, k: 0.25 }; p.legR = { h: 0.3, k: 0.2 }; p.lean = ln; p.lift = 0; p.held = 'axe';
      break;
    }
    case 'scoop': { // v4.12 bend down, both hands under the bird, rise and hold it at the chest
      const low = ikArm(0.75, -0.3), chest = ikArm(0.1, 0.75), rest = ikArm(0.3, 0.4);
      const d = tau < 0.6 ? ease(tau / 0.4) : 1 - ease((tau - 0.6) / 0.45);
      const arm = tau < 0.6 ? lerpLimb(rest, low, ease(tau / 0.4)) : lerpLimb(low, chest, ease((tau - 0.6) / 0.45));
      p.armL = { ...arm }; p.armR = { ...arm }; p.handL = 'open'; p.handR = 'open';
      p.legL = { h: -0.5 * d, k: 1.2 * d }; p.legR = { h: 0.55 * d, k: 1.3 * d }; p.lean = 0.38 * d + 0.08; p.lift = 0;
      break;
    }
    case 'put-down': { // v4.12 the reverse: from the chest down into a box, then straighten up
      const low = ikArm(0.8, -0.1), chest = ikArm(0.1, 0.75), rest = ikArm(0.3, 0.4);
      const d = tau < 0.6 ? ease(tau / 0.5) : 1 - ease((tau - 0.6) / 0.5);
      const arm = tau < 0.6 ? lerpLimb(chest, low, ease(tau / 0.5)) : lerpLimb(low, rest, ease((tau - 0.6) / 0.5));
      p.armL = { ...arm }; p.armR = { ...arm }; p.handL = 'open'; p.handR = 'open';
      p.legL = { h: -0.35 * d, k: 0.8 * d }; p.legR = { h: 0.4 * d, k: 0.9 * d }; p.lean = 0.34 * d; p.lift = 0;
      break;
    }
    case 'cradle': { // v4.12 bird held in the left arm at the chest, right hand above it with a dropper (drips) or a syringe
      const k = ease(tau / 0.4);
      p.armL = ikArm(0.12, 0.72); p.handL = 'open';
      const syr = (o.amount ?? 0) > 0.5;
      const hand = syr ? ikArm(0.75, 1.55) : ikArm(0.78, 1.8);
      p.armR = lerpLimb(ikArm(0.3, 0.4), hand, k); p.handR = 'fist';
      p.drip = tau < 0.4 ? 0 : ((tau - 0.4) * (syr ? 0.5 : 1.25)) % 1;
      p.lean = 0.06; p.look = [0.6, -0.6]; p.lift = 0; p.held = syr ? 'syringe' : 'dropper';
      break;
    }
    case 'carry': { // both hands hold a load at the chest; walks if dist moves (held: 'crate' | 'shell')
      const ph = (o.dist ?? 0) * WALK_K;
      if (o.dist) walkLegs(p, ph, 0.38, 0.45);
      const hold = ikArm(0.06, 0.72 + (o.dist ? Math.abs(Math.sin(ph)) * 0.03 : 0));
      p.armL = { ...hold }; p.armR = { ...hold }; p.handL = 'open'; p.handR = 'open';
      p.lean = 0.1; p.lift = 0; if (!p.held || p.held === 'none') p.held = 'crate';
      break;
    }
    case 'hold-up': {
      // holds an object up high in the right hand
      const k = easeOutBack(tau / 0.35);
      p.armR = { s: 0.2 + 2.2 * k, e: 0.4 }; p.armL = ikArm(0.4, 0.12);
      p.expression = 'excited';
      break;
    }
    case 'deliver': {
      const k = easeOutBack(tau / 0.4);
      p.armR = { s: 0.3 + 1.1 * k, e: 0.5 * (1 - k) + 0.1 }; p.lean = 0.12 * k;
      p.held = tau < 0.55 ? 'letter' : 'none';
      p.expression = 'proud';
      break;
    }
    case 'crouch': {
      const k = ease(tau / 0.3);
      p.legL = { h: -0.5 * k, k: 1.3 * k }; p.legR = { h: 0.6 * k, k: 1.4 * k };
      p.armR = { s: 0.6 + 0.4 * k, e: 0.9 }; p.armL = { s: 0.4, e: 1.6 };
      p.lean = 0.2 * k;
      break;
    }
    case 'reach-flail': {
      p.armR = { s: 1.5 + Math.sin(t * 16) * 0.3, e: 0.1 };
      p.armL = { s: 2.3 + Math.cos(t * 16) * 0.4, e: 0.5 };
      p.lean = 0.25; p.expression = 'panic'; p.fx = ['sweat'];
      break;
    }
    case 'laugh': {
      const k = ease(tau / 0.3);
      p.lean = 0.25 * k; p.armL = ikArm(0.15, 0.35); p.armR = ikArm(0.15, 0.35);
      p.lift = Math.abs(Math.sin(tau * 14)) * 0.08; p.expression = 'laughing';
      break;
    }
    case 'sit':
    case 'scroll': {
      // side-sit: thighs forward, shins down (feet stay on the floor). Seat height = sitSeatHeight().
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 };
      p.lean = -0.05; p.lift = 0; p.squash = 1 + breath * 0.008;
      if (action === 'scroll') {
        const thumb = Math.max(0, Math.sin(t * Math.PI * 2 * 1.4)) * 0.06;
        p.armR = ikArm(0.12, 0.62 + thumb); p.armL = ikArm(-0.05, 0.5);
        p.held = 'phone'; p.look = [0.2, -0.7]; p.expression = 'deadpan';
      } else { p.armL = ikArm(0.45, 0.05); p.armR = ikArm(0.45, 0.05); }
      break;
    }
    case 'wave': { // christmas-drop (2026-12-01): waving at a plane overhead; both arms up (amount 1 = one arm, the other relaxed), hands swing side to side
      const k = easeOutBack(tau / 0.35);
      const sw = Math.sin(t * 8.5), sw2 = Math.sin(t * 8.5 + 1.3);
      p.armR = { s: 0.2 + (2.45 + sw * 0.35) * k, e: 0.25 + sw2 * 0.35 * k };
      if ((o.amount ?? 0) >= 1) p.armL = ikArm(-0.15, 0.7);
      else p.armL = { s: 0.2 + (2.45 - sw * 0.35) * k, e: 0.25 - sw2 * 0.35 * k };
      p.lean = sw * 0.015 * k; p.lift = 0.008 * (0.5 + 0.5 * Math.sin(t * 17)) * k;
      break;
    }
    case 'raise-hand': {
      const k = easeOutBack(tau / 0.35);
      p.armR = { s: 0.2 + 2.6 * k, e: 0.15 + Math.sin(t * 9) * 0.15 * k }; p.expression = 'excited';
      break;
    }
    case 'phone-panic': { // v5 pudding : phone at the ear, free hand flails/grabs hair, sweat, jitter
      const k = ease(tau / 0.2);
      const ear = ikArm(0.78, HEAD_C - 0.1);   // hand beside the head (0.2 put the phone over his eye)
      p.armR = { s: lerp(0.2, ear.s, k), e: lerp(0.18, ear.e, k) }; p.held = 'phone';
      p.armL = { s: lerp(0.2, 2.5 + Math.sin(t * 13) * 0.35, k), e: lerp(0.18, 0.6 + Math.cos(t * 11) * 0.35, k) };
      p.lean = -0.08 * k; p.shake = Math.sin(t * 26) * 0.012; p.headTilt = Math.sin(t * 7) * 0.05;
      p.expression = 'panic'; p.fx = ['sweat'];
      break;
    }
    case 'shiver': {
      p.armL = ikArm(-0.2, 0.75); p.armR = ikArm(-0.2, 0.7);
      p.shake = Math.sin(t * 24) * 0.018; p.legL.k = 0.15; p.legR.k = 0.15;
      p.expression = 'scared'; p.fx = ['sweat']; p.look = [Math.sin(t * 2.5) * 0.6, 0];
      break;
    }
    case 'storm': { p.handR = 'point';
      // fast angry stride + pointing
      const ph = (o.dist ?? 0) * WALK_K;
      walkLegs(p, ph, 0.55, 0.6);
      p.armR = { s: 1.5, e: 0 }; p.armL = { s: 0.2 - Math.sin(ph) * 0.4, e: 0.5 };
      p.lean = 0.14; p.lift = 0; p.expression = 'smug';
      break;
    }
    case 'scold': { p.handR = 'point';
      const wag = Math.sin(t * 14) * 0.18;
      p.armR = { s: 2.1 + wag, e: 0.5 }; p.armL = ikArm(0.4, 0.12);
      p.lean = 0.08; p.expression = 'smug';
      break;
    }
    case 'tug': { p.handL = 'fist'; p.handR = 'fist';
      // both hands forward pulling, leaning back, straining
      const pull = Math.sin(t * 6) * 0.05;
      p.armL = { s: 1.35, e: -0.15 }; p.armR = { s: 1.45, e: -0.1 };
      p.lean = -0.22 + pull; p.legL = { h: -0.3, k: 0.3 }; p.legR = { h: 0.35, k: 0.1 };
      p.expression = 'scared'; p.shake = Math.sin(t * 22) * 0.01;
      break;
    }
    // ── v4.3 (Shadow Tax): new moves, real acting, no stickers
    case 'measure': { // kneel, lay the ruler along the ground in front, squint at it
      const k = ease(tau / 0.4);
      p.legL = { h: -0.6 * k, k: 1.5 * k }; p.legR = { h: 0.75 * k, k: 1.6 * k };
      p.armR = { s: 0.75 + Math.sin(t * 1.6) * 0.05, e: 0.05 }; p.armL = { s: 0.5, e: 1.3 };
      p.lean = 0.32 * k; p.look = [0.5, -0.8]; p.headTilt = 0.08;
      break;
    }
    case 'duck-walk': { // crouched waddle, elbows out like wings, side-to-side bob
      const ph = (o.dist ?? 0) * WALK_K * 1.6;
      p.legL = { h: -0.45 + Math.sin(ph) * 0.25, k: 1.35 }; p.legR = { h: 0.5 - Math.sin(ph) * 0.25, k: 1.4 };
      p.armL = { s: 0.55 + Math.sin(ph) * 0.15, e: 1.6 }; p.armR = { s: 0.55 - Math.sin(ph) * 0.15, e: 1.6 };
      p.lean = 0.28; p.headTilt = Math.sin(ph) * 0.08; p.lift = Math.abs(Math.sin(ph)) * 0.03;
      break;
    }
    case 'pay': { // reluctant: hand reaches out, hesitates, drops the coin
      const k = ease(tau / 0.5), back = tau > 0.9 ? ease((tau - 0.9) / 0.4) : 0;
      p.armR = { s: 0.3 + 1.0 * k - 0.6 * back, e: 0.3 - 0.2 * k }; p.handR = 'open';
      p.armL = { s: 0.2, e: 0.4 }; p.lean = 0.06 * k; p.look = [0.6, -0.3];
      if (tau < 0.9) p.held = 'coin';
      break;
    }
    case 'sigh': { // slow inhale, long exhale, shoulders and head drop
      const inh = Math.min(1, tau / 0.5), exh = tau > 0.5 ? ease((tau - 0.5) / 0.9) : 0;
      p.squash = 1 + 0.03 * inh - 0.06 * exh; p.headTilt = 0.18 * exh; p.lean = 0.1 * exh;
      p.armL = { s: 0.12, e: 0.1 }; p.armR = { s: 0.12, e: 0.1 }; p.look = [0.2, -0.6 * exh];
      break;
    }
    case 'strut': { // proud slow walk, chest out, big arm swing
      const ph = (o.dist ?? 0) * WALK_K;
      walkLegs(p, ph, 0.42, 0.45);
      p.armL = { s: 0.25 + Math.sin(ph) * 0.5, e: 0.3 }; p.armR = { s: 0.25 - Math.sin(ph) * 0.5, e: 0.3 };
      p.lean = -0.1; p.headTilt = -0.06; p.look = [0.3, 0.2];
      break;
    }
    case 'look-up': { // slowly tilt back to look up at something huge
      const k = ease(tau / 0.8);
      p.lean = -0.14 * k; p.look = [0.1, 0.9 * k]; p.headTilt = -0.12 * k; p.armL = { s: 0.2, e: 0.3 }; p.armR = { s: 0.25, e: 0.4 };
      break;
    }
    case 'beckon': { // curl the finger: come here
      p.armR = { s: 1.1, e: 1.0 + Math.max(0, Math.sin(t * 5)) * 0.6 }; p.handR = 'point'; p.lean = -0.03;
      break;
    }
    case 'seat-offer':
    case 'seat-smug': { // v4.13 seated (same legs as 'sit') + offer / hold the thing up near the face
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; p.lift = 0; p.lean = -0.04;
      const k = easeOutBack(tau / 0.35);
      if (action === 'seat-offer') { p.armR = lerpLimb(ikArm(0.45, 0.05), ikArm(0.9, 0.85), k); p.handR = 'open'; p.armL = ikArm(0.45, 0.05); }
      else { p.armR = lerpLimb(ikArm(0.45, 0.05), ikArm(0.55, 1.45), k); p.handR = 'open'; p.armL = ikArm(0.4, 0.1); p.expression = 'smug'; }
      break;
    }
    case 'show-ten': { // v4.13 both open hands up at head height, fingers spread: "ten!"
      const k = easeOutBack(tau / 0.3), w = Math.sin(t * 6) * 0.04;
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.75, 1.75 + w), k); p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.75, 1.75 - w), k);
      p.handR = 'open'; p.handL = 'open'; p.lean = -0.03;
      break;
    }
    case 'sweep': { // v4.13 pudding: one arm sweeps a whole shelf toward the body (reach far + high, pull back across), lean in
      const c = tau % 1.1, u = c < 0.35 ? ease(c / 0.35) : c < 0.75 ? 1 - ease((c - 0.35) / 0.4) : 0;
      p.armR = ikArm(lerp(0.3, 1.25, u), lerp(0.5, 0.95, u)); p.handR = 'open';
      p.armL = ikArm(0.45, 0.35); p.handL = 'open';
      p.lean = 0.08 + 0.22 * u; p.legL = { h: -0.2, k: 0.15 }; p.legR = { h: 0.25, k: 0.1 };
      break;
    }
    case 'knock': { // v4.13 three brisk knocks with the right fist at head height, then wait
      const k = ease(tau / 0.2), n = tau < 1.0 ? Math.max(0, Math.sin(Math.max(0, tau - 0.2) * Math.PI * 3.75)) : 0;
      p.armR = ikArm(lerp(0.3, 0.85 + 0.12 * n, k), lerp(0.4, 1.25, k)); p.handR = 'fist';
      p.armL = ikArm(0.3, 0.4); p.lean = 0.05 + 0.04 * n;
      break;
    }
    case 'snip': { // v4.13 scissors at the chest, blades open/close ~3 per second; amount 1 = tired (slower, droop)
      const tired = (o.amount ?? 0) > 0.5, k = ease(tau / 0.3);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.62, 0.72), k); p.handR = 'fist';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.55, 0.6), k); p.handL = 'open';
      p.drip = (tau * (tired ? 1.6 : 3.0)) % 1; p.held = 'scissors'; p.lean = 0.12 + (tired ? 0.08 : 0); p.headTilt = tired ? 0.12 : 0.04; p.look = [0.5, -0.6];
      break;
    }
    case 'scan': { // v4.13 cashier: scanner pointed forward-down at the belt, small beeping dips
      const still = (o.amount ?? 0) > 0.5, k = still ? 1 : ease(tau / 0.3), b = still ? 0 : Math.max(0, Math.sin(tau * Math.PI * 2.4)); // amount 1 = frozen mid-scan
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.7, 0.55 - 0.06 * b), k); p.handR = 'fist';
      p.armL = ikArm(0.45, 0.45); p.held = 'scanner'; p.lean = 0.06; p.look = [0.6, -0.5];
      break;
    }
    case 'offer': { // v4.13 hold the held thing out toward someone at chest height
      const k = easeOutBack(tau / 0.35);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.95, 0.75), k); p.handR = 'open';
      p.armL = ikArm(0.3, 0.4); p.lean = 0.07 * k;
      break;
    }
    case 'slash': { // v5.1 coca-cola: one-handed sword slash; the sword is ALREADY raised at tau 0 (hook frame = mid-action), tremble, swing 0.55-0.67 s, follow-through
      const up = ikArm(-0.15, 2.25), down = ikArm(1.2, 0.15), rest = ikArm(0.4, 0.4);
      let arm: Limb, ln = 0;
      if (tau < 0.55) { arm = { s: up.s + Math.sin(tau * 38) * 0.02, e: up.e }; ln = -0.12; }
      else if (tau < 0.67) { const k = (tau - 0.55) / 0.12; arm = lerpLimb(up, down, k * k); ln = lerp(-0.12, 0.3, k); }
      else if (tau < 1.1) { arm = down; ln = 0.3; const d = 1 - (tau - 0.67) / 0.43; p.shake = Math.sin(tau * 90) * 0.02 * d; }
      else { const k = ease((tau - 1.1) / 0.6); arm = lerpLimb(down, rest, k); ln = lerp(0.3, 0.05, k); }
      p.armR = arm; p.handR = 'fist'; p.armL = ikArm(-0.2, 0.5); p.handL = 'fist';
      p.legL = { h: -0.3, k: 0.25 }; p.legR = { h: 0.35, k: 0.2 }; p.lean = ln; p.lift = 0; p.held = 'sword';
      break;
    }
    case 'struck': { // v5.1 hit across the chest: jolt back, a hand flies to the chest, the other arm flings up, stagger
      const k = easeOutBack(Math.min(1, tau / 0.2));
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.05, 0.7), k); p.handR = 'open';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(-0.5, 1.3), k); p.handL = 'open';
      p.lean = -0.25 * k + (tau > 0.2 ? Math.sin(tau * 6) * 0.03 : 0); p.shake = tau < 0.4 ? Math.sin(tau * 80) * 0.02 * (1 - tau / 0.4) : 0;
      p.legL = { h: -0.35 * k, k: 0.3 * k }; p.legR = { h: 0.2 * k, k: 0.15 * k };
      break;
    }
    case 'clutch': { // v5.1 wince: hand pressed to the chest, hunched, small trembles
      const k = ease(tau / 0.3);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.02, 0.72), k); p.handR = 'open';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.1, 0.5), k); p.handL = 'fist';
      p.lean = 0.16 * k + Math.sin(tau * 30) * 0.006; p.headTilt = 0.1 * k;
      break;
    }
    // -- v6.2 mailbank (2026-11-30): the mailman's knees, stamps, signing, wagons, notices --
    case 'buckle': { // drops the two-handed parcel (0-0.25), knees give way, grabs his lower back and wobbles
      const d = ease(tau / 0.25), b = ease((tau - 0.2) / 0.3);
      const hold = ikArm(0.06, 0.72);
      p.armL = lerpLimb(hold, ikArm(0.35, 0.35), d); p.handL = 'open';
      p.armR = lerpLimb(hold, ikArm(-0.3, 0.95), b); p.handR = 'open';
      p.held = p.held === 'hands' ? 'hands' : tau < 0.22 ? 'parcel' : 'none';   // 'hands' = the load is a real 3D prop (mailbank v5)
      const wob = Math.sin(tau * 9) * 0.12 * b;
      p.legL = { h: -0.25 * b + wob, k: 0.9 * b }; p.legR = { h: 0.3 * b - wob, k: 0.95 * b };
      p.lean = 0.12 + 0.18 * b; p.shake = Math.sin(t * 22) * 0.01 * b; p.headTilt = 0.1 * b;
      p.expression = 'panic'; p.fx = b > 0.5 ? ['sweat'] : [];
      break;
    }
    case 'lick-stamp': { // stamp to the tongue (0-0.45), then SLAP it down on the parcel in front (0.55), hold
      const up = tau < 0.45 ? ease(tau / 0.25) : 1 - ease((tau - 0.45) / 0.12);
      const down = ease((tau - 0.45) / 0.12);
      p.armR = lerpLimb(lerpLimb(ikArm(0.3, 0.4), ikArm(0.22, CHIN + 0.02), up), ikArm(0.82, 0.72), down * (1 - up)); p.handR = down > 0.5 ? 'open' : 'fist';
      p.armL = ikArm(0.6, 0.62); p.handL = 'open';
      p.held = down > 0.8 ? 'none' : 'stamp'; p.headTilt = -0.1 * up; p.lean = 0.12 * down;
      if (tau > 0.56 && tau < 0.62) p.shake = 0.012;
      p.look = up > 0.5 ? [0.3, -0.5] : [0.6, -0.7];
      break;
    }
    case 'sign': { // writes his name on a clipboard held out by someone in front: little loops with a pen
      const k = ease(tau / 0.25), w = tau * Math.PI * 2 * 2.2;
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.72 + Math.sin(w) * 0.05, 0.78 + Math.cos(w * 1.7) * 0.025), k); p.handR = 'fist';
      p.armL = ikArm(0.35, 0.45); p.lean = 0.14 * k; p.held = 'pen'; p.look = [0.6, -0.7];
      break;
    }
    case 'reins': { // wagon driver on the bench: reins in both fists, bounced by the road; amount 1 = a bump (jolt up)
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 };
      const bump = (o.amount ?? 0) > 0.5 ? Math.max(0, Math.sin(clamp01(tau / 0.4) * Math.PI)) : 0;
      const bob = Math.abs(Math.sin(t * 7)) * 0.02;
      p.armL = ikArm(0.62, 0.68 + bob); p.armR = ikArm(0.68, 0.72 + bob); p.handL = 'fist'; p.handR = 'fist';
      p.lift = bump * 0.18; p.lean = 0.06 - bump * 0.1; p.headTilt = -bump * 0.12;
      break;
    }
    case 'fist-shake': { // angry: right fist up, shaking; left fist keeps the reins (amount 1 = seated)
      if ((o.amount ?? 0) > 0.5) { p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; }
      const k = easeOutBack(tau / 0.25), sh = Math.sin(t * 20);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(1.15 + sh * 0.04, 1.62 + sh * 0.08), k); p.handR = 'fist';   // v6.3: fist out past the face, never over it
      p.armL = ikArm(0.6, 0.65); p.handL = 'fist'; p.lean = 0.1; p.shake = sh * 0.006;
      break;
    }
    case 'nail-up': { // holds a notice flat on the wall in front (left) and hammers its top (right), ~2 hits/s
      const k = ease(tau / 0.25), c = (tau * 2.0) % 1, u = c < 0.6 ? ease(c / 0.6) : 1 - ((c - 0.6) / 0.4) ** 2;
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(1.2, 1.05), k); p.handL = 'open';   // v6.3: notice + hammer at chest height in front, clear of the face
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(1.25, lerp(1.25, 1.7, u)), k); p.handR = 'fist';
      p.held = 'hammer'; p.lean = 0.08; p.look = [0.6, 0.5];
      if (c > 0.97 || c < 0.04) p.shake = 0.01;
      break;
    }
    case 'unroll': { // both fists hold the top of a long bill at the chest; it unrolls down to the shoes (drip = length 0..1)
      const k = ease(tau / 0.2);
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.55, 1.05), k); p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.7, 1.05), k);
      p.handL = 'fist'; p.handR = 'fist'; p.held = 'bill'; p.drip = ease((tau - 0.15) / 0.7); p.look = [0.6, -0.4];
      break;
    }
    case 'pat': { // proud pats on something at chest height in front (a wall, a parcel)
      const k = ease(tau / 0.25), c = Math.max(0, Math.sin(tau * Math.PI * 2 * 1.8));
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.85, 0.9 + c * 0.08), k); p.handR = 'open';
      p.armL = ikArm(-0.25, 0.85); p.handL = 'open'; p.lean = -0.04;
      break;
    }
    case 'drink': { // v5.1 lift the held cup/bottle to the mouth, tip it, lower (amount 1 = gulp it all). pose.drip = tilt of the held drawing
      const T = (o.amount ?? 0) > 0.5 ? 1.6 : 1.0;
      const rest = ikArm(0.45, 0.5), mouth = ikArm(0.2, CHIN + 0.05);
      const k = tau < 0.3 ? ease(tau / 0.3) : tau < T ? 1 : 1 - ease((tau - T) / 0.35);
      p.armR = lerpLimb(rest, mouth, k); p.handR = 'fist'; p.drip = k;
      p.armL = ikArm(0.3, 0.4); p.headTilt = -0.14 * k; p.lean = -0.04 * k;
      break;
    }
    case 'pour': { // v5.1 hold a bottle out over a pot and tip it neck-down (drip = tilt)
      const k = ease(tau / 0.35);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.85, 1.05), k); p.handR = 'fist'; p.drip = k;
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.55, 0.65), k); p.handL = 'open';
      p.lean = 0.12 * k; p.look = [0.7, -0.6];
      break;
    }
    case 'stir': { // v5.1 long paddle in a pot in front, both hands circle
      const k = ease(tau / 0.3), a = tau * Math.PI * 2 * 0.9;
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.7 + Math.cos(a) * 0.12, 0.75 + Math.sin(a) * 0.06), k); p.handR = 'fist';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.55 + Math.cos(a) * 0.1, 1.0 + Math.sin(a) * 0.05), k); p.handL = 'fist';
      p.lean = 0.14 + Math.cos(a) * 0.03; p.held = 'paddle'; p.look = [0.6, -0.7];
      break;
    }
    case 'pound': { // v5.1 hammer down onto the bench in front, ~2.5 hits/s (cracking nuts)
      const k = ease(tau / 0.2), c = (tau * 2.5) % 1, u = c < 0.6 ? ease(c / 0.6) : 1 - ((c - 0.6) / 0.4) ** 2;
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.85, lerp(0.45, 1.0, u)), k); p.handR = 'fist';
      p.armL = ikArm(0.55, 0.5); p.handL = 'open'; p.lean = 0.12; p.held = 'hammer'; p.look = [0.6, -0.7];
      if (c > 0.97 || c < 0.04) p.shake = 0.01;
      break;
    }
    case 'cough': { // v5.1 fist to the mouth, body jerks forward
      const k = ease(tau / 0.25), c = Math.max(0, Math.sin(tau * Math.PI * 2 * 1.6));
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.18, CHIN - 0.02), k); p.handR = 'fist';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.1, 0.55), k); p.handL = 'open';
      p.lean = 0.08 + 0.12 * c * c; p.headTilt = 0.06 * c;
      break;
    }
    case 'shaky-reach': { // v5.1 hand reaching out slowly, trembling
      const k = ease(tau / 0.6);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.85, 0.7), k); p.armR.s += Math.sin(tau * 45) * 0.03; p.handR = 'open';
      p.armL = ikArm(0.2, 0.45); p.lean = 0.1 * k;
      break;
    }
    case 'receive': { // v5.1 open palm held out, waiting for coins
      const k = easeOutBack(tau / 0.35);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.8, 0.55), k); p.handR = 'open';
      p.armL = ikArm(0.3, 0.4); p.lean = 0.05 * k; p.headTilt = 0.08;
      break;
    }
    case 'paint-high': { // v5.1 brush strokes up high (painting a shop sign above the head)
      const k = ease(tau / 0.25), st = Math.sin(t * 8);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.5 + st * 0.18, 1.9), k); p.handR = 'fist';
      p.armL = ikArm(0.2, 0.5); p.held = 'brush'; p.lean = -0.05; p.look = [0.4, 0.8];
      break;
    }
    case 'weigh': { // v5.1 one thing in each hand at chest height, looking from one to the other (leaf + nut)
      const k = easeOutBack(tau / 0.35), sw = Math.sin(tau * 2.2);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.75, 0.9 + sw * 0.08), k); p.handR = 'open';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.45, 0.9 - sw * 0.08), k); p.handL = 'open';
      p.look = [sw * 0.7, 0.1]; p.held = 'leafnut';
      break;
    }
    case 'mash': { // v5.2 banana ketchup: potato-masher pumping down into a bowl in front, 2 strokes/s, the other hand steadies the bowl
      const k = ease(tau / 0.2), c = (tau * 2.0) % 1, u = c < 0.45 ? ease(c / 0.45) : 1 - ease((c - 0.45) / 0.55);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.72, lerp(0.95, 0.55, u)), k); p.handR = 'fist';
      p.armL = lerpLimb(ikArm(0.3, 0.4), ikArm(0.6, 0.5), k); p.handL = 'open';
      p.lean = 0.12 + 0.06 * u; p.held = 'masher'; p.look = [0.6, -0.7];
      break;
    }
    case 'shake': { // v5.2 shakes the held bottle upside down over a plate, hard, then a disappointed tap
      const k = ease(tau / 0.2), sh = Math.sin(tau * 26);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.7 + sh * 0.06, 0.95 + sh * 0.1), k); p.handR = 'fist'; p.drip = 1;
      p.armL = ikArm(0.3, 0.4); p.lean = 0.08; p.look = [0.6, -0.6];
      break;
    }
    case 'eat': { // v5.2 fork from the plate to the mouth, chew
      const T = 0.9, c = tau % T, toMouth = c < 0.35 ? ease(c / 0.35) : c < 0.6 ? 1 : 1 - ease((c - 0.6) / 0.3);
      p.armR = lerpLimb(ikArm(0.7, 0.55), ikArm(0.2, CHIN + 0.02), toMouth); p.handR = 'fist';
      p.armL = ikArm(0.35, 0.45); p.held = 'fork'; p.headTilt = -0.06 * toMouth; p.lean = 0.05;
      break;
    }
    // ── v4.15 FB aguinaldo : Pinoy Christmas actions ──
    case 'mano': { // the kid bows, takes the elder's hand and touches it to the forehead (0-0.3 reach, 0.3-0.7 bow + hand to brow, hold, 1.2 up)
      const r = ease(tau / 0.3), b = ease((tau - 0.3) / 0.35) * (1 - ease((tau - 1.25) / 0.3));
      p.armR = lerpLimb(lerpLimb(ikArm(0.3, 0.4), ikArm(0.95, 0.85), r), ikArm(0.72, HEAD_C - 0.25), b); p.handR = 'fist';
      p.armL = ikArm(0.25, 0.35); p.lean = 0.32 * b + 0.06 * r; p.headTilt = 0.18 * b; p.expression = b > 0.3 ? 'proud' : 'excited';
      break;
    }
    case 'give': { // reach the held thing out, a little reluctant (hesitate, then give), keep the arm out
      const k = ease(tau / 0.25), h = Math.sin(clamp01((tau - 0.25) / 0.4) * Math.PI) * 0.08, g2 = easeOutBack((tau - 0.6) / 0.3);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.6 + 0.35 * clamp01(g2) - h, 0.8), k); p.handR = 'open';
      p.armL = ikArm(0.3, 0.4); p.lean = 0.05 + 0.05 * clamp01(g2);
      if (!p.held || p.held === 'none') p.held = 'peso';
      break;
    }
    case 'seat-give': { // seated (rocking chair) + reach out with the bill
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; p.lift = 0; p.lean = 0.02;
      const k = easeOutBack(tau / 0.35);
      p.armR = lerpLimb(ikArm(0.45, 0.05), ikArm(0.95, 0.8), k); p.handR = 'open'; p.armL = ikArm(0.45, 0.05);
      if (!p.held || p.held === 'none') p.held = 'peso';
      break;
    }
    case 'sniff': { // bill under the nose, head back, eyes shut in bliss, a slow inhale
      const k = ease(tau / 0.35), inh = 0.5 + 0.5 * Math.sin(tau * 3.2);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.55, HEAD_C - 0.55), k); p.handR = 'fist';
      p.armL = ikArm(0.2, 0.5); p.lean = -0.1 * k; p.headTilt = -0.14 * k; p.squash = 1 + 0.02 * inh * k; p.expression = 'proud';
      p.held = 'bente';
      break;
    }
    case 'count': { // seated on the bed counting bills: left hand holds the stack, right thumb flicks one per ~0.33 s
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; p.lift = 0; p.lean = 0.12;
      const fl = Math.max(0, Math.sin(tau * Math.PI * 6));
      p.armL = ikArm(0.55, 0.62); p.handL = 'open'; p.armR = ikArm(0.5 + 0.12 * fl, 0.7 + 0.08 * fl); p.handR = 'fist';
      p.held = 'peso'; p.look = [0.4, -0.6]; p.expression = 'excited';
      break;
    }
    case 'bike-mime': { // kneeling/sitting kid "rides": fists on invisible handlebars, legs pedal, bounce
      p.legL = { h: 1.0 + 0.25 * Math.sin(t * 6), k: 1.2 + 0.2 * Math.cos(t * 6) }; p.legR = { h: 1.0 - 0.25 * Math.sin(t * 6), k: 1.2 - 0.2 * Math.cos(t * 6) };
      const bar = ikArm(0.85, 0.85 + 0.02 * Math.sin(t * 6));
      p.armL = bar; p.armR = bar; p.handL = 'fist'; p.handR = 'fist'; p.lean = 0.18; p.lift = 0.02 * (0.5 + 0.5 * Math.sin(t * 6)); p.expression = 'hyped'; // smooth bob (abs() made a sharp bounce = flicker on close-ups)
      break;
    }
    case 'phone-happy': { // pretend phone at the ear, chatting, free hand waves
      const k = ease(tau / 0.2);
      const ear = ikArm(0.78, HEAD_C - 0.1);
      p.armR = { s: lerp(0.2, ear.s, k), e: lerp(0.18, ear.e, k) }; p.held = 'phone';
      p.armL = ikArm(0.6 + 0.08 * Math.sin(t * 3.5), 0.9); p.handL = 'open'; p.headTilt = 0.1 * k; p.expression = 'excited';
      break;
    }
    case 'peek': { // hiding behind something: crouched, leaning out sideways, hands tucked
      const k = ease(tau / 0.3);
      p.legL = { h: -0.35 * k, k: 0.9 * k }; p.legR = { h: 0.45 * k, k: 1.0 * k };
      p.armL = ikArm(0.2, 0.75); p.armR = ikArm(0.35, 0.8); p.handL = 'fist'; p.handR = 'fist';
      p.lean = 0.28 * k; p.headTilt = 0.15 * k + Math.sin(t * 3) * 0.03; p.expression = 'scared';
      break;
    }
    case 'palm-out': { // "akin na": open palm held out, steady, firm
      const k = easeOutBack(tau / 0.3);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.95, 0.72), k); p.handR = 'open';
      p.armL = ikArm(0.32, 0.55); p.lean = 0.04 * k;
      break;
    }
    case 'grab': { // reach out, close the fist on it, pull it back to the pocket
      const r = ease(tau / 0.25), back = ease((tau - 0.4) / 0.35);
      p.armR = lerpLimb(lerpLimb(ikArm(0.3, 0.4), ikArm(1.0, 0.7), r), ikArm(0.35, 0.3), back); p.handR = 'fist';
      p.armL = ikArm(0.3, 0.45); p.lean = 0.1 * r * (1 - back);
      if (tau > 0.3 && tau < 0.8) p.held = 'peso';
      break;
    }
    case 'read': { // standing/sitting reader: paper held up in front of the chest with both hands
      p.armR = ikArm(0.62, 0.95); p.armL = ikArm(0.55, 0.9); p.handR = 'fist'; p.handL = 'fist'; p.look = [0.4, -0.2];
      if (!p.held || p.held === 'none') p.held = 'diyaryo';
      break;
    }
    case 'cook': { // stirring a pot in front: small circles with the right hand, left on the hip
      const c = tau * Math.PI * 2 * 1.2;
      p.armR = ikArm(0.78 + Math.cos(c) * 0.08, 0.62 + Math.sin(c) * 0.04); p.handR = 'fist';
      p.armL = ikArm(0.45, 0.25); p.lean = 0.08; p.look = [0.5, -0.6];
      break;
    }
    // ── v4.15 FB halo-halo ──
    case 'crank': { // turning a hand-crank wheel in front at chest height (ice shaver): big circles, the body rocks with it
      const c = tau * Math.PI * 2 * 0.9;
      p.armR = ikArm(0.8 + Math.cos(c) * 0.16, 0.75 + Math.sin(c) * 0.16); p.handR = 'fist';
      p.armL = ikArm(0.6, 0.55); p.handL = 'open'; p.lean = 0.1 + Math.cos(c) * 0.03; p.look = [0.5, -0.5];
      break;
    }
    case 'seat-eat': { // seated, spoon from the glass to the mouth ~every 1.6 s, chew in between
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; p.lift = 0;
      const c = (tau % 1.6) / 1.6, up = c < 0.35 ? ease(c / 0.35) : c < 0.55 ? 1 : 1 - ease((c - 0.55) / 0.35);
      p.armR = lerpLimb(ikArm(0.8, 0.55), ikArm(0.42, HEAD_C - 0.6), up); p.handR = 'fist'; p.held = 'spoon';
      p.armL = ikArm(0.75, 0.5); p.handL = 'open'; p.lean = 0.06 + 0.04 * up; p.headTilt = -0.04 * up;
      p.look = up > 0.5 ? [0.2, 0.0] : [0.6, -0.6]; p.squash = 1 + 0.012 * Math.sin(tau * 14) * (c > 0.55 ? 1 : 0);
      break;
    }
    case 'seat-peek': { // seated, leaning way down to look at the bottom of the glass
      p.legL = { h: 1.45, k: 1.45 }; p.legR = { h: 1.6, k: 1.6 }; p.lift = 0;
      const k = ease(tau / 0.5);
      p.lean = 0.38 * k; p.headTilt = 0.28 * k; p.look = [0.8, -0.8]; p.armR = ikArm(0.85, 0.55); p.armL = ikArm(0.7, 0.5); p.handR = 'open'; p.handL = 'open';
      break;
    }
    case 'pour-glass': { // (FB halohalo 'pour', renamed in the cloud merge 2026-11-30) // tip the held thing (milk can) forward and down over a bowl, hold the pour
      const k = ease(tau / 0.3);
      p.armR = lerpLimb(ikArm(0.3, 0.4), ikArm(0.95, 0.95), k); p.handR = 'fist'; p.armL = ikArm(0.35, 0.5);
      p.lean = 0.12 * k; p.look = [0.7, -0.6];
      if (!p.held || p.held === 'none') p.held = 'milk';
      break;
    }
    case 'idle':
    default: {
      // v4.3 : idle is never a statue — slow weight shift, glances around,
      // a small head tilt, hands drifting. Phase differs per character (seeded by o.dist offset) so a crowd never moves in sync.
      const ph = (o.amount ?? 0) * 7 + t;
      p.lean = Math.sin(ph * 1.1) * 0.07;                    // serye (refs/set4): a visible sway, ~3x v4.3
      p.headTilt = Math.sin(ph * 0.84 + 1.3) * 0.1;
      p.look = [Math.sin(ph * 0.33) * 0.55 + (Math.sin(ph * 1.7) > 0.93 ? 0.3 : 0), Math.sin(ph * 0.27 + 0.6) * 0.15];
      p.armL = { s: p.armL.s + Math.sin(ph * 1.2) * 0.09, e: p.armL.e + Math.sin(ph * 1.0 + 2) * 0.1 };
      p.armR = { s: p.armR.s + Math.sin(ph * 1.0 + 1) * 0.09, e: p.armR.e + Math.sin(ph * 0.9) * 0.1 };
      break;
    }
  }
  return p;
}

/** World-space seat height (top of cushion) that matches the 'sit' pose at a given figure scale. */
export const sitSeatHeight = (scale: number) => {
  const footY = -(FIG.thigh * Math.cos(1.45) + FIG.shin * Math.cos(0));
  return ((-footY + FIG.shoeH * 0.55) - 0.1) * scale;
};

/**
 * 2-bone arm IK. Target is relative to the pelvis (x outward for that arm, y up).
 * Returns shoulder/elbow angles in the FK convention (forearm angle = s - e).
 */
export function ikArm(tx: number, ty: number): Limb {
  const sx = FIG.shoulderW, sy = FIG.shoulderY;
  const L1 = FIG.upper, L2 = FIG.fore;
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const dMax = L1 + L2 - 1e-3, dMin = Math.abs(L1 - L2) + 0.05;
  if (d > dMax) { dx *= dMax / d; dy *= dMax / d; d = dMax; }
  if (d < dMin) { const k = dMin / Math.max(d, 1e-4); dx *= k; dy *= k; d = dMin; }
  const phi = Math.atan2(dx, -dy);
  const alpha = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const s = phi + alpha;
  const ex = Math.sin(s) * L1, ey = -Math.cos(s) * L1;
  const theta = Math.atan2(dx - ex, -(dy - ey));
  return { s, e: s - theta };
}
const HEAD_C = FIG.torsoH + FIG.neck + FIG.headR;
const CHIN = HEAD_C - FIG.headR * 0.8;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpLimb = (a: Limb, b: Limb, k: number): Limb => ({ s: lerp(a.s, b.s, k), e: lerp(a.e, b.e, k) });
const lerpLeg = (a: Leg, b: Leg, k: number): Leg => ({ h: lerp(a.h, b.h, k), k: lerp(a.k, b.k, k) });

/** Blend pose a→b. k may overshoot past 1 (easeOutBack) for limb follow-through. */
export function blendPose(a: Pose, b: Pose, k: number): Pose {
  const kk = Math.max(0, k);
  const kl = Math.min(1, kk);
  return {
    ...b,
    armL: lerpLimb(a.armL, b.armL, kk), armR: lerpLimb(a.armR, b.armR, kk),
    legL: lerpLeg(a.legL, b.legL, kl), legR: lerpLeg(a.legR, b.legR, kl),
    lean: lerp(a.lean, b.lean, kk), headTilt: lerp(a.headTilt, b.headTilt, kk),
    swing: a.swing || b.swing ? [lerp(a.swing?.[0] ?? 0, b.swing?.[0] ?? 0, kk), lerp(a.swing?.[1] ?? 0, b.swing?.[1] ?? 0, kk)] : undefined,
    lift: lerp(a.lift, b.lift, kl), squash: lerp(a.squash, b.squash, kl),
    look: [lerp(a.look[0], b.look[0], kl), lerp(a.look[1], b.look[1], kl)],
    pupil: lerp(a.pupil, b.pupil, kl),
    hairLag: lerp(a.hairLag, b.hairLag, kl) + (kk - kl) * 2,
    expression: kl < 0.35 ? a.expression : b.expression,
    fx: kl < 0.5 ? a.fx : b.fx,
    held: kl < 0.5 ? a.held : b.held,
    handL: kl < 0.5 ? a.handL : b.handL, handR: kl < 0.5 ? a.handR : b.handR,
  };
}

// ── Action track: a list of timed beats per scene ─────────────────────────
export interface Beat {
  f: number;                      // start frame (scene-local)
  a: NexusAction | string;        // action id
  ex?: NexusExpression;           // expression override
  look?: [number, number];
  fx?: Fx[];
  held?: Held;
  amount?: number;
  /** v2.3 timing: 'snap' (4 f) for shocks/takes, 'normal' (7 f), 'slow' (16 f) for sad/tired moves. */
  tempo?: 'snap' | 'normal' | 'slow' | 'cut';   // cut: a new scene, in the new pose at once (no blend, wind-up, settle or blink)
  /** v2.3: hold the pose still (a held beat / freeze take); only breathing continues. */
  freeze?: boolean;
  /** v4.11: speak until this frame (quoted lines). mood: calm | angry | laugh | shout. Pair with a matching `ex`. */
  say?: number;
  mood?: 'calm' | 'angry' | 'laugh' | 'shout';
  /** v7: invent a face for this beat (any mix of eye size, lids, brow [inner, outer] lift, mouth shape, blush) */
  face?: { eyeScaleX?: number; eyeScaleY?: number; pupilScale?: number; browOffsetY?: number; brows?: [number, number]; mouth?: string; blush?: boolean };
}

export interface Track { beats: Beat[]; pace?: number; pulses?: number[]; voice?: number[]; motion?: [number, number][] } // motion (Blender cards): per frame [turn speed 0..1, attention 0..1] from cast.views // voice: per-frame mouth opening from the voiceover (tools/voice/mouth_env.py) // pulses: key-fact frames (pupils widen)

export function poseFromTrack(track: Track, frame: number, fps: number, dist: number): Pose {
  const beats = track.beats;
  let i = 0;
  for (let j = 0; j < beats.length; j++) if (beats[j].f <= frame) i = j;
  // per-character tempo (Act tempo=: 0.75 slow/heavy .. 1.3 quick); scales every phase below
  const pace = track.pace ?? 1;
  const make = (b: Beat, fr: number) => {
    const tau = b.freeze ? 0 : Math.max(0, (fr - b.f) / fps) * pace;
    const p = actionPose(b.a, tau, (b.freeze ? b.f / fps : fr / fps) * pace, { dist, amount: b.amount });
    if (b.freeze) p.squash = 1 + Math.sin(fr / fps * Math.PI * 2 * 0.35) * 0.008; // only breathing
    if (b.ex) p.expression = b.ex;
    if (b.look) p.look = b.look;
    if (b.fx) p.fx = b.fx;
    if (b.held) p.held = b.held;
    if (b.face) p.face = b.face;
    return p;
  };
  let pose = make(beats[i], frame);
  // v2.3 pose-to-pose timing: anticipation -> snap (overshoot) -> settle -> hold
  const BL = Math.round({ snap: 4, normal: 8, slow: 18, cut: 0 }[beats[i].tempo ?? 'normal'] / pace);
  if (i > 0) {
    const since = frame - beats[i].f;
    if (since < BL) {
      const prev = make(beats[i - 1], frame);
      const u = since / BL;
      pose = blendPose(prev, pose, beats[i].tempo === 'snap' ? easeOutBack(u) : ease(u) + 0.12 * Math.sin(Math.PI * u) * u * u); // v4.3: only snaps pop; normal changes glide
    }
    // the wind-up dip (below) is released over 4 frames, never popped in one
    if (beats[i].tempo !== 'slow' && beats[i].tempo !== 'cut' && since < 4 && beats[i].f - beats[i - 1].f > 7) { const k = 1 - (since + 1) / 5; pose.squash *= 1 - 0.07 * k; pose.lean -= 0.08 * k; }
    const st = since - BL;                    // settle: squash bounce + the body overshoots its lean and drifts back (follow-through)
    // v4.3: skipped when the next beat is close (bounce + anticipation jiggled = flicker); 2026-12-06: stronger + longer
    const nxt = beats[i + 1];
    const room = nxt ? nxt.f - frame : 99;
    const SL = Math.round(20 / pace);
    if (st >= 0 && st < SL && room > 10 && beats[i].tempo !== 'slow' && beats[i].tempo !== 'cut') {
      const w = Math.sin((st / SL) * Math.PI * 2) * (1 - st / SL);
      pose.squash *= 1 + 0.035 * w; pose.lean += 0.03 * w;
    }
  }
  const nx = beats[i + 1];                    // anticipation: dip slightly before the next pose
  if (nx && nx.tempo !== 'slow' && nx.tempo !== 'cut') {
    // 2026-12-06: a real wind-up (8 f normal, 4 f snap): dip, lean back, eyes to the next look first
    const to = nx.f - frame, A = Math.round((nx.tempo === 'snap' ? 4 : 8) / pace);
    if (to > 0 && to <= A && frame - beats[i].f > 6) {
      const k = Math.sin((1 - to / A) * Math.PI * 0.5);
      pose.squash *= 1 - 0.07 * k; pose.lean -= 0.08 * k;
      if (nx.look) pose.look = [lerp(pose.look[0], nx.look[0], k), lerp(pose.look[1], nx.look[1], k)];
    }
  }
  // pupils widen on key-fact frames
  for (const pf of track.pulses ?? []) {
    const d = frame - pf;
    if (d >= 0 && d < 18) pose.pupil *= 1 + 0.6 * Math.sin((d / 18) * Math.PI);
  }
  // v4.11 talking mouth: syllable-like open/close while a beat's `say` window runs (3-frame fade in, 4-frame fade out)
  const cb = beats[i];
  if (cb.say !== undefined && frame <= cb.say + 4) {
    const t = frame / fps, mood = cb.mood ?? 'calm';
    const env = clamp01(Math.min((frame - cb.f + 1) / 3, (cb.say + 4 - frame) / 4));
    const ph = 2 * Math.PI * (4.4 * t + 0.18 * Math.sin(2 * Math.PI * 1.1 * t));
    const held = frame - (frame % 2), v = track.voice?.[held];   // each mouth drawing is held 2 frames // real lip-sync when the film loaded the voice envelope; else the syllable flap
    const syl = v !== undefined ? v : Math.pow(Math.max(0, Math.sin(2 * Math.PI * 4.4 * held / fps)), 0.8) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(held / fps * 7.3)));
    const open = clamp01(syl * (mood === 'shout' ? 1.15 : mood === 'angry' ? 0.95 : 0.85)) * env;
    pose.talk = { open, mood };
    // serye (refs/set4, every frame read): a talker is never still: the body bobs on the syllables, the head nods
    // and sways, the free hand gestures with the line (a held prop keeps its hand)
    pose.squash *= 1 + 0.025 * open; pose.headTilt += env * (0.07 * Math.sin(t * Math.PI * 2 * 1.3) + 0.04 * open);
    pose.lean += 0.05 * Math.sin(t * Math.PI * 2 * 0.6) * env;
    if (!pose.held || pose.held === 'none') { const g = Math.sin(t * Math.PI * 2 * 0.45) * env;   // the talking hand (say's 'present') rises and falls with the line
      pose.armR = { s: pose.armR.s + 0.35 * g, e: pose.armR.e - 0.45 * Math.max(0, g) - 0.12 * open * env }; }   // e < 0 lifts the forearm (shrug pose)
    if (mood === 'laugh') { pose.squash *= 1 + 0.03 * Math.sin(t * Math.PI * 2 * 5.5) * env; pose.headTilt += 0.05 * Math.sin(t * Math.PI * 2 * 2.7) * env; }
    if (mood === 'angry' || mood === 'shout') { pose.lean += 0.05 * env; pose.squash *= 1 + 0.012 * Math.sin(ph) * env; }
  }
  // 2026-12-03 (Blender cards): turning on the spot = a small weight dip + lean into the turn; attending a speaker/target
  // (moves face=/listen=) = lean in, head tilted toward them. Squash is about the feet, so feet stay on the ground.
  const mo = track.motion?.[frame];
  if (mo) {
    const [tv, att] = mo;
    pose.squash *= 1 - 0.03 * tv; pose.lean += 0.06 * tv;
    // a turn is stepped, not pivoted: while the body turns the feet re-plant (small alternating steps)
    if (tv > 0.04) { const k = Math.min(1, tv * 2.5), sp = Math.sin(frame * 0.45) * 0.16 * k;
      pose.legR = { h: pose.legR.h + sp, k: pose.legR.k + 0.3 * k * Math.max(0, Math.sin(frame * 0.45)) };
      pose.legL = { h: pose.legL.h - sp, k: pose.legL.k + 0.3 * k * Math.max(0, -Math.sin(frame * 0.45)) };
      pose.headTilt += 0.04 * k; }   // the head leads the turn
    pose.lean += 0.05 * att; pose.headTilt += 0.03 * att;
  }
  pose.blink = isBlink(track, frame, i, BL, mo?.[0] ?? 0);
  return pose;
}

/** 2026-12-07 (bible/PPS-STUDY.md §3): eyes shut 4 frames on every change of expression (the new face opens out of the blink) and on a turn,
 *  plus an idle blink every 1.5-3 s, at a different time for each character. */
function isBlink(track: Track, frame: number, i: number, BL: number, turning: number): boolean {
  const b = track.beats, at = (k: number) => { const d = frame - (b[k].f + Math.ceil(0.35 * (b[k].tempo === 'snap' ? 4 : BL))); return d >= -3 && d < 1; };
  for (const k of [i, i + 1]) if (k > 0 && b[k] && b[k].tempo !== 'cut' && b[k].ex !== b[k - 1].ex && at(k)) return true;
  if (turning > 0.5) return true;
  const seed = b.reduce((h, x) => (h * 31 + x.f * 7 + String(x.a).length) % 997, 17), slot = Math.floor((frame + seed) / 68), off = (slot * 37 + seed * 13) % 45;
  const d = (frame + seed) % 68 - off; return d >= 0 && d < 4;
}
