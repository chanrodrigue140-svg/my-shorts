/**
 * overlay.tsx — flat 2D layers drawn over the 3D picture (a film's `overlay`): ad / explainer graphics.
 * Every piece pops in with a soft overshoot and pops out; kept out of the caption band (65–78 % height).
 *   BigCounter · StepBanner · TypingPage · VoiceWave · LabelPop · ImageCard · LinkCard
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { backOut, clamp01 } from './kit';

const FONT = 'Nunito, sans-serif';
/** 0→1 pop-in over 8 f from `at`, 1→0 over 6 f before `until` */
export const pop = (f: number, at: number, until = Infinity) => Math.min(backOut(clamp01((f - at) / 8)), clamp01((until - f) / 6));
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #111`, paintOrder: 'stroke fill' as const });

/** a counting number with a label pill under it ("1,000,000" + VIEWS) */
export const BigCounter: React.FC<{ f: number; keys: [number, number][]; at: number; until?: number; label?: string; y?: number }> = ({ f, keys, at, until, label = 'VIEWS', y = 0.2 }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f >= keys[i - 1][0]) { const [f0, a] = keys[i - 1], [f1, b] = keys[i]; v = f >= f1 ? b : a + (b - a) * (1 - Math.pow(1 - clamp01((f - f0) / (f1 - f0)), 3)); }
  const n = Math.round(v).toLocaleString('en-US');
  // punch on every jump: the number slams in 30 % bigger and shakes for a few frames (the hook beat)
  const since = Math.min(...keys.filter(([kf, kv], i) => i > 0 && kv !== keys[i - 1][1] && f >= kf).map(([kf]) => f - kf), 99);
  const punch = since < 10 ? 1 + 0.3 * (1 - since / 10) : 1, shake = since < 8 ? Math.sin(since * 3.1) * 10 * (1 - since / 8) : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: `${y * 100}%`, transform: `translate(${shake}px, 0) scale(${k * punch})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: '#FFFFFF', ...stroke(10), textShadow: '0 8px 0 #111, 0 0 30px rgba(0,0,0,0.5)', letterSpacing: '0.02em' }}>{n}</div>
      <div style={{ marginTop: 6, padding: '8px 26px', borderRadius: 40, background: '#FFC21A', border: '5px solid #111', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#111' }}>▶ {label}</div>
    </AbsoluteFill>
  );
};

/** "1 · Isulat ang kwento" banner at the top */
export const StepBanner: React.FC<{ f: number; at: number; until?: number; n: number; text: string }> = ({ f, at, until, n, text }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ top: '7%', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, transform: `translateY(${(1 - k) * -60}px)`, opacity: Math.min(1, k * 1.5) }}>
        <div style={{ width: 74, height: 74, borderRadius: 40, background: '#FFC21A', border: '5px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 46 }}>{n}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#FFF', ...stroke(7), textShadow: '0 5px 0 #111' }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

/** a white page whose text types itself in (the script being written) */
export const TypingPage: React.FC<{ f: number; at: number; until?: number; text: string; title?: string }> = ({ f, at, until, text, title = 'kwento.txt' }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  const shown = text.slice(0, Math.max(0, Math.floor((f - at - 6) * 1.6)));
  return (
    <AbsoluteFill style={{ top: '19%', alignItems: 'center' }}>
      <div style={{ width: 560, background: '#FFFDF6', borderRadius: 22, border: '5px solid #111', boxShadow: '0 16px 40px rgba(0,0,0,0.45)', transform: `scale(${k}) rotate(-2deg)`, overflow: 'hidden' }}>
        <div style={{ background: '#2A2A33', color: '#DDD', fontFamily: FONT, fontSize: 24, padding: '10px 18px' }}>● ● ●  {title}</div>
        <div style={{ padding: '22px 26px', minHeight: 250, fontFamily: FONT, fontSize: 32, lineHeight: 1.35, color: '#222', whiteSpace: 'pre-wrap' }}>{shown}<span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span></div>
      </div>
    </AbsoluteFill>
  );
};

/** a voice recording card: a waveform drawn from the film's mouth envelope, a red record dot */
export const VoiceWave: React.FC<{ f: number; at: number; until?: number; voice?: number[]; title?: string }> = ({ f, at, until, voice = [], title = 'boses_ko.mp3' }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  const bars = Array.from({ length: 36 }, (_, i) => voice[Math.max(0, f - 36 + i)] ?? 0.2);
  return (
    <AbsoluteFill style={{ top: '20%', alignItems: 'center' }}>
      <div style={{ width: 580, background: '#1E1E28', borderRadius: 22, border: '5px solid #111', padding: '20px 24px', transform: `scale(${k})`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 26, color: '#EEE' }}><span><span style={{ color: '#FF4040' }}>●</span> {title}</span><span>REC</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 170, marginTop: 10 }}>
          {bars.map((v, i) => <div key={i} style={{ flex: 1, height: `${12 + v * 150}px`, background: i > 30 ? '#FFC21A' : '#8FD0FF', borderRadius: 6 }} />)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** a pill label that pops at a screen spot (x, y as shares of the frame) */
export const LabelPop: React.FC<{ f: number; at: number; until?: number; text: string; x: number; y: number }> = ({ f, at, until, text, x, y }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) scale(${k})`, padding: '10px 24px', borderRadius: 40, background: '#FFFFFF', border: '5px solid #111', fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#111', boxShadow: '0 8px 0 #111' }}>{text}</div>
  );
};

