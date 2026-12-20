/** look.ts — this channel's own colours and building style, so no two channels share the same world.
 *  tools/channel_look.py rolls it once into channel/look.json; make.mjs passes it in. No file = the pack's standard look. */
import { getInputProps } from 'remotion';

export interface ChannelLook {
  wall: string; trim: string;            // painted rooms: walls + the darker lower panel
  sofa: string; curtain: string; rug: [string, string];
  night: string; blanket: string;        // the bedroom at night
  dining: string;                        // the dining room walls
  store: string; storeTrim: string; sign: string; roof: string;   // the shop front
  front: 'hollowblock' | 'brick' | 'wood' | 'tile';                // the shop's lower wall
  awning: 'tin' | 'cloth';
  houses: [string, string, string];      // the neighbours' walls
}
export const LOOK: ChannelLook = {
  wall: '#2E8F86', trim: '#236F69', sofa: '#B5543C', curtain: '#E8C890', rug: ['#B23A48', '#E0A840'], night: '#3A3F7A', blanket: '#5A4AA8', dining: '#E8D2A8',
  store: '#F0C64A', storeTrim: '#2F8C5A', sign: '#E84A3C', roof: '#A04A38', front: 'hollowblock', awning: 'tin', houses: ['#E8A0B0', '#9CC8E0', '#C8E0C8'],
  ...((getInputProps() as { channelLook?: Partial<ChannelLook> }).channelLook ?? {}),
};
