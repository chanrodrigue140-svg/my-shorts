/**
 * v2fx.tsx — the v2 (PC + graphics card) showpieces, the reason to buy v2 (owner 2026-12-16):
 *  · SunSource + GodRays: real light rays streaming through a window or from a lamp (post effect, Grade picks the sun up);
 *  · DustMotes: thousands of tiny glowing dust specks drifting in the light (InstancedMesh);
 *  · MirrorFloor: a glossy floor that really reflects the room and the people (Reflector, blended over the tiles).
 * On v1 (phone, software GL) SunSource is only a soft glowing pane and the other two draw nothing.
 */
import React, { createContext, useContext, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { PC } from '../film/quality';

type V3 = [number, number, number];

/** where the god rays come from; FilmView provides it, Grade reads it */
export const SunCtx = createContext<{ sun: THREE.Mesh | null; set: (m: THREE.Mesh | null) => void }>({ sun: null, set: () => {} });
export const SunProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sun, set] = useState<THREE.Mesh | null>(null);
  return <SunCtx.Provider value={{ sun, set }}>{children}</SunCtx.Provider>;
};
export const useSun = () => useContext(SunCtx).sun;

/** A bright pane (window glass, a lamp shade) that the god rays stream from. Faces +z. */
export const SunSource: React.FC<{ pos: V3; size: [number, number]; color?: string; rotY?: number; opacity?: number }> = ({ pos, size, color = '#FFD8A0', rotY = 0, opacity = 0.9 }) => {
  const { set } = useContext(SunCtx);
  return (
    <mesh position={pos} rotation={[0, rotY, 0]} ref={(m) => { if (PC && m) set(m); }}>
      <planeGeometry args={size} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** Dust specks drifting through a box of light (v2: 1800 instances; v1: none). */
export const DustMotes: React.FC<{ f: number; box: [V3, V3]; count?: number; color?: string }> = ({ f, box, count = 350, color = '#FFE6B8' }) => {
  const n = PC ? count : 0;
  const { mesh, seeds } = useMemo(() => {
    const g = new THREE.SphereGeometry(0.0022, 6, 4);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false });
    const im = new THREE.InstancedMesh(g, m, Math.max(1, n));
    let s = 99; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return { mesh: im, seeds: Array.from({ length: n }, () => [r(), r(), r(), r()]) };
  }, [n, color]);
  if (!n) return null;
  const [lo, hi] = box, M = new THREE.Matrix4(), t = f / 30;
  seeds.forEach(([a, b, c, d], i) => {
    const x = lo[0] + (hi[0] - lo[0]) * ((a + Math.sin(t * 0.3 + d * 6) * 0.02) % 1);
    const y = lo[1] + (hi[1] - lo[1]) * (((b + t * 0.012 * (0.5 + d)) % 1));
    const z = lo[2] + (hi[2] - lo[2]) * ((c + Math.cos(t * 0.25 + a * 6) * 0.02) % 1);
    M.makeScale(0.6 + d, 0.6 + d, 0.6 + d).setPosition(x, y, z); mesh.setMatrixAt(i, M);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

/** A glossy floor: a real mirror reflection (Reflector) blended at `strength` over the floor below it (v2 only). */
export const MirrorFloor: React.FC<{ size: [number, number]; pos?: V3; strength?: number }> = ({ size, pos = [0, 0.004, 0], strength = 0.22 }) => {
  const mirror = useMemo(() => {
    if (!PC) return null;
    const RS = (Reflector as unknown as { ReflectorShader: { uniforms: object; vertexShader: string; fragmentShader: string } }).ReflectorShader;
    const shader = { ...RS, fragmentShader: RS.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );', `gl_FragColor = vec4( base.rgb, ${strength.toFixed(2)} );`) };
    const r = new Reflector(new THREE.PlaneGeometry(size[0], size[1]), { textureWidth: 1024, textureHeight: 1820, clipBias: 0.003, color: 0x808080, shader });
    (r.material as THREE.ShaderMaterial).transparent = true;
    (r.material as THREE.ShaderMaterial).depthWrite = false;
    r.rotation.x = -Math.PI / 2; r.position.set(...pos);
    return r;
  }, [size[0], size[1], strength]);
  return mirror ? <primitive object={mirror} /> : null;
};