/** a framed picture from engine/public (a real still of the product, a screenshot), with a caption tag */
export const ImageCard: React.FC<{ f: number; at: number; until?: number; src: string; tag?: string; x?: number; y?: number; w?: number; tilt?: number }> = ({ f, at, until, src, tag, x = 0.5, y = 0.38, w = 0.44, tilt = 0 }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, transform: `translate(-50%, -50%) scale(${k}) rotate(${tilt}deg)` }}>
      <Img src={staticFile(src)} style={{ width: '100%', borderRadius: 18, border: '6px solid #111', boxShadow: '0 14px 30px rgba(0,0,0,0.5)', display: 'block' }} />
      {tag && <div style={{ position: 'absolute', left: '50%', top: -26, transform: 'translateX(-50%)', padding: '6px 20px', borderRadius: 30, background: '#FFC21A', border: '4px solid #111', fontFamily: FONT, fontWeight: 900, fontSize: 30, whiteSpace: 'nowrap' }}>{tag}</div>}
    </div>
  );
};

/** a call-to-action card: title, a big button, the link under it */
export const LinkCard: React.FC<{ f: number; at: number; until?: number; title: string; button: string; link: string; color?: string; y?: number }> = ({ f, at, until, title, button, link, color = '#5865F2', y = 0.2 }) => {
  const k = pop(f, at, until); if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ top: `${y * 100}%`, alignItems: 'center' }}>
      <div style={{ width: 600, borderRadius: 28, overflow: 'hidden', border: '6px solid #111', background: '#2B2D31', transform: `scale(${k})`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ height: 90, background: color }} />
        <div style={{ padding: '22px 26px 30px', textAlign: 'center' }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#FFF' }}>{title}</div>
          <div style={{ margin: '20px auto 14px', width: 380, padding: '16px 0', borderRadius: 16, background: '#23A55A', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#FFF', transform: `scale(${1 + 0.04 * Math.sin(f / 5)})` }}>{button}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#C9CDD4' }}>{link}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** darkens (and softly blurs) the 3D picture behind a card, like a UI moment over the scene */
export const Dim: React.FC<{ f: number; at: number; until?: number; amount?: number }> = ({ f, at, until, amount = 0.62 }) => {
  const k = Math.min(clamp01((f - at) / 6), clamp01(((until ?? Infinity) - f) / 6)); if (k <= 0) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(20,16,40,${amount * k * 0.75}) 0%, rgba(8,6,18,${amount * k}) 75%)`, backdropFilter: `blur(${6 * k}px)` }} />;
};

/** confetti burst from the top centre at `at` (2D particles, deterministic) */
export const Confetti: React.FC<{ f: number; at: number; dur?: number; n?: number }> = ({ f, at, dur = 70, n = 90 }) => {
  const t = f - at; if (t < 0 || t > dur) return null;
  const cols = ['#FFC21A', '#E8463C', '#3DDC84', '#5865F2', '#FF7AC8', '#FFFFFF'];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i * 2.399) % (Math.PI * 2), sp = 9 + (i % 7) * 2.2, x = 360 + Math.cos(a) * sp * t, y = 260 + Math.sin(a) * sp * t * 0.6 + 0.45 * t * t;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 14, height: 8, background: cols[i % cols.length], transform: `rotate(${t * (8 + i % 5) + i * 40}deg)`, opacity: 1 - t / dur }} />;
      })}
    </AbsoluteFill>
  );
};

/** little "+1,000 ▲" tags that float up from random spots after `at` (the views pouring in) */
export const FloatTags: React.FC<{ f: number; at: number; until: number; texts: string[] }> = ({ f, at, until, texts }) => {
  if (f < at || f > until + 30) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {texts.map((tx, i) => {
        const t0 = at + i * 6, t = f - t0; if (t < 0 || t > 34) return null;
        const x = 12 + ((i * 37) % 76), y = 58 - t * 1.4;
        return <div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: `scale(${Math.min(1, t / 5)})`, opacity: 1 - Math.max(0, t - 22) / 12, padding: '6px 16px', borderRadius: 24, background: i % 3 === 0 ? '#E8463C' : '#FFFFFF', border: '4px solid #111', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: i % 3 === 0 ? '#FFF' : '#111', whiteSpace: 'nowrap' }}>{tx}</div>;
      })}
    </AbsoluteFill>
  );
};

/** a white flash on a beat (fades over 6 f) */
export const Flash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const t = f - at; if (t < 0 || t > 6) return null;
  return <AbsoluteFill style={{ background: '#FFFFFF', opacity: 0.85 * (1 - t / 6) }} />;
};
