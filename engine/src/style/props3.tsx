/** props3 — phones, shoes, a shirt on a hanger and the old photo album (phone kit, jomar 2026-12-24). */
import React from 'react';
import { TBox, TCyl, useCanvasTex } from './toon';
import { Glow } from './kit';

type V3 = [number, number, number];
/** a phone standing on its edge, screen to +z, back (cameras) to -z. `old` = cracked, chipped, small lens */
export const SmartPhone: React.FC<{ pos?: V3; rot?: V3; s?: number; old?: boolean; color?: string; on?: boolean }> = ({ pos, rot, s = 1, old, color = '#3A4AD8', on = true }) => {
  const tex = useCanvasTex(180, 360, (g) => {
    const b = g.createLinearGradient(0, 0, 180, 360); b.addColorStop(0, old ? '#5A6A78' : '#7A4AF0'); b.addColorStop(1, old ? '#2E3A44' : '#20C8E8'); g.fillStyle = on ? b : '#0E0E14'; g.fillRect(0, 0, 180, 360);
    if (on) { g.fillStyle = '#FFF'; g.font = '900 52px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('9:41', 90, 90); for (let i = 0; i < 8; i++) { g.fillStyle = ['#FF6A5A', '#FFD24A', '#5AD87A', '#5AA8FF'][i % 4]; g.beginPath(); g.roundRect(18 + (i % 4) * 38, 210 + Math.floor(i / 4) * 50, 30, 34, 8); g.fill(); } }
    if (old) { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(150, 40); let x = 150, y = 40; for (let k = 1; k < 5; k++) { x += Math.cos(1.6 + i * 0.28) * 34 + Math.sin(i * 7 + k) * 8; y += Math.sin(1.0 + i * 0.12) * 38; g.lineTo(x, y); } g.stroke(); } }
  }, [old, on]);
  return (
    <group position={pos} rotation={rot} scale={s}>
      <TBox size={[0.105, 0.21, 0.016]} color={old ? '#3A3E44' : color} round={0.012} />
      <mesh position={[0, 0, 0.0095]}><planeGeometry args={[0.094, 0.195]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <TBox size={[0.046, old ? 0.03 : 0.062, 0.008]} pos={[0.022, old ? 0.08 : 0.064, -0.011]} color={old ? '#2A2E34' : '#1E2A9A'} outline={0} round={0.004} />
      {(old ? [[0.022, 0.08]] : [[0.012, 0.08], [0.034, 0.08], [0.012, 0.05], [0.034, 0.05]]).map(([x, y], i) => <TCyl key={i} r={old ? 0.007 : 0.0095} h={0.006} pos={[x, y, -0.017]} rot={[Math.PI / 2, 0, 0]} color="#0A0A12" outline={0} />)}
    </group>
  );
};

/** one shoe, toe to +z. `old` = brown, torn, patched with tape */
export const Shoe: React.FC<{ pos?: V3; rot?: V3; s?: number; old?: boolean; color?: string }> = ({ pos, rot, s = 1, old, color = '#F4F4F8' }) => (
  <group position={pos} rotation={rot} scale={s}>
    <TBox size={[0.125, 0.035, 0.31]} pos={[0, 0.018, 0]} color={old ? '#8A7A66' : '#FFFFFF'} round={0.015} />
    <TBox size={[0.115, 0.075, 0.2]} pos={[0, 0.068, 0.045]} color={old ? '#6A4C36' : color} round={0.035} />
    <TBox size={[0.115, 0.12, 0.14]} pos={[0, 0.09, -0.075]} color={old ? '#5A4030' : color} round={0.035} />
    <TBox size={[0.118, 0.03, 0.1]} pos={[0, 0.075, 0.0]} rot={[0.3, 0, 0]} color={old ? '#C8BCA4' : '#E8304A'} outline={0} round={0.01} />
    {[0, 1, 2].map((i) => <TBox key={i} size={[0.07, 0.008, 0.012]} pos={[0, 0.108 - i * 0.006, 0.0 + i * 0.03]} color={old ? '#B8A88C' : '#22242E'} outline={0} round={0} />)}
    {old && <><TBox size={[0.05, 0.012, 0.05]} pos={[0.02, 0.107, 0.1]} rot={[0.2, 0.4, 0]} color="#2A1A12" outline={0} round={0} /><TBox size={[0.128, 0.05, 0.03]} pos={[0, 0.05, 0.12]} color="#C8C4B8" outline={0} round={0.01} /></>}
  </group>
);

/** a polo shirt on a hanger, facing +z */
export const PoloOnHanger: React.FC<{ pos?: V3; rot?: V3; s?: number; color?: string; accent?: string }> = ({ pos, rot, s = 1, color = '#E8304A', accent = '#FFFFFF' }) => (
  <group position={pos} rotation={rot} scale={s}>
    <TCyl r={0.008} h={0.14} pos={[0, 0.4, 0]} color="#8A8E96" outline={0} /><TBox size={[0.4, 0.025, 0.025]} pos={[0, 0.33, 0]} color="#A8744A" />
    <TBox size={[0.42, 0.56, 0.1]} pos={[0, 0.04, 0]} color={color} round={0.05} />{[-1, 1].map((k) => <TBox key={k} size={[0.17, 0.24, 0.09]} pos={[k * 0.26, 0.2, 0]} rot={[0, 0, k * 0.5]} color={color} round={0.04} />)}
    {[-1, 1].map((k) => <TBox key={k} size={[0.13, 0.05, 0.03]} pos={[k * 0.06, 0.29, 0.055]} rot={[0, 0, k * 0.5]} color={accent} round={0.01} />)}
    <TBox size={[0.035, 0.22, 0.01]} pos={[0, 0.17, 0.053]} color={accent} outline={0} round={0} />{[0, 1, 2].map((i) => <TCyl key={i} r={0.009} h={0.008} pos={[0, 0.24 - i * 0.06, 0.062]} rot={[Math.PI / 2, 0, 0]} color="#222" outline={0} />)}
  </group>
);

/** the class picture: caps, gowns and the teacher in the middle, drawn like the cast (bean heads) */
export const drawClass = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#E8D4A8'); b.addColorStop(1, '#C8A878'); g.fillStyle = b; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2E5A8A'; g.fillRect(W * 0.08, H * 0.06, W * 0.84, H * 0.15); g.fillStyle = '#FFF2D0'; g.textAlign = 'center'; g.font = `900 ${H * 0.095}px Nunito, sans-serif`; g.fillText('GRADUATION 2010', W / 2, H * 0.168);
  const who = (x: number, y: number, r: number, skin: string, hair: string, robe: string, cap: boolean, glasses = false) => {
    g.lineWidth = r * 0.09; g.strokeStyle = '#2A1A14';
    g.fillStyle = robe; g.beginPath(); g.moveTo(x - r * 0.75, y + r * 0.9); g.quadraticCurveTo(x - r * 1.2, y + r * 2.6, x - r * 1.15, y + r * 3.4); g.lineTo(x + r * 1.15, y + r * 3.4); g.quadraticCurveTo(x + r * 1.2, y + r * 2.6, x + r * 0.75, y + r * 0.9); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - r * 0.12, r * 1.16, r * 1.02, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = skin; g.beginPath(); g.ellipse(x, y + r * 0.12, r * 0.96, r * 0.8, 0, 0, 7); g.fill();
    g.beginPath(); [-1, 1].forEach((k) => { g.moveTo(x + k * r * 0.38 - r * 0.16, y + r * 0.1); g.quadraticCurveTo(x + k * r * 0.38, y - r * 0.1, x + k * r * 0.38 + r * 0.16, y + r * 0.1); }); g.stroke();
    g.beginPath(); g.arc(x, y + r * 0.35, r * 0.26, 0.2, Math.PI - 0.2); g.stroke();
    if (glasses) [-1, 1].forEach((k) => { g.beginPath(); g.arc(x + k * r * 0.38, y + r * 0.06, r * 0.27, 0, 7); g.stroke(); });
    if (cap) { g.fillStyle = '#1E2A5A'; g.beginPath(); g.moveTo(x, y - r * 1.45); g.lineTo(x + r * 1.15, y - r * 0.95); g.lineTo(x, y - r * 0.55); g.lineTo(x - r * 1.15, y - r * 0.95); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#F2C230'; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.8, y - r * 0.4); g.stroke(); }
  };
  const S = ['#E8B48A', '#B8804E', '#EDC29A', '#8E5A38', '#F0C49C'], hr = ['#1F1A17', '#1F1A17', '#8A3A22', '#1F1A17', '#1F1A17'];
  [0.14, 0.38, 0.62, 0.86].forEach((x, i) => who(W * x, H * 0.4, H * 0.075, S[i], hr[(i + 1) % 5], '#1E2A5A', true));
  [0.2, 0.8].forEach((x, i) => who(W * x, H * 0.62, H * 0.095, S[i ? 2 : 0], '#1F1A17', '#1E2A5A', true));
  who(W * 0.5, H * 0.6, H * 0.108, '#E6B892', '#B8B4B8', '#C83A5A', false, true);
  g.fillStyle = 'rgba(160,110,50,0.16)'; g.fillRect(0, 0, W, H);
};
export const ClassPhoto: React.FC<{ pos?: V3; rot?: V3; w?: number }> = ({ pos, rot, w = 0.3 }) => {
  const tex = useCanvasTex(720, 520, (g) => drawClass(g, 720, 520), []);
  return <group position={pos} rotation={rot}><TBox size={[w * 1.07, w * 0.79, 0.006]} color="#F6EED8" round={0.002} /><mesh position={[0, 0, 0.0045]}><planeGeometry args={[w, w * 0.722]} /><meshStandardMaterial map={tex} roughness={0.55} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.35} /></mesh></group>;
};
/** the old album, front to +z, about 0.34 wide. `open` = the page with the class picture */
export const PhotoAlbum: React.FC<{ pos?: V3; rot?: V3; s?: number; open?: boolean; glow?: number }> = ({ pos, rot, s = 1, open, glow = 0 }) => {
  const tex = useCanvasTex(440, 520, (g) => {
    g.fillStyle = '#8E4A44'; g.fillRect(0, 0, 440, 520); g.fillStyle = 'rgba(240,210,170,0.28)'; for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((i * 137) % 440, i % 3 ? (i * 91) % 520 : i % 2 ? 6 : 514, 8 + (i * 7) % 28, 0, 7); g.fill(); }
    g.strokeStyle = '#D8B070'; g.lineWidth = 8; g.strokeRect(30, 30, 380, 460); g.fillStyle = '#E8C888'; g.textAlign = 'center'; g.font = '900 58px Nunito, sans-serif'; g.fillText('MGA', 220, 190); g.fillText('ALAALA', 220, 260); g.font = '800 44px Nunito, sans-serif'; g.fillText('BATCH 2010', 220, 350);
  }, []);
  return (
    <group position={pos} rotation={rot} scale={s}>
      {open ? <>{[-1, 1].map((k) => <group key={k} position={[k * 0.2, 0, 0]} rotation={[0, -k * 0.12, 0]}><TBox size={[0.41, 0.36, 0.02]} pos={[0, 0, -0.014]} color="#7A3A36" round={0.008} /><TBox size={[0.39, 0.34, 0.016]} color="#3A2E2A" round={0.004} /></group>)}
        <ClassPhoto pos={[0.2, 0.01, 0.018]} rot={[0, -0.12, 0.015]} w={0.35} />
        {[[-0.28, 0.08, 0.05], [-0.12, 0.07, -0.06], [-0.2, -0.085, 0.03]].map(([x, y, r], i) => <group key={i} position={[x, y, 0.018 + i * 0.002]} rotation={[0, 0.12, r]}><TBox size={[0.14, 0.12, 0.004]} color="#F6EED8" round={0.002} /><TBox size={[0.12, 0.085, 0.006]} pos={[0, 0.008, 0]} color={['#8AB4D0', '#B8C888', '#D8A878'][i]} outline={0} round={0} />{[-0.03, 0.0, 0.03].map((px, j) => <TCyl key={j} r={0.013} h={0.008} pos={[px, 0.012, 0.001]} rot={[Math.PI / 2, 0, 0]} color={['#E8B48A', '#B8804E', '#F0C49C'][(i + j) % 3]} outline={0} />)}</group>)}</>
        : <><TBox size={[0.33, 0.39, 0.05]} pos={[0, 0, -0.004]} color="#EADFC4" round={0.008} /><TBox size={[0.34, 0.4, 0.02]} pos={[0, 0, 0.02]} color="#7A3A36" round={0.008} /><TBox size={[0.34, 0.4, 0.02]} pos={[0, 0, -0.03]} color="#7A3A36" round={0.008} /><TBox size={[0.03, 0.4, 0.068]} pos={[-0.165, 0, -0.004]} color="#5E2C2A" round={0.008} />
          <mesh position={[0, 0, 0.0315]}><planeGeometry args={[0.32, 0.38]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh></>}
      {glow > 0 && <Glow pos={[0, 0, 0.1]} size={0.9} color="#FFE0A0" opacity={0.45 * glow} />}
    </group>
  );
};
