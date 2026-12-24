/**
 * hair3d — real 3D hair for Person3D (owner 2026-12-16: "don't make it just a flat head").
 * Every style is built from anime LOCKS: tapered, flattened tubes that grow from the crown and lie on the skull, each with its own
 * ink outline (so the clumps read like the drawing's strand lines), a soft root shade, a faint matte sheen and rounded ends (owner 2026-12-18 "looks like plastic": no white glint, locks hug the skull so the head stays round).
 * Fringe, temples, the long curtain, buns, tails and curls are all separate 3D pieces; the drawn hairline on the face stays.
 * Head space = Person3D's head group: skull ellipsoid 1.14R × 0.94R × 0.86R at the origin, +z = the face.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type PA = [number, number];   // a direction on the skull: [phi from the top, azimuth: 0 = front, + = toward +x]
interface Lock { p?: PA[]; pts?: THREE.Vector3[]; w: number; lift?: number; flick?: number; fall?: number; wave?: number; flat?: number; g: 'top' | 'back' | 'tail' }

const dir = ([ph, az]: PA) => new THREE.Vector3(Math.sin(ph) * Math.sin(az), Math.cos(ph), Math.sin(ph) * Math.cos(az));

/** a tapered, flattened tube along pts; c = the head centre (the tube's flat side faces away from it) */
function lockGeo(pts: THREE.Vector3[], w0: number, flat: number, c: THREE.Vector3) {
  const curve = new THREE.CatmullRomCurve3(pts), N = 16, M = 8;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPointAt(t), T = curve.getTangentAt(t);
    const out = p.clone().sub(c).normalize(), Nn = out.addScaledVector(T, -out.dot(T)).normalize(), Bn = new THREE.Vector3().crossVectors(T, Nn);
    const w = Math.max(0.002, w0 * (0.35 + 0.65 * smooth(0, 0.14, t)) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3))) * (0.86 + 0.2 * Math.sin(Math.PI * t * 0.9)));   // owner 2026-12-18 "plastic": rounded tips, no needle shards under the ink
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      pos.push(p.x + Bn.x * ca * w + Nn.x * sa * w * flat, p.y + Bn.y * ca * w + Nn.y * sa * w * flat, p.z + Bn.z * ca * w + Nn.z * sa * w * flat);
      const n = Bn.clone().multiplyScalar(ca * flat).addScaledVector(Nn, sa).normalize(); nor.push(n.x, n.y, n.z);
      uv.push(t, j / M);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

export interface HairGeo { top?: THREE.BufferGeometry; back?: THREE.BufferGeometry; tail?: THREE.BufferGeometry; shell?: THREE.BufferGeometry; curls?: THREE.BufferGeometry; tailPivot: THREE.Vector3; extras: { geo: THREE.BufferGeometry; color: string }[] }

/** a channel's own hair styles, registered from its own file: design.hair3 = the name; returns the pivot the tails swing on */
export const OWN_HAIR: Record<string, (k: any) => THREE.Vector3> = {};

