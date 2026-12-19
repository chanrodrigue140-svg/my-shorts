/**
 * Person2D — the 2D FLAT-SHEET style kept alive inside the three.js engine (owner 2026-12-16: "i save ang 2d flatsheet style").
 * The exact paper-card drawing of the Blender years (NexusFigure/troupe, drawn per frame on a canvas) stands in the 3D world as a
 * camera-facing card: it casts a real shadow on the floor, turns 3/4 or shows its back by where the camera is, and is acted by the
 * same puppet.ts beats as Person3D. Same props as Person3D, so a film switches style by swapping the component (or `style: 'flat'`).
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { drawNexus, NEXUS_CANVAS, setPaperHeads, setOnlyHands, type Palette } from './NexusFigure';
import { poseFromTrack } from './puppet';
import type { Person3DProps } from './Person3D';

type V3 = [number, number, number];
const RES = 2;   // canvas pixels per drawing pixel (sharp at 1080p)

const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return `#${c.getHexString()}`; };

export const Person2D: React.FC<Person3DProps> = ({ design, skin, color, pants = '#2E3A4E', pos: pos0 = [0, 0, 0], rotY = 0, height = 1.55, pose, track, frame = 0, tOffset = 0, path }) => {
  const camera = useThree((s) => s.camera);
  const { CW, CH, PX, GROUND } = { CW: NEXUS_CANVAS.w, CH: NEXUS_CANVAS.h, PX: NEXUS_CANVAS.px, GROUND: NEXUS_CANVAS.ground };
  const k = height / 3.35;   // metres per figure unit (a standard troupe adult is ~3.35 units feet to hair top)
  // walk distance for the stride-matched legs (same as Person3D)
  let walked = 0;
  if (path) { let prev = path(0); for (let i = 2; i <= frame; i += 2) { const p = path(i); walked += Math.hypot(p[0] - prev[0], p[2] - prev[2]); prev = p; } }
  const pos: V3 = path ? path(frame) : pos0;

  const { tex, ctx, mat, depth } = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = CW * RES; cv.height = CH * RES;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });   // shadow follows the drawing's outline
    return { tex: t, ctx: cv.getContext('2d')!, mat: m, depth: d };
  }, [CW, CH]);

  // where the camera stands relative to the character's facing → mirror (dir), 3/4 turn, or back view
  const toCam = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]);
  let rel = rotY - toCam; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  const back = Math.abs(rel) > 2.0, dir = Math.sin(rel) >= 0 ? 1 : -1, turn = Math.min(0.6, Math.abs(Math.sin(rel)) * 0.8);

  const palette: Palette = { body: color, bodyDark: shade(color, -0.15), outline: '#23181A', eyes: '#FFFFFF', pupil: '#1F1A17', shoes: '#2A2220', blush: '#EC6068', sweat: '#7FC8F0', aura: color };
  const P = { ...(track ? poseFromTrack(track, frame, 30, walked / k) : {}), ...(pose ?? {}) };
  setOnlyHands(false); setPaperHeads(true);
  drawNexus(ctx, P as never, frame / 30 + tOffset, dir, 'none', RES, true, palette, { ...design, headColor: skin, keepSkin: true, pants } as never, true, turn, back);
  tex.needsUpdate = true;

  const w = (CW / PX) * k, h = (CH / PX) * k, cy = (CH / 2 - GROUND) / PX * k;
  return (
    <group position={pos} rotation={[0, toCam, 0]}>
      <mesh position={[0, cy, 0]} material={mat} customDepthMaterial={depth} castShadow>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
};
