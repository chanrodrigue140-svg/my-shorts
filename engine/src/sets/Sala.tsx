/** Sala — a lived-in Filipino living room at dusk (phone kit). Origin = middle of the floor, back wall at z -1.6, open to +z.
 *  Brings its own light (dusk key + lamp + window). Characters stand around z 0..0.6. */
import React from 'react';
import { Lights, Glow } from '../style/kit';
import { Floor, Wall, TBox, TCyl, useCanvasTex } from '../style/toon';
import { LOOK } from '../style/look';
import { SunSource, DustMotes, MirrorFloor } from '../style/v2fx';
import { Neighborhood } from '../style/exterior';
import { Sofa, WoodTable, WindowDressing, Baseboard, Surface } from '../style/furniture';
import { FramedArt, WallClock, Calendar, TableLamp, Vase, PottedPlant, Pillow, GlassSlat, CeilingFan } from '../style/decor';

const WOOD = '#7A4E32', DARK = '#5C3A25';

/** a woven rug: border, diamonds and a fringe in the channel's colours */
const Rug: React.FC = () => {
  const [a, b] = LOOK.rug;
  const tex = useCanvasTex(1024, 748, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 1024, 748); g.fillStyle = b; g.fillRect(58, 58, 908, 632); g.fillStyle = a; g.fillRect(84, 84, 856, 580); g.fillStyle = b; g.fillRect(96, 96, 832, 556);
    const dia = (x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); };
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const X = 165 + x * 139, Y = 165 + y * 139; dia(X, Y, 58, a); dia(X, Y, 38, '#F2E8D0'); dia(X, Y, 18, a); }
    for (let x = 29; x < 1024; x += 48) for (const y of [29, 719]) dia(x, y, 15, '#F2E8D0');
    for (let y = 77; y < 700; y += 48) for (const x of [29, 995]) dia(x, y, 15, '#F2E8D0');
    g.globalAlpha = 0.12; g.fillStyle = '#000'; for (let y = 0; y < 748; y += 4) g.fillRect(0, y, 1024, 1.5); g.globalAlpha = 0.07; for (let x = 0; x < 1024; x += 4) g.fillRect(x, 0, 1.5, 748); g.globalAlpha = 1;   // the weave
  }, [a, b]);
  return (
    <group position={[0.1, 0.01, 0.6]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.6, 1.9]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      {[-1, 1].flatMap((k) => Array.from({ length: 38 }, (_, i) => <mesh key={`${k}${i}`} position={[k * 1.34, 0, -0.93 + i * 0.05]} rotation={[-Math.PI / 2, 0, Math.sin(i * 2.3) * 0.2]}><planeGeometry args={[0.09, 0.014]} /><meshStandardMaterial color="#F2E8D0" roughness={1} /></mesh>))}
    </group>
  );
};

