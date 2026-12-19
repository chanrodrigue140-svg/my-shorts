/**
 * roundedBox — a box with rounded edges at its true size. Use this one, not three's RoundedBoxGeometry: in three r178 that one is
 * broken for any size but 1×1×1 (it bends the flat sides into waves and loses up to 2 × radius of thickness; explorer/FIXES.md 1).
 * `userData.edges` = the ink lines along the 12 rounded edges (Edges in furniture.tsx draws them: a rounded box has no sharp edge to find).
 */
import * as THREE from 'three';

export function roundedBox(w: number, h: number, d: number, seg: number, r: number) {
  const n = seg * 2 + 1, half = 0.5 / n, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
  const size = [w, h, d], box = size.map((s) => s / 2 - r), pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)], face = [nor.getX(i), nor.getY(i), nor.getZ(i)];
    v.set(...(p.map((c) => c - Math.sign(c) * half) as [number, number, number])).normalize();   // the middle cell is the flat side, the rest bend round
    const q = p.map((c, a) => box[a] * Math.sign(c) + v.getComponent(a) * r);
    pos.setXYZ(i, q[0], q[1], q[2]); nor.setXYZ(i, v.x, v.y, v.z);
    const [x, y, z] = q.map((c, a) => c / size[a] + 0.5);   // the picture lies flat on each side, 0..1
    if (face[0]) uv.setXY(i, face[0] > 0 ? 1 - z : z, y); else if (face[1]) uv.setXY(i, x, face[1] > 0 ? 1 - z : z); else uv.setXY(i, face[2] > 0 ? x : 1 - x, y);
  }
  // ink lines: along the middle of each rounding, meeting at the corner; 0.5 mm off the surface so they never flicker
  const e: number[] = [], k2 = r * Math.SQRT1_2 + 0.0005, k3 = r / Math.sqrt(3) + 0.0005;
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const b = (a + 1) % 3, c = (a + 2) % 3, at = (along: number, k: number) => { const o = [0, 0, 0]; o[a] = along; o[b] = s * (box[b] + k); o[c] = t * (box[c] + k); return o; };
    e.push(...at(-box[a] - k3, k3), ...at(-box[a], k2), ...at(-box[a], k2), ...at(box[a], k2), ...at(box[a], k2), ...at(box[a] + k3, k3));
  }
  g.userData.edges = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(e, 3));
  return g;
}
