/** Sala — a lived-in Filipino living room at dusk (phone kit). Origin = middle of the floor, back wall at z -1.6, open to +z.
 *  Brings its own light (dusk key + lamp + window). Characters stand around z 0..0.6. */
import React from 'react';
import { Lights, Glow } from '../style/kit';
import { Floor, Wall, TBox, TCyl } from '../style/toon';
import { SunSource, DustMotes, MirrorFloor } from '../style/v2fx';
import { Neighborhood } from '../style/exterior';
import { Sofa, WoodTable, WindowDressing, Baseboard, Surface, PMat } from '../style/furniture';
import { FramedArt, WallClock, Calendar, TableLamp, Vase, PottedPlant, Pillow, GlassSlat, CeilingFan } from '../style/decor';

const WOOD = '#7A4E32', DARK = '#5C3A25';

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
        <Surface kind="plaster" base="#2E8F86" size={[4.8, 3.4]} pos={[-1.6, 1.7, -1.6]} repeat={[1.8, 1.3]} />
        <Surface kind="plaster" base="#2E8F86" size={[1.9, 3.4]} pos={[3.05, 1.7, -1.6]} repeat={[0.7, 1.3]} seed={4} />
        <Surface kind="plaster" base="#2E8F86" size={[1.3, 1.3]} pos={[1.45, 0.65, -1.6]} repeat={[0.5, 0.5]} seed={6} />
        <Surface kind="plaster" base="#2E8F86" size={[1.3, 1.0]} pos={[1.45, 2.9, -1.6]} repeat={[0.5, 0.4]} seed={8} />
        {[[0.8, 1.85, 0.06, 1.1], [2.1, 1.85, 0.06, 1.1]].map(([x, y, w, h], i) => <TBox key={i} size={[w, h, 0.22]} pos={[x, y, -1.71]} color="#2A7F77" outline={0} />)}
        {[1.3, 2.4].map((y) => <TBox key={y} size={[1.36, 0.06, 0.22]} pos={[1.45, y, -1.71]} color="#2A7F77" outline={0} />)}
        <Neighborhood origin={[1.45, 0, -2.2]} f={f} time={N ? 'night' : 'dusk'} />
        <Baseboard from={[0.1, 0.06, -1.585]} length={5.6} />
        <Surface kind="wood" base="#8A5A3C" size={[7.4, 3.4]} pos={[-2.7, 1.7, 2.0]} rot={[0, Math.PI / 2, 0]} repeat={[3, 1]} />
        <TBox size={[0.2, 0.2, 7.4]} pos={[-2.55, 3.25, 2.0]} color={DARK} />
        {/* a closed room for wide lenses (DP rules: the camera stands back inside the room): right wall with a doorway to the lit kitchen, front wall, ceiling */}
        <Surface kind="plaster" base="#2E8F86" size={[2.6, 3.4]} pos={[2.9, 1.7, -0.3]} rot={[0, -Math.PI / 2, 0]} repeat={[1, 1.3]} seed={3} />
        <Surface kind="plaster" base="#2E8F86" size={[3.6, 3.4]} pos={[2.9, 1.7, 3.8]} rot={[0, -Math.PI / 2, 0]} repeat={[1.4, 1.3]} seed={5} />
        <Wall kind="wallpaper" a="#2E8F86" b="#287D76" size={[1.0, 1.2]} pos={[2.9, 2.8, 1.5]} rotY={-Math.PI / 2} repeat={[1, 1]} />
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
        <Surface kind="plaster" base="#3A8E7E" size={[5.8, 3.4]} pos={[0.1, 1.7, 5.6]} rot={[0, Math.PI, 0]} repeat={[2.2, 1.3]} seed={9} />
        <TBox size={[1.4, 0.9, 0.45]} pos={[-1.2, 0.45, 5.3]} color={WOOD} />
        <TBox size={[0.5, 0.7, 0.05]} pos={[0.9, 1.9, 5.56]} color="#3E2A1E" outline={0} />
        <TBox size={[5.8, 0.06, 7.4]} pos={[0.1, 3.42, 2.0]} color="#EFE6D4" outline={0} />
        {[-1.0, 1.0, 3.0, 5.0].map((z) => <TBox key={z} size={[5.8, 0.12, 0.14]} pos={[0.1, 3.33, z]} color={DARK} />)}
        <CeilingFan pos={[0.1, 3.4, 1.4]} f={f} />
        {!N && <pointLight position={[0.1, 3.0, 1.4]} color="#FFC888" intensity={4} distance={6} />}

        {/* window at dusk: glowing sky, wooden frame, jalousie slats, curtains */}
        {[0, 1, 2, 3, 4, 5].map((i) => <GlassSlat key={i} pos={[1.45, 1.38 + i * 0.18, -1.52]} />)}
        <WindowDressing pos={[1.45, 1.85, -1.585]} size={[1.3, 1.1]} curtain="#E8C890" f={f} />
        {!N && <SunSource pos={[4.5, 2.6, -32]} size={[3.2, 3.2]} color="#FFD8A0" />}
        {!N && <DustMotes f={f} box={[[0.9, 0.4, -1.45], [2.0, 2.3, 0.1]]} />}
        <MirrorFloor size={[5.6, 7.2]} pos={[0.1, 0.004, 2.0]} strength={0.18} />
        
        {/* the sala: sofa, side table with a lamp, wall clock, calendar, family photos, plant, rug */}
        <Sofa pos={[0.15, 0, -1.05]} color="#B5543C" cushion="#C8664C" />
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
        <mesh position={[0.1, 0.008, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.6, 1.9]} /><PMat kind="fabric" base="#B23A48" repeat={[2, 1.5]} /></mesh>
        <mesh position={[0.1, 0.011, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.25, 1.55]} /><PMat kind="fabric" base="#E0A840" repeat={[2, 1.4]} seed={11} /></mesh>

  </>
);
};
