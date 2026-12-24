/** Mall — a bright shopping mall hallway with three shops side by side (phone kit, jomar 2026-12-24). Shops face +z, 6 m apart:
 *  PHONES at x 0 (glass counter at z -0.6, top y 0.92, the seller behind at z -1.35, walls of phones), SHOES at x 6.4 (shelves, bench),
 *  POLO at x 12.8 (racks, mirror). Buyers stand at z 0.4..1.4. Glossy tiles, upper floor with railing, hanging sale signs, plants, planters. */
import React from 'react';
import { Lights, Glow, Sign } from '../style/kit';
import { Floor, Wall, TBox, TCyl, TSphere } from '../style/toon';
import { PottedPlant } from '../style/decor';
import { SmartPhone, Shoe, PoloOnHanger } from '../style/props3';

type V3 = [number, number, number];
export const SHOP = { phones: 0, shoes: 6.4, polo: 12.8 };
const PC = ['#3A4AD8', '#E8304A', '#F2C230', '#22A67A', '#B04AD8', '#2A2A34'], CC = ['#E8304A', '#2E6FD0', '#F2C230', '#22A67A', '#F4F4F0', '#6A3AA8'];

const Shop: React.FC<{ x: number; name: string; sub: string; bg: string; wall: [string, string]; children: React.ReactNode }> = ({ x, name, sub, bg, wall, children }) => (
  <group position={[x, 0, 0]}>
    <Wall kind="panel" a={wall[0]} b={wall[1]} size={[6, 3]} pos={[0, 1.5, -2.6]} repeat={[4, 2]} />
    {[-3.05, 3.05].map((k) => <TBox key={k} size={[0.34, 3.4, 2.9]} pos={[k, 1.7, -1.3]} color="#E8E2D8" />)}{[-3.05, 3.05].map((k) => <TBox key={k} size={[0.36, 0.18, 2.92]} pos={[k, 0.1, -1.3]} color="#8A8478" outline={0} />)}
    <TBox size={[6.4, 0.75, 0.3]} pos={[0, 3.3, 0.1]} color={bg} /><Sign text={name} sub={sub} pos={[0, 3.3, 0.28]} w={4.6} h={0.66} bg={bg} fg="#FFF" border="#FFF6DC" size={0.5} />
    <TBox size={[6.2, 0.08, 2.9]} pos={[0, 2.98, -1.3]} color="#F6F2EA" outline={0} />{[-1.8, 0, 1.8].map((k) => <group key={k}><TCyl r={0.13} h={0.03} pos={[k, 2.93, -0.9]} color="#FFFBE8" emissive="#FFF4D0" emissiveIntensity={2} outline={0} /><Glow pos={[k, 2.85, -0.85]} size={0.8} color="#FFF0C8" opacity={0.5} /></group>)}
    <pointLight position={[0, 2.5, -0.5]} color="#FFF4DC" intensity={4} distance={6} />
    {children}
  </group>
);