export function buildHair(style: string, R: number, accent = '#E07A9A'): HairGeo {
  const A = 1.17 * R, B = 0.99 * R, C = 0.91 * R, c = new THREE.Vector3(0, 0.02 * R, -0.03 * R);
  const onSkull = (u: THREE.Vector3) => u.clone().divideScalar(Math.sqrt((u.x / A) ** 2 + (u.y / B) ** 2 + (u.z / C) ** 2));
  const at = (pa: PA, out = 1) => onSkull(dir(pa)).multiplyScalar(out).add(c);
  const L: Lock[] = [], extras: HairGeo['extras'] = [];
  const fan = (n: number, a0: number, a1: number, f: (az: number, k: number) => Lock | null) => { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5, l = f(a0 + (a1 - a0) * k, k); if (l) L.push(l); } };
  const PI = Math.PI;
  let shellTop = 0.6 * PI, curl = 0, tailPivot = new THREE.Vector3();

  // the common short cut: back + sides from the crown, top locks forward from the whorl, a fringe, temple locks
  const shortCut = (o: { back?: number; side?: number; fringe?: number; sweep?: number; fEnd?: number; flick?: number; lift?: number; temples?: boolean; nFringe?: number }) => {
    const back = o.back ?? 1.95, side = o.side ?? 1.72, lift = o.lift ?? 0.06, flick = o.flick ?? 0.1;
    fan(11, 0.42 * PI, 1.58 * PI, (az) => { const s = Math.abs(Math.sin(az)); return { p: [[0.18, PI + (az - PI) * 0.35], [mixN(back, side, s), az + (o.sweep ?? 0) * 0.2]], w: 0.36 * R, lift, flick, g: 'back' }; });
    fan(5, -1.35, 1.35, (az) => ({ p: [[0.12, PI], [0.35, az * 0.7], [0.78, az]], w: 0.4 * R, lift: lift + 0.05, g: 'top' }));
    if (o.fringe !== 0) fan(o.nFringe ?? 5, -0.85, 0.85, (az, k) => ({ p: [[0.42, az * 0.6 - (o.sweep ?? 0) * 0.3], [(o.fEnd ?? 1.0) - Math.abs(k - 0.5) * 0.1, az + (o.sweep ?? 0)]], w: 0.3 * R, lift: 0.05, flick: 0.05, g: 'top' }));
    if (o.temples !== false) for (const s of [-1, 1]) for (const j of [0, 1]) L.push({ p: [[0.55, s * (1.0 + j * 0.25)], [1.5 + j * 0.15, s * (1.3 + j * 0.2)]], w: 0.27 * R, lift: 0.03, flick: 0.04, g: 'top' });
  };
  // long hair: a centre (or side) part, a curtain each side of the face, the back falling past the shoulders
  const longCut = (fall: number, o: { wave?: number; lift?: number; flick?: number; w?: number; part?: number; nBack?: number } = {}) => {
    const part = o.part ?? 0, lift = o.lift ?? 0.07, w = o.w ?? 0.38 * R;
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) L.push({ p: [[0.18, part + s * 0.06], [0.86, s * (0.72 + 0.14 * k)], [1.6, s * (1.28 + 0.12 * k)]], w: 0.33 * R, lift, flick: o.flick ?? 0.06, fall: fall * (0.92 + 0.06 * k), wave: o.wave, g: 'back' });
    fan(o.nBack ?? 9, 0.5 * PI, 1.5 * PI, (az, k) => ({ p: [[0.16, part + PI * 0.15 * Math.sign(az - PI)], [1.1, az], [2.05, az]], w, lift: lift + 0.03, flick: o.flick ?? 0.06, fall: fall * (0.95 + 0.1 * Math.sin(k * 7)), wave: o.wave, g: 'back' }));
    fan(4, -1.2, 1.2, (az) => ({ p: [[0.1, PI * 0.9], [0.5, part + az * 0.8], [0.95, az * 1.3]], w: 0.42 * R, lift: lift + 0.04, g: 'top' }));
  };
  // pulled back to a gather point G (bun, ponytail, claw clip)
  const pulled = (G: PA) => {
    fan(9, -1.3, 1.3, (az) => ({ p: Math.abs(az) < 0.9 ? [[0.95, az], [0.25, az * 0.5], G] : [[1.2, az], [0.8, Math.sign(az) * 2.0], G], w: 0.34 * R, lift: 0.03, flick: 0, flat: 0.4, g: 'top' }));
    fan(7, 0.62 * PI, 1.38 * PI, (az) => ({ p: [[1.9, az], [1.2, PI + (az - PI) * 0.6], G], w: 0.36 * R, lift: 0.02, flat: 0.4, g: 'top' }));
    for (const s of [-1, 1]) L.push({ p: [[0.75, s * 1.05], [1.35, s * 1.25]], w: 0.18 * R, lift: 0.04, flick: 0.12, g: 'top' });   // two loose strands by the cheeks
  };
  const place = (geo: THREE.BufferGeometry, p: THREE.Vector3, normal: THREE.Vector3, s: THREE.Vector3 = new THREE.Vector3(1, 1, 1)) => {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
    return geo.applyMatrix4(new THREE.Matrix4().compose(p, q, s));
  };

  switch (style) {
    case 'none': return { extras, tailPivot };
    case 'bald':   // a horseshoe of hair round the back, the top bare
      shellTop = 0;
      fan(9, 0.62 * PI, 1.38 * PI, (az) => ({ p: [[1.3, az], [1.85, az + 0.08]], w: 0.3 * R, lift: 0.03, flick: 0.06, g: 'top' }));
      break;
    case 'buzz': shellTop = 0.6 * PI; break;
    case 'curly': curl = 0.25; shortCut({ fringe: 0, temples: false, back: 1.7, side: 1.5, lift: 0.04 }); break;
    case 'perm': curl = 0.17; shortCut({ fringe: 0, temples: false, back: 1.75, side: 1.6, lift: 0.04 }); break;
    case 'side': shortCut({ sweep: 0.55, fEnd: 0.98 }); break;
    case 'pixie': shortCut({ back: 1.72, side: 1.55, sweep: 0.75, fEnd: 1.04, lift: 0.03, flick: 0.05 }); break;
    case 'receding': shortCut({ fringe: 0, temples: false, lift: 0.04 }); break;
    case 'shaggy': shortCut({ back: 2.22, side: 1.98, fEnd: 1.06, flick: 0.2, nFringe: 7, sweep: 0.1 }); break;
    case 'spiky':   // 2026-12-24: a short cap with pointed tufts going up and out, a jagged fringe (was a flat crown)
      shortCut({ back: 1.7, side: 1.5, fringe: 0, temples: true });
      for (const [az, ph, h] of [[-1.35, 0.95, 0.34], [-0.85, 0.72, 0.42], [-0.3, 0.55, 0.5], [0.3, 0.55, 0.46], [0.85, 0.72, 0.42], [1.35, 0.95, 0.34], [-2.1, 0.75, 0.38], [2.1, 0.75, 0.38], [PI, 0.7, 0.4], [-1.5, 0.35, 0.48], [1.5, 0.35, 0.48], [0, 0.12, 0.5], [2.6, 1.2, 0.3], [-2.6, 1.2, 0.3]] as const) {
        const p0 = at([ph, az], 0.96), nn = at([ph, az]).sub(c).normalize(), up = nn.clone().add(new THREE.Vector3(Math.sin(az) * 0.15, 0.35, 0)).normalize(), g = new THREE.ConeGeometry(0.27 * R, h * R * 1.35, 10); g.translate(0, h * R * 0.55, 0);
        g.applyMatrix4(new THREE.Matrix4().compose(p0, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up), new THREE.Vector3(1, 1, 1))); extras.push({ geo: g, color: '' });
      }
      fan(6, -1.0, 1.0, (az) => ({ p: [[0.45, az * 0.7], [0.98 + 0.06 * Math.cos(az * 9), az]], w: 0.3 * R, lift: 0.07, flick: 0.14, g: 'top' }));
      break;
    case 'pomp':
      shortCut({ fringe: 0, back: 1.85, side: 1.55, lift: 0.04 });
      fan(5, -0.7, 0.7, (az) => ({ p: [[1.02, az], [0.55, az * 0.9], [0.15, PI * 0.85 + az * 0.2]], w: 0.42 * R, lift: 0.42, flick: 0, g: 'top' }));   // the quiff rolls up and back off the forehead
      break;
    case 'undercut':
      shortCut({ back: 1.5, side: 1.35, fringe: 0, temples: false, lift: 0.01, flick: 0 });
      fan(7, -1.1, 1.1, (az) => ({ p: [[0.35, az - 0.3], [0.7, az + 0.4], [1.08, az + 0.95]], w: 0.38 * R, lift: 0.22, flick: 0.16, g: 'top' }));   // the long top flops to one side
      break;
    case 'long': shellTop = 0.62 * PI; longCut(1.7 * R); break;
    case 'bob': shellTop = 0.62 * PI; longCut(0.32 * R, { flick: -0.1, lift: 0.1, part: -0.35 }); fan(2, -0.5, -0.1, (az) => ({ p: [[0.35, az], [1.0, az + 0.6]], w: 0.3 * R, lift: 0.05, g: 'top' })); break;
    case 'wavy': shellTop = 0.62 * PI; longCut(1.1 * R, { wave: 0.14, lift: 0.16, w: 0.44 * R, nBack: 11, flick: 0.12 }); break;
    case 'bun': {
      const G: PA = [0.5, PI]; pulled(G); tailPivot = at(G, 1.05);
      const n = at(G).sub(c).normalize(), p0 = at(G, 1.12);
      extras.push({ geo: place(new THREE.TorusGeometry(0.27 * R, 0.17 * R, 12, 24), p0, n), color: '' });   // the knot
      extras.push({ geo: place(new THREE.SphereGeometry(0.28 * R, 18, 12), at(G, 1.2), n), color: '' });
      extras.push({ geo: place(new THREE.TorusGeometry(0.33 * R, 0.05 * R, 8, 24), at(G, 1.04), n), color: accent });   // the coloured tie
      break;
    }
    case 'updo': {   // 2026-12-18 bridal chignon: swept back to a low side knot behind one ear, a row of pearl pins, two soft strands by the cheeks
      const G: PA = [1.55, PI - 0.85]; pulled(G); tailPivot = at(G, 1.05);   // low and to one side, so it shows from the front
      const n = at(G).sub(c).normalize();
      extras.push({ geo: place(new THREE.SphereGeometry(1, 20, 14), at(G, 1.16), n, new THREE.Vector3(0.52 * R, 0.36 * R, 0.34 * R)), color: '' });   // the knot
      extras.push({ geo: place(new THREE.TorusGeometry(0.36 * R, 0.1 * R, 10, 24), at(G, 1.08), n, new THREE.Vector3(1.2, 0.8, 1)), color: '' });   // the roll round it
      for (const k of [-2, -1, 0, 1, 2]) extras.push({ geo: new THREE.SphereGeometry(0.065 * R, 10, 8).translate(...at([1.3 + Math.abs(k) * 0.08, PI - 0.85 + k * 0.22], 1.12).toArray()), color: accent });   // pearl pins
      break;
    }
    case 'ponytail': case 'claw': {
      const G: PA = style === 'ponytail' ? [0.75, PI] : [1.0, PI]; pulled(G);
      const g0 = at(G, 1.04), n = g0.clone().sub(c).normalize(); tailPivot = g0.clone();
      if (style === 'ponytail') {
        for (const [dx, k] of [[-0.12, 0], [0.12, 1], [0, 2], [-0.04, 3]] as const) L.push({ pts: [g0.clone(), g0.clone().add(new THREE.Vector3(dx * R, 0.22 * R, -0.42 * R)), g0.clone().add(new THREE.Vector3(dx * 1.6 * R, -0.5 * R, -0.75 * R)), g0.clone().add(new THREE.Vector3(dx * 2 * R, (-1.4 - k * 0.12) * R, -0.62 * R))], w: (0.24 - k * 0.02) * R, flat: 0.75, g: 'tail' });
        extras.push({ geo: place(new THREE.TorusGeometry(0.17 * R, 0.08 * R, 8, 20), g0, n), color: accent });   // scrunchie
      } else {
        extras.push({ geo: place(new THREE.SphereGeometry(1, 18, 12), at(G, 1.12), n, new THREE.Vector3(0.48 * R, 0.3 * R, 0.3 * R)), color: '' });   // the twist
        extras.push({ geo: place(new THREE.BoxGeometry(0.85 * R, 0.24 * R, 0.16 * R), at(G, 1.32), n), color: accent });   // the claw clip
        for (const s of [-1, 1]) L.push({ pts: [at(G, 1.2), at(G, 1.2).add(new THREE.Vector3(s * 0.25 * R, 0.4 * R, -0.1 * R)), at(G, 1.2).add(new THREE.Vector3(s * 0.5 * R, 0.55 * R, -0.2 * R))], w: 0.16 * R, flat: 0.7, g: 'tail' });   // ends sticking out on top
      }
      break;
    }
    default: if (OWN_HAIR[style]) { tailPivot = OWN_HAIR[style]({ R, c, at, place, pulled, L, extras, accent }); break; }
      shortCut({ sweep: style === 'short' ? 0.25 : 0.35 });   // short, and any style without its own cut
  }

  // build the locks (lerp + normalise between the control directions, lift off the skull, flick the tips, fall past the head)
  const groups: Record<string, THREE.BufferGeometry[]> = { top: [], back: [], tail: [] };
  for (const l of L) {
    let pts: THREE.Vector3[];
    if (l.pts) pts = l.pts;
    else {
      const D = l.p!.map(dir); pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, s = t * (D.length - 1), k = Math.min(D.length - 2, Math.floor(s));
        const u = D[k].clone().lerp(D[k + 1], s - k).normalize();
        if (l.wave) u.applyAxisAngle(new THREE.Vector3(0, 1, 0), l.wave * Math.sin(t * PI * 3));
        const out = 1.055 + (l.lift ?? 0.05) * 0.55 * Math.sin(PI * Math.min(1, t * 1.15)) + (l.flick ?? 0) * t * t * t;
        const p = onSkull(u).multiplyScalar(out).add(c);
        if (l.fall) { const f = l.fall * smooth(0.5, 1, t); p.y -= f; p.z -= f * 0.3; const sp = 1 + 0.12 * f / R; p.x *= sp; }
        pts.push(p);
      }
    }
    groups[l.g].push(lockGeo(pts, l.w, l.flat ?? 0.5, c));
  }
  const m = (a: THREE.BufferGeometry[]) => (a.length ? mergeGeometries(a) ?? undefined : undefined);
  const res: HairGeo = { top: m(groups.top), back: m(groups.back), tail: m(groups.tail), extras, tailPivot };
  if (shellTop > 0) { const g = new THREE.SphereGeometry(1, 48, 24, 0, PI * 2, 0, shellTop); g.scale(1.12 * R, 0.96 * R, 0.8 * R); g.translate(0, 0.05 * R, -0.2 * R); res.shell = g; }   // set back so the face stays clear
  if (curl) {   // a cloud of curls over the cap (spheres on a golden spiral), the face kept clear
    const balls: THREE.BufferGeometry[] = [], n = Math.round(2.6 / (curl * curl));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, u = new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
      const ph = Math.acos(y), az = Math.atan2(u.x, u.z);
      if (ph > (style === 'perm' ? 1.75 : 1.95) || (Math.abs(az) < 1.05 && ph > 0.82)) continue;
      balls.push(new THREE.SphereGeometry(curl * R * (0.9 + 0.2 * ((i * 0.618) % 1)), 10, 8).translate(...onSkull(u).multiplyScalar(1.07).add(c).toArray()));
    }
    res.curls = mergeGeometries(balls) ?? undefined;
  }
  return res;
}
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (e0: number, e1: number, x: number) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

