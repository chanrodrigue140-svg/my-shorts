/** Quality tier (rules/threejs_capabilities.md): 'phone' = v1, cloud with no graphics card (software GL);
 *  'pc' = v2, a PC with a graphics card (GL=angle). engine/make.mjs puts it in the render props. */
import { getInputProps } from 'remotion';

export type Quality = 'phone' | 'pc';
export const QUALITY: Quality = ((getInputProps() as { quality?: Quality }).quality ?? 'phone');
export const PC = QUALITY === 'pc';