/** time: 'dusk' (warm sunset through the jalousie) | 'night' (cool moonlight, the lamps carry the room) */
/** rightWall: replaces the beach picture on the right wall (x 2.88, y ~1.6, z ~-0.15, faces -x), e.g. a <ViewsTV> */
export const Sala: React.FC<{ f: number; time?: 'dusk' | 'night'; rightWall?: React.ReactNode }> = ({ f, time = 'dusk', rightWall }) => {
  const N = time === 'night';
  return (
  <>
    <color attach="background" args={['#3A2C2A']} />
    <fog attach="fog" args={[N ? '#141A30' : '#D8A890', 14, 60]} />
    <Lights keyColor={N ? '#7E95E8' : '#FFCB8A'} keyPos={N ? [2.5, 4.0, -3.5] : [3.5, 4.5, 2.5]} keyI={N ? 1.4 : 3.4} fill={N ? '#3A4C9A' : '#4F70C8'} fillI={N ? 0.9 : 0.7} amb={N ? 0.16 : 0.25} shadowBox={6} target={[0, 1, 0]} />
    <pointLight position={[-1.75, 1.3, -0.9]} color="#FFA850" intensity={N ? 14 : 9} distance={N ? 6 : 5} />
    <pointLight position={[1.4, 1.9, -0.9]} color="#FF9A6A" intensity={3} distance={4} />
        {/* room shell: tiled floor, teal wall, wood side wall, ceiling beam */}
        <Surface kind="tile" base="#E2D6BE" size={[12, 12]} pos={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} repeat={[9, 9]} />
        {/* back wall built around the window opening (x 0.8..2.1, y 1.3..2.4), with a deep reveal: the street shows through */}
        <Surface kind="plaster" base={LOOK.wall} size={[4.8, 3.4]} pos={[-1.6, 1.7, -1.6]} repeat={[1.8, 1.3]} />
        <Surface kind="plaster" base={LOOK.wall} size={[1.9, 3.4]} pos={[3.05, 1.7, -1.6]} repeat={[0.7, 1.3]} seed={4} />
        <Surface kind="plaster" base={LOOK.wall} size={[1.3, 1.3]} pos={[1.45, 0.65, -1.6]} repeat={[0.5, 0.5]} seed={6} />
        <Surface kind="plaster" base={LOOK.wall} size={[1.3, 1.0]} pos={[1.45, 2.9, -1.6]} repeat={[0.5, 0.4]} seed={8} />
        {[[0.8, 1.85, 0.06, 1.1], [2.1, 1.85, 0.06, 1.1]].map(([x, y, w, h], i) => <TBox key={i} size={[w, h, 0.22]} pos={[x, y, -1.71]} color={LOOK.trim} outline={0} />)}
        {[1.3, 2.4].map((y) => <TBox key={y} size={[1.36, 0.06, 0.22]} pos={[1.45, y, -1.71]} color={LOOK.trim} outline={0} />)}
        <Neighborhood origin={[1.45, 0, -2.2]} f={f} time={N ? 'night' : 'dusk'} />
        <Baseboard from={[0.1, 0.06, -1.585]} length={5.6} />
        <Surface kind="wood" base="#8A5A3C" size={[7.4, 3.4]} pos={[-2.7, 1.7, 2.0]} rot={[0, Math.PI / 2, 0]} repeat={[3, 1]} />
        <TBox size={[0.2, 0.2, 7.4]} pos={[-2.55, 3.25, 2.0]} color={DARK} />
        {/* a closed room for wide lenses (DP rules: the camera stands back inside the room): right wall with a doorway to the lit kitchen, front wall, ceiling */}
        <Surface kind="plaster" base={LOOK.wall} size={[2.6, 3.4]} pos={[2.9, 1.7, -0.3]} rot={[0, -Math.PI / 2, 0]} repeat={[1, 1.3]} seed={3} />
        <Surface kind="plaster" base={LOOK.wall} size={[3.6, 3.4]} pos={[2.9, 1.7, 3.8]} rot={[0, -Math.PI / 2, 0]} repeat={[1.4, 1.3]} seed={5} />
        <Wall kind="wallpaper" a={LOOK.wall} b={LOOK.trim} size={[1.0, 1.2]} pos={[2.9, 2.8, 1.5]} rotY={-Math.PI / 2} repeat={[1, 1]} />
        {[1.0, 2.0].map((z) => <TBox key={z} size={[0.12, 2.25, 0.1]} pos={[2.86, 1.12, z]} color="#6B4A33" />)}
        <TBox size={[0.12, 0.1, 1.1]} pos={[2.86, 2.25, 1.5]} color="#6B4A33" />
        <group position={[4.0, 0, 1.5]}>
          <Floor kind="tiles" a="#E6DDC8" b="#CFC3A8" size={[2.2, 2.6]} repeat={[3, 3]} y={0.002} />
          <Wall kind="tiles" a="#F2EEE2" b="#DCD5C2" size={[2.6, 3.4]} pos={[1.1, 1.7, 0]} rotY={-Math.PI / 2} repeat={[4, 5]} />
          <TBox size={[0.6, 1.7, 0.6]} pos={[0.7, 0.85, -0.7]} color="#E8E4DA" />
          <TBox size={[0.9, 0.9, 0.55]} pos={[0.75, 0.45, 0.5]} color="#B5603A" />
          <TCyl r={0.16} h={0.2} pos={[0.75, 1.0, 0.45]} color="#9AA3A8" />
          <pointLight position={[0, 2.6, 0]} color="#FFD08A" intensity={6} distance={4} />
          <Glow pos={[0, 2.9, 0]} size={0.8} color="#FFE0A0" opacity={0.5} />
        </group>
        <Surface kind="plaster" base={LOOK.wall} size={[5.8, 3.4]} pos={[0.1, 1.7, 5.6]} rot={[0, Math.PI, 0]} repeat={[2.2, 1.3]} seed={9} />
        <TBox size={[1.4, 0.9, 0.45]} pos={[-1.2, 0.45, 5.3]} color={WOOD} />
        <TBox size={[0.5, 0.7, 0.05]} pos={[0.9, 1.9, 5.56]} color="#3E2A1E" outline={0} />
        <TBox size={[5.8, 0.06, 7.4]} pos={[0.1, 3.42, 2.0]} color="#EFE6D4" outline={0} />
        {[-1.0, 1.0, 3.0, 5.0].map((z) => <TBox key={z} size={[5.8, 0.12, 0.14]} pos={[0.1, 3.33, z]} color={DARK} />)}
        <CeilingFan pos={[0.1, 3.4, 1.4]} f={f} />
        {!N && <pointLight position={[0.1, 3.0, 1.4]} color="#FFC888" intensity={4} distance={6} />}

        {/* window at dusk: glowing sky, wooden frame, jalousie slats, curtains */}
        {[0, 1, 2, 3, 4, 5].map((i) => <GlassSlat key={i} pos={[1.45, 1.38 + i * 0.18, -1.52]} />)}
        <WindowDressing pos={[1.45, 1.85, -1.585]} size={[1.3, 1.1]} curtain={LOOK.curtain} f={f} />
        {!N && <SunSource pos={[4.5, 2.6, -32]} size={[3.2, 3.2]} color="#FFD8A0" />}
        {!N && <DustMotes f={f} box={[[0.9, 0.4, -1.45], [2.0, 2.3, 0.1]]} />}
        <MirrorFloor size={[5.6, 7.2]} pos={[0.1, 0.004, 2.0]} strength={0.18} />
        
        {/* the sala: sofa, side table with a lamp, wall clock, calendar, family photos, plant, rug */}
        <Sofa pos={[0.15, 0, -1.05]} color={LOOK.sofa} />
        <Pillow pos={[-0.52, 0.8, -1.07]} rot={[0.15, 0.25, 0.12]} color="#E8C35A" accent="#B8862A" pattern="stripes" />
        <Pillow pos={[0.82, 0.8, -1.07]} rot={[0.15, -0.2, -0.1]} color="#2E8C7E" accent="#F2E8D0" pattern="checks" />
        <WoodTable pos={[-1.75, 0, -1.0]} size={[0.5, 0.45]} h={0.64} shelf />
        <TableLamp pos={[-1.75, 0.65, -1.05]} />
        <WoodTable pos={[0.15, 0, -0.2]} size={[0.9, 0.5]} h={0.38} wood="#6A4028" />
        <Vase pos={[0.35, 0.39, -0.2]} color="#E8E2D2" h={0.2} />
        <WallClock pos={[-0.55, 2.45, -1.55]} hour={N ? 11 : 6} minute={N ? 40 : 10} />
        <Calendar pos={[-1.3, 1.9, -1.56]} />
        <FramedArt pos={[0.0, 2.0, -1.56]} size={[0.5, 0.36]} art="family" seed={2} />
        <FramedArt pos={[0.55, 2.15, -1.56]} size={[0.26, 0.34]} art="graduate" seed={3} />
        <FramedArt pos={[-0.15, 2.5, -1.56]} size={[0.3, 0.22]} art="landscape" seed={4} />
        {/* the right wall: side table with a lamp and a vase, a wall shelf, a beach picture, a plant in the corner */}
        <group position={[2.55, 0, -0.15]}>
          <WoodTable pos={[0, 0, 0]} size={[0.5, 0.6]} h={0.69} shelf />
          <TableLamp pos={[0, 0.69, -0.12]} />
          <Vase pos={[0.05, 0.69, 0.17]} color="#2E6FB8" h={0.26} />
          <TBox size={[0.18, 0.05, 0.24]} pos={[-0.05, 0.25, 0.05]} color="#C8302A" />
        </group>
        {rightWall ?? <FramedArt pos={[2.88, 1.85, -0.15]} size={[0.62, 0.42]} art="beach" seed={5} rotY={-Math.PI / 2} />}
        <group position={[2.8, 1.32, 0.55]}>
          <TBox size={[0.18, 0.04, 0.6]} color={WOOD} />
          <Vase pos={[0, 0.02, -0.18]} color="#D8463C" h={0.16} />
          <FramedArt pos={[0.0, 0.14, 0.12]} size={[0.14, 0.18]} art="family" seed={7} rotY={-Math.PI / 2} />
        </group>
        <PottedPlant pos={[2.5, 0, -1.25]} s={1.15} f={f} />
        <Rug />
        {/* the lived-in layer: painted lower panel with a rail, cornice, switch and socket, things left on the table, slippers by the rug */}
        <Surface kind="wood" base={LOOK.trim} size={[5.5, 0.95]} pos={[0.15, 0.475, -1.593]} repeat={[4, 1]} seed={12} />
        <TBox size={[5.5, 0.05, 0.04]} pos={[0.15, 0.97, -1.58]} color={LOOK.curtain} round={0.01} />
        <TBox size={[5.5, 0.1, 0.08]} pos={[0.15, 3.3, -1.56]} color="#EFE6D4" round={0.02} />
        {[[-0.95, 1.25], [2.45, 1.25]].map(([x, y], i) => <group key={i} position={[x, y, -1.585]}><TBox size={[0.09, 0.13, 0.015]} color="#F4F0E4" round={0.006} /><TBox size={[0.03, 0.05, 0.02]} pos={[0, 0, 0.008]} color="#FFFFFF" /></group>)}
        <group position={[0.15, 0.385, -0.2]}>
          {[0, 1, 2].map((i) => <TBox key={i} size={[0.2, 0.012, 0.27]} pos={[-0.25, 0.008 + i * 0.013, 0]} rot={[0, 0.2 - i * 0.18, 0]} color={['#E8E2D2', LOOK.curtain, '#D8DCE0'][i]} />)}
          <TBox size={[0.05, 0.02, 0.16]} pos={[-0.02, 0.012, 0.1]} rot={[0, 0.5, 0]} color="#22242A" round={0.006} />
          <TCyl r={0.035} r2={0.03} h={0.09} pos={[0.02, 0.047, -0.1]} color={LOOK.sofa} />
        </group>
        {[[-0.05, 0.15], [0.07, -0.1]].map(([x, r], i) => <group key={i} position={[-1.35 + x, 0.012, -0.05 + i * 0.04]} rotation={[0, r, 0]}><TBox size={[0.09, 0.018, 0.23]} color={LOOK.trim} round={0.008} /><TBox size={[0.09, 0.02, 0.03]} pos={[0, 0.025, -0.04]} color={LOOK.curtain} round={0.008} /></group>)}

  </>
);
};
