/** actor — small helpers every film uses (phone kit, 2026-12-24): Actor = a person with a feet shadow; Tags = value pills at the top of the picture. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person } from './Person';
import { Shadow } from './toon';
import { pop } from './overlay';

type V3 = [number, number, number];
export const Actor: React.FC<{ c: any; p: V3; r?: number; f: number; v?: number[]; t?: number; b: any[]; hand?: React.ReactNode; handL?: React.ReactNode; noShadow?: boolean }> =
  ({ c, p, r = 0, f, v, t = 0.4, b, hand, handL, noShadow }) => <>{!noShadow && <Shadow pos={[p[0], p[1] + 0.02, p[2]]} r={0.3} opacity={0.32} />}
    <Person {...c} pos={p} rotY={r} frame={f} tOffset={t} inHandR={hand} inHandL={handL} track={{ voice: v, beats: b as any }} /></>;

/** [from, to, colour, small label, big text, x share, y share] */
export type Tag = [number, number, string, string, string, number?, number?];
export const Tags: React.FC<{ f: number; tags: Tag[] }> = ({ f, tags }) => (
  <AbsoluteFill>{tags.map(([a, b, c, l, t, x = 0.5, y = 0.09], i) => { const s = pop(f, a, b); if (s <= 0) return null;
    return <div key={i} style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translateX(-50%) scale(${s})`, textAlign: 'center', padding: '10px 30px 14px', borderRadius: 26, background: c, border: '6px solid #111', boxShadow: '0 8px 0 #111', fontFamily: 'Nunito, sans-serif', fontWeight: 900, color: '#FFF', whiteSpace: 'nowrap' }}>
      {l && <div style={{ fontSize: 30, color: '#FFE9A0' }}>{l}</div>}<div style={{ fontSize: t.length > 14 ? 46 : t.length > 9 ? 58 : 76, lineHeight: 1.05 }}>{t}</div></div>; })}</AbsoluteFill>
);