export const Mall: React.FC<{ f: number; focus?: number; polo?: string }> = ({ f, focus = 0, polo = '#E8304A' }) => (
  <>
    <color attach="background" args={['#D8E4F0']} /><fog attach="fog" args={['#E4ECF4', 14, 40]} />
    <Lights keyColor="#FFF6E8" keyPos={[2.5, 6.5, 6]} keyI={1.7} fill="#C8D8F4" fillI={0.8} amb={0.32} shadowBox={6} target={[focus, 0.8, 0]} />
    <Floor kind="tiles" a="#D2A878" b="#BC8E62" size={[44, 22]} repeat={[30, 15]} pos={[6, 0, 4]} />
    <Floor kind="marble" a="#8A5A48" b="#7A4C3C" size={[44, 0.7]} repeat={[30, 1]} pos={[6, 0.004, 1.9]} />
    {[-9.5, -4.5, 17.5, 22].map((x, i) => <group key={x} position={[x, 0, -1.2]}><TBox size={[4.6, 3.6, 0.3]} pos={[0, 1.8, 0]} color={['#D8C0E0', '#B8D8D0', '#F0D0B0', '#C0D0E8'][i]} /><TBox size={[3.4, 2.2, 0.06]} pos={[0, 1.4, 0.16]} color="#8AB0C8" /></group>)}
    {/* upper floor with a glass railing */}
    <TBox size={[44, 0.4, 3.4]} pos={[6, 3.95, -1.2]} color="#F2ECE2" /><TBox size={[44, 0.75, 0.05]} pos={[6, 4.6, 0.4]} color="#B8DCE8" opacity={0.5} /><TBox size={[44, 0.07, 0.1]} pos={[6, 5.0, 0.4]} color="#C9CED6" />
    <TBox size={[44, 3.4, 0.2]} pos={[6, 5.9, -2.6]} color="#E0D4C4" />{[-6, 0, 6, 12, 18].map((x, i) => <group key={x}><TBox size={[3.6, 1.9, 0.1]} pos={[x, 5.4, -2.45]} color={CC[i]} /><TBox size={[3.0, 1.3, 0.06]} pos={[x, 5.25, -2.38]} color="#F6F2EA" outline={0} /></group>)}
    <TBox size={[44, 0.2, 10]} pos={[6, 7.7, 1]} color="#F6F2EA" outline={0} />
    {[[-3.2, 'SALE'], [3.2, 'HULUGAN'], [9.6, 'SALE'], [16, '0 DOWN']].map(([x, t], i) => <group key={i} position={[x as number, 4.6, 1.6]} rotation={[0, 0, Math.sin(f * 0.03 + i) * 0.04]}>{[-0.4, 0.4].map((k) => <TCyl key={k} r={0.008} h={2.6} pos={[k, 1.6, 0]} color="#888" outline={0} />)}<Sign text={t as string} pos={[0, 0, 0]} w={1.5} h={0.6} bg={i % 2 ? '#F2C230' : '#E8304A'} fg={i % 2 ? '#2A1A2A' : '#FFF'} border="#FFF" size={0.62} /></group>)}
    {[-3.05, 3.2, 9.6, 15.9].map((x) => <PottedPlant key={x} pos={[x, 0, 0.75]} s={1.7} f={f} />)}

    <Shop x={SHOP.phones} name="CELLPHONE CENTER" sub="0 DOWNPAYMENT  •  12 BUWAN" bg="#2A3AC8" wall={['#8CA4E4', '#7C94D8']}>
      <TBox size={[4.6, 0.62, 0.7]} pos={[0, 0.31, -0.6]} color="#5A78E0" /><TBox size={[4.6, 0.26, 0.68]} pos={[0, 0.76, -0.6]} color="#BFE0F0" opacity={0.45} /><TBox size={[4.7, 0.04, 0.76]} pos={[0, 0.91, -0.6]} color="#A8CCE8" /><TBox size={[4.62, 0.08, 0.72]} pos={[0, 0.05, -0.6]} color="#2A3AC8" outline={0} />
      {[-1.9, -1.5, -1.1, 1.1, 1.5, 1.9].map((x, i) => <SmartPhone key={x} pos={[x, 1.05, -0.55]} rot={[-0.2, 0, 0]} s={1.1} color={PC[i]} />)}
      {[0, 1, 2].map((r) => <group key={r}><TBox size={[5.2, 0.05, 0.3]} pos={[0, 1.25 + r * 0.5, -2.4]} color="#FFFFFF" />{Array.from({ length: 11 }, (_, i) => <SmartPhone key={i} pos={[-2.4 + i * 0.48, 1.43 + r * 0.5, -2.35]} s={1.35} color={PC[(i + r * 2) % 6]} />)}</group>)}
      <Sign text="HULUGAN" sub="P4,700 / BUWAN" pos={[2.15, 1.35, -0.42]} w={0.9} h={0.5} bg="#F2C230" fg="#2A1A2A" border="#E8304A" size={0.4} />
    </Shop>
    <Shop x={SHOP.shoes} name="SHOE CITY" sub="Pwede hulugan" bg="#E8703A" wall={['#F0BC84', '#E4AC74']}>
      {[0, 1, 2, 3].map((r) => <group key={r}><TBox size={[5.4, 0.05, 0.42]} pos={[0, 0.5 + r * 0.6, -2.3]} color="#A8744A" />{Array.from({ length: 9 }, (_, i) => <Shoe key={i} pos={[-2.4 + i * 0.6, 0.53 + r * 0.6, -2.25]} rot={[0, 0.9, 0]} s={1.15} color={CC[(i * 2 + r) % 6]} />)}</group>)}
      <TBox size={[1.7, 0.12, 0.5]} pos={[1.7, 0.42, -0.4]} color="#8A2A30" round={0.05} />{[1.0, 2.4].map((x) => <TBox key={x} size={[0.08, 0.38, 0.4]} pos={[x, 0.19, -0.4]} color="#C9CED6" />)}
      {[0, 1, 2].map((i) => <TBox key={i} size={[0.42, 0.18, 0.28]} pos={[-2.2, 0.09 + i * 0.185, -0.5]} rot={[0, i * 0.12, 0]} color={CC[i]} />)}
    </Shop>
    <Shop x={SHOP.polo} name="POLO KING" sub="Buy now, pay later" bg="#1E8A6A" wall={['#8CCCB0', '#7CBCA0']}>
      {[-1.9, 1.9].map((x) => <group key={x}><TCyl r={0.025} h={1.9} pos={[x, 1.95, -1.4]} rot={[0, 0, Math.PI / 2]} color="#C9CED6" />{[-0.9, 0.9].map((k) => <TCyl key={k} r={0.025} h={1.95} pos={[x + k, 0.98, -1.4]} color="#C9CED6" />)}{[0, 1, 2].map((i) => <PoloOnHanger key={i} pos={[x - 0.55 + i * 0.55, 1.5, -1.38]} color={CC[(i + (x > 0 ? 3 : 0)) % 6]} accent="#FFF6DC" />)}</group>)}
      <PoloOnHanger pos={[0, 1.75, -2.4]} s={1.5} color={polo} />
      <TBox size={[1.2, 0.75, 0.6]} pos={[0, 0.38, -1.7]} color="#A8744A" />{[0, 1, 2, 3].map((i) => <TBox key={i} size={[0.4, 0.07, 0.3]} pos={[-0.3 + (i % 2) * 0.6, 0.8 + Math.floor(i / 2) * 0.08, -1.7]} color={CC[i]} />)}
    </Shop>
    {Array.from({ length: 10 }, (_, i) => <TSphere key={i} r={0.09} pos={[-6 + i * 2.7, 7.4, 2.6]} color="#FFFBE8" emissive="#FFF4D0" emissiveIntensity={1.6} outline={0} />)}
  </>
);
