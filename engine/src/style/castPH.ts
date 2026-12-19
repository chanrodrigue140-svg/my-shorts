/** castPH — the user's own fixed Filipino cast (my-video-characters skill, references/filipino-cast-style-bc.png).
 *  The SAME look in every video: spread a cast entry into <Person {...CAST.bea} ... />. The user chose this cast for every video,
 *  so it overrides the pack's "every character is new" line (rules/CORE.md: the user's own words first). */
import type { CastDesign } from './NexusFigure';

type CastEntry = { design: CastDesign; skin: string; color: string; pants: string; height: number; hat?: 'straw' };
const D = (d: Partial<CastDesign> & Record<string, unknown>) => d as unknown as CastDesign;

export const CAST: Record<string, CastEntry> = {
  // Ate Bea: long straight black hair, lavender shirt, jeans (the lead)
  bea: { design: D({ troupe: 'skinny', hair: 'long', garment: 'blouse', collar: true }), skin: '#F0C49C', color: '#B89BE6', pants: '#3E5F96', height: 1.5 },
  // Victor (kontrabida): slick side-parted black hair, purple suit, white shirt, red tie
  victor: { design: D({ troupe: 'standard', hair: 'side', garment: 'blazer', inner: '#FFFFFF', accent: '#D0302A' }), skin: '#EDC29A', color: '#4A3690', pants: '#33285E', height: 1.62 },
  // Aling Nena (chismosa): auburn wavy hair, teal floral dress
  nena: { design: D({ troupe: 'big', hair: 'wavy', hairColor: '#8A3A22', garment: 'duster', print: 'floral', printColor: '#FCE6EE', lips: '#C8304A' }), skin: '#E8B890', color: '#2E9C8E', pants: '#2A2420', height: 1.48 },
  // Lola Mering: gray bun, glasses, pink dress with white dots
  mering: { design: D({ troupe: 'small', hair: 'bun', hairColor: '#C4C4C8', spectacles: true, garment: 'duster', print: 'dots', printColor: '#FFFFFF', wrinkles: true }), skin: '#E6B892', color: '#E07A9A', pants: '#2A2420', height: 1.35 },
  // Lolo Ben: bald with white side tufts, glasses, cream barong, gray pants
  ben: { design: D({ troupe: 'skinny', hair: 'bald', hairColor: '#ECECEC', spectacles: true, garment: 'barong', wrinkles: true }), skin: '#DDAA80', color: '#F2E6C8', pants: '#7A7A82', height: 1.45 },
  // Mang Berto (magsasaka): darker skin, straw hat with a red band, teal shirt, denim
  berto: { design: D({ troupe: 'big', hair: 'short', garment: 'polo', stubble: true }), skin: '#8E5A38', color: '#2E9AA0', pants: '#3A5F9E', height: 1.58, hat: 'straw' },
  // Nanay Rosa: brown ponytail, yellow top, white apron, maroon skirt
  rosa: { design: D({ troupe: 'standard', hair: 'ponytail', hairColor: '#5A3420', garment: 'blouse', apron: true }), skin: '#DCA77E', color: '#F2C230', pants: '#8A2A30', height: 1.5 },
};
