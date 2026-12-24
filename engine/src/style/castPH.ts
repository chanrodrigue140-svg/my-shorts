/** castPH — the user's own fixed Filipino cast (my-video-characters skill, references/filipino-cast-style-bc.png).
 *  The SAME look in every video: spread a cast entry into <Person {...CAST.bea} ... />. The user chose this cast for every video,
 *  so it overrides the pack's "every character is new" line (rules/CORE.md: the user's own words first). */
import type { CastDesign } from './NexusFigure';

type CastEntry = { design: CastDesign; skin: string; color: string; pants: string; height: number; hat?: 'straw' | 'cap' };
const D = (d: Partial<CastDesign> & Record<string, unknown>) => ({ plus: true, ...d }) as unknown as CastDesign;   // plus = the richer finish (Person3D)

/** Victor's red tie, painted over the shirt front (figure units, y up) */
const redTie = (g: CanvasRenderingContext2D, b: { h: number }, back: boolean) => { if (back) return; const y = b.h - 0.16; g.lineWidth = 0.022; g.strokeStyle = '#1A1014'; g.fillStyle = '#D0302A';
  g.beginPath(); g.moveTo(-0.065, y); g.lineTo(0.065, y); g.lineTo(0.04, y - 0.1); g.lineTo(-0.04, y - 0.1); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-0.035, y - 0.1); g.lineTo(0.035, y - 0.1); g.lineTo(0.075, y - 0.46); g.lineTo(0, y - 0.55); g.lineTo(-0.075, y - 0.46); g.closePath(); g.fill(); g.stroke(); };
export const CAST: Record<string, CastEntry> = {
  // Ate Bea: long straight black hair, lavender shirt, jeans (the lead)
  bea: { design: D({ shoe: '#E87AA8', troupe: 'skinny', hair: 'long', garment: 'blouse', collar: true }), skin: '#F0C49C', color: '#B89BE6', pants: '#3E5F96', height: 1.5 },
  // Victor (kontrabida): slick side-parted black hair, purple suit, white shirt, red tie
  victor: { design: D({ shoe: '#1A1A22', troupe: 'standard', hair: 'side', garment: 'blazer', inner: '#FFFFFF', accent: '#D0302A', ownOver: redTie }), skin: '#EDC29A', color: '#4A3690', pants: '#33285E', height: 1.62 },
  // Aling Nena (chismosa): auburn wavy hair, teal floral dress
  nena: { design: D({ shoe: '#C8304A', troupe: 'big', hair: 'wavy', hairColor: '#8A3A22', garment: 'duster', print: 'floral', printColor: '#FCE6EE', lips: '#C8304A' }), skin: '#E8B890', color: '#2E9C8E', pants: '#2A2420', height: 1.48 },
  // Lola Mering: gray bun, glasses, pink dress with white dots
  mering: { design: D({ shoe: '#8A4A6A', troupe: 'small', hair: 'bun', hairColor: '#C4C4C8', spectacles: true, garment: 'duster', print: 'dots', printColor: '#FFFFFF', wrinkles: true }), skin: '#E6B892', color: '#E07A9A', pants: '#2A2420', height: 1.35 },
  // Lolo Ben: bald with white side tufts, glasses, cream barong, gray pants
  ben: { design: D({ troupe: 'skinny', hair: 'bald', hairColor: '#ECECEC', moustache: '#F4F4F4', spectacles: true, garment: 'barong', wrinkles: true }), skin: '#DDAA80', color: '#F2E6C8', pants: '#7A7A82', height: 1.45 },
  // Mang Berto (magsasaka): darker skin, straw hat with a red band, teal shirt, denim
  berto: { design: D({ troupe: 'big', hair: 'short', garment: 'polo', stubble: true }), skin: '#8E5A38', color: '#2E9AA0', pants: '#3A5F9E', height: 1.58, hat: 'straw' },
  // Nanay Rosa: brown ponytail, yellow top, white apron, maroon skirt
  rosa: { design: D({ troupe: 'standard', hair: 'ponytail', hairColor: '#5A3420', garment: 'blouse', apron: true }), skin: '#DCA77E', color: '#F2C230', pants: '#8A2A30', height: 1.5 },
   // Jun (binatilyo) — plays Carlo: spiky black hair, blue polo, dark gray shorts. carloPoor = the same boy in his worn, patched polo
  jun: { design: D({ shoe: '#F4F4F8', troupe: 'skinny', hair: 'spiky', garment: 'polo', collar: true }), skin: '#E8B48A', color: '#3E7CC8', pants: '#4A4A52', height: 1.42 },
  carloPoor: { design: D({ shoe: '#6A4C36', troupe: 'skinny', hair: 'spiky', garment: 'polo', collar: true, patch: '#9AB8D8', stain: true }), skin: '#E8B48A', color: '#6A8AB0', pants: '#4A4A52', height: 1.42 },
  // Kuya Migs (tambay / the bully): tan skin, white sando, dark shorts
  migs: { design: D({ shoe: '#F2C230', troupe: 'big', hair: 'buzz', garment: 'sando' }), skin: '#B8804E', color: '#F4F4F0', pants: '#22283A', height: 1.5, hat: 'cap' },
  // Ma'am Santos: brown bob, glasses, maroon blazer, dark skirt
  santos: { design: D({ troupe: 'standard', hair: 'bob', hairColor: '#6A4028', spectacles: true, garment: 'blazer', inner: '#F2EEE6' }), skin: '#E8B890', color: '#8A2A3A', pants: '#2A2A34', height: 1.55 },
  // Tatay Ramon: black hair, big moustache, white sando, blue shorts, slippers
  ramon: { design: D({ shoe: '#3EA0E0', troupe: 'big', hair: 'side', garment: 'sando', moustache: '#1F1A17' }), skin: '#C68A5E', color: '#F6F6F2', pants: '#2E5AA8', height: 1.58 },
  // Dok Reyes: gray side hair, glasses, white coat
  reyes: { design: D({ troupe: 'standard', hair: 'side', hairColor: '#5A5A62', spectacles: true, garment: 'blazer', inner: '#A8D0E8' }), skin: '#E8B890', color: '#F4F6F8', pants: '#4A6A8A', height: 1.56 },
  // Bunso: small kid, black hair, green shirt
  bunso: { design: D({ shoe: '#E8304A', troupe: 'small', hair: 'short', garment: 'polo' }), skin: '#E0AA80', color: '#4FA246', pants: '#3A4A6A', height: 1.2 },
};