/** the lock texture: dark roots, a glossy anime shine band on the outer side, strand lines, lighter tips (u = along the lock) */
const texCache = new Map<string, THREE.CanvasTexture>();
export function hairTex(color: string) {
  let t = texCache.get(color);
  if (t) return t;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d')!;
  // colour maths in sRGB (THREE.Color lerps in linear light, which washed black hair out to grey)
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), lum = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
  const lifted = lum < 0.13 ? rgb.map((v) => v + (0.13 - lum) * 255) : rgb;   // black hair still reads as hair under the shine
  const sh = (k: number) => 'rgb(' + lifted.map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',') + ')';
  const mid = sh(0), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, sh(-0.3)); g.addColorStop(0.25, mid); g.addColorStop(0.8, mid); g.addColorStop(1, sh(0.12));
  x.fillStyle = g; x.fillRect(0, 0, 256, 64);
  const hi = x.createLinearGradient(0, 0, 256, 0); hi.addColorStop(0.2, 'rgba(255,255,255,0)'); hi.addColorStop(0.36, sh(0.16)); hi.addColorStop(0.48, sh(0.08)); hi.addColorStop(0.58, 'rgba(255,255,255,0)');
  x.fillStyle = hi; x.fillRect(0, 34, 256, 24);   // outer side of the tube (v 0.1–0.45)
  for (let i = 0; i < 9; i++) { x.strokeStyle = i % 3 ? sh(-0.25) : sh(0.08); x.lineWidth = 1.0; x.beginPath(); const y = 4 + i * 6.5; x.moveTo(20, y); x.quadraticCurveTo(140, y + 2, 250, y - 1); x.stroke(); }
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(color, t);
  return t;
}
