/** shapes.ts — other torso and head shapes for the same drawn people (2026-12-23). design: { torso: 'box', skull: 'square', line: { w: 0.5, c: '#5B3426' } }.
 *  No torso / skull / line = the first look (bell body, wide head, bold dark line). The face, noodle limbs, clothes, hair and actions are shared. */
import * as THREE from 'three';

type Shape = { s: number; b: number; h: number };
export interface Torso { at: (u: number) => number; top: number; corner: number; draw: Shape }   // width at u (0 hem, 1 under the shoulders) · shoulder width · corner squareness · the shape the clothes are drawn for
const TORSOS: Record<string, (b: Shape) => [number, number, number, number]> = {
  round: ({ s, b }) => [0.72 * b, 1.16 * b, 1.12 * s, 1],
  box: ({ b }) => [0.88 * b, 0.88 * b, 0.86 * b, 2.6],
  wide: ({ b }) => [0.6 * b, 0.76 * b, 1.08 * b, 1.5],
};
export function torsoOf(kind: string | undefined, b: Shape): Torso | null {
  if (!kind) return null;
  const [w0, w1, w2, corner] = TORSOS[kind](b), M = 0.42;
  const at = (u: number) => { const L = u < M ? w0 + (w1 - w0) * Math.sin((u / M) * Math.PI / 2) : w2 + (w1 - w2) * Math.cos(((u - M) / (1 - M)) * Math.PI / 2) ** (kind === 'round' ? 1.4 : 1); return L; };
  return { at, top: w2, corner, draw: { s: w2 * 1.04, b: Math.max(w0, w1, w2) * 1.1, h: b.h } };
}

/** [width, height] of the head next to the first look */
export const skullSize = (kind?: string): [number, number] => (kind === 'tall' ? [0.84, 1.16] : kind === 'square' ? [0.95, 1.02] : kind === 'jaw' ? [0.96, 1.07] : [1, 1]);
/** bends the skull AND the hair the same way, so every hair style fits every head */
export function warpHead<T extends THREE.BufferGeometry | THREE.Vector3>(kind: string | undefined, R: number, g: T): T {
  if (!kind) return g;
  const [sx, sy] = skullSize(kind);
  const f = (v: THREE.Vector3) => {
    const y = Math.max(-1, Math.min(1, v.y / (0.94 * R))), x = Math.max(-1, Math.min(1, v.x / (1.14 * R)));
    let kx = sx, ky = sy;
    if (kind === 'tall') kx *= y < 0 ? 1 - 0.1 * y * y : 1;
    if (kind === 'square') { kx *= 1 + 0.2 * y * y; ky *= 1 + 0.16 * x * x; }
    if (kind === 'jaw') kx *= 1 - 0.17 * y;
    const below = Math.max(0, Math.min(1, -v.y / (0.94 * R) - 1)); kx += (sx * 0.92 - kx) * below;   // hair past the chin falls straight, it doesn't flare with the jaw
    return v.set(v.x * kx, v.y * ky, v.z);
  };
  if (g instanceof THREE.Vector3) return f(g.clone()) as T;
  const out = g.clone(), p = out.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { f(v.fromBufferAttribute(p as THREE.BufferAttribute, i)); p.setXYZ(i, v.x, v.y, v.z); }
  return out as T;
}
