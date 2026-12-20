/**
 * film.ts — what a phone-pack film is, and where the camera is on every frame (rules/STORY.md §3).
 * A film = frames + voice files + a list of SHOTS + a World component that draws the set and the acting cast.
 * Shots run from their `f` to the next shot's `f`. The camera never stops: it moves from `from` to `to`
 * (default: a slow push-in, 12 % nearer the subject) on an ease that keeps a little speed at both ends,
 * and a dissolve join keeps the OLD shot moving under the new one for 9 frames.
 * `via` = the framings the camera passes through on its way, each reached on its own frame: one travelling shot for a whole scene.
 */
import type React from 'react';

export type V3 = [number, number, number];
export interface Cam { pos: V3; target: V3; fov?: number; roll?: number }
export interface Stop extends Cam { f: number }   // a framing the camera REACHES on frame f
export interface Shot {
  f: number;                          // first frame
  from: Cam;                          // camera at the start
  via?: Stop[];                       // framings reached on the way, in frame order, inside this shot (STORY §3 travel first)
  to?: Cam;                           // camera at the end (default: push-in 12 %)
  trans?: 'dissolve' | 'cut' | 'flash';   // how this shot JOINS the one before (default: dissolve; serye: cut)
  fly?: boolean;                      // a motivated flight between places (faster move allowed)
}
export interface WorldProps { f: number; voice?: number[]; /** true in the fading-out view of a dissolve: draw the place BEFORE the join */ old?: boolean }
export interface FilmDef {
  frames: number;
  serye?: boolean;                    // short-drama pacing: hard cuts by default (STORY §3)
  voice?: string;                     // engine/public/<file>.wav: the film clock; make.mjs masters it and puts it in the finished video (rules/SOUND.md)
  sfx?: string;                       // engine/public/<file>.wav: the effects on a silent bed
  preview?: boolean;                  // true while planning: the voice plays inside drafts so timing can be judged
  words?: string;                     // engine/public/<file>.json from tools/voice/align.py (captions)
  mouth?: string;                     // engine/public/<file>.json from tools/voice/mouth_env.py (lip-sync)
  shots: Shot[];
  World: React.FC<WorldProps>;
  overlay?: React.FC<WorldProps>;
  preload?: string[];                 // images in engine/public the World draws on screens (loaded before the first frame)     // flat 2D graphics over the picture (style/overlay.tsx), under the captions
  grade?: { bloom?: number; sat?: number; contrast?: number; bright?: number; vignette?: number; ao?: number };
  characters?: 'volume' | 'flat';    // 'volume' (default): 3D troupe people · 'flat': the 2D flat-sheet paper cards (the Blender-era style)
  look?: 'real' | 'toon';             // world materials: 'real' (default: PBR + reflections + AO, the Blender-rich look) or 'toon' (cel, ink)
}

export const DISSOLVE = 9;
/** house lens: 28 mm on the 9:16 frame (vertical fov 66). DP rules: 22-32 mm = fov 78-59 by default; fov <= 40 only for 1-1.5 s punch-ins */
export const FOV = 66;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** ease that never fully stops: 70 % smoothstep + 30 % linear (rules: no dead-still frame) */
const flow = (u: number) => { const c = Math.max(0, u); const s = Math.min(1, c); return 0.7 * s * s * (3 - 2 * s) + 0.3 * c; };

export function pushIn(c: Cam, k = 0.12): Cam {
  return { ...c, pos: lerp3(c.pos, c.target, k) };
}

function camIn(shot: Shot, end: number, f: number): Required<Cam> {
  const stops: Stop[] = [{ ...shot.from, f: shot.f }, ...(shot.via ?? [])];
  let i = 0;
  while (i + 1 < stops.length && f >= stops[i + 1].f) i++;
  const from = stops[i], next: Stop = stops[i + 1] ?? { ...(shot.to ?? pushIn(from)), f: end };
  if (next.f <= from.f) throw new Error(`shot ${shot.f}: the camera stop on frame ${next.f} must come after frame ${from.f}`);
  const u = (f - from.f) / (next.f - from.f);
  const k = flow(u);
  // a subtle handheld breathing drift on top of every move (DP rules: zero dead cameras), ~1.5 cm, never jarring
  const t = f / 30, dr: V3 = [Math.sin(t * 0.9) * 0.012, Math.sin(t * 1.3 + 1) * 0.008, Math.sin(t * 0.7 + 2) * 0.01];
  const pos = lerp3(from.pos, next.pos, k), fov = from.fov ?? FOV;
  return { pos: [pos[0] + dr[0], pos[1] + dr[1], pos[2] + dr[2]], target: lerp3(from.target, next.target, k), fov: lerp(fov, next.fov ?? fov, k), roll: lerp(from.roll ?? 0, next.roll ?? 0, k) };
}

/** the camera(s) on frame f: `a` = current shot; during a dissolve `b` = the old shot still moving, faded out by `mix` (1 → 0) */
export function camAt(film: FilmDef, f: number): { a: Required<Cam>; b?: Required<Cam>; mix: number; flash: number } {
  const S = film.shots;
  let i = 0;
  for (let j = 0; j < S.length; j++) if (S[j].f <= f) i = j;
  const end = (j: number) => S[j + 1]?.f ?? film.frames;
  const a = camIn(S[i], end(i), f);
  const trans = S[i].trans ?? (film.serye ? 'cut' : 'dissolve');
  const since = f - S[i].f;
  if (i > 0 && trans === 'dissolve' && since < DISSOLVE) return { a, b: camIn(S[i - 1], end(i - 1), f), mix: 1 - since / DISSOLVE, flash: 0 };
  return { a, mix: 0, flash: i > 0 && trans === 'flash' && since < 8 ? 1 - since / 8 : 0 };
}

/** self-check: run `npx tsx src/film/film.ts` */
export function selfCheck() {
  const film = { frames: 100, shots: [{ f: 0, from: { pos: [0, 1, 5], target: [0, 1, 0] } }, { f: 50, from: { pos: [2, 1, 4], target: [0, 1, 0] } }], World: () => null } as unknown as FilmDef;
  const c0 = camAt(film, 0), c1 = camAt(film, 1), c49 = camAt(film, 49), c50 = camAt(film, 50), c59 = camAt(film, 59);
  if (c0.a.pos[2] === c1.a.pos[2]) throw new Error('camera is still on frame 1');
  if (!(c49.a.pos[2] < 5 && c49.a.pos[2] > 4.3)) throw new Error('push-in should end ~12 % nearer');
  if (!c50.b || c50.mix !== 1) throw new Error('dissolve should start fully on the old shot');
  if (c59.b) throw new Error('dissolve lasts 9 frames');
  const trip = { frames: 90, shots: [{ f: 0, from: { pos: [0, 1, 5], target: [0, 1, 0] }, via: [{ f: 40, pos: [2, 1, 3], target: [1, 1, 0] }], to: { pos: [-2, 1, 3], target: [-1, 1, 0] } }], World: () => null } as unknown as FilmDef;
  const x = (f: number) => camAt(trip, f).a.target[0];
  if (Math.abs(x(40) - 1) > 1e-6) throw new Error('the camera must reach a stop on its own frame');
  for (let f = 1; f < 90; f++) if (Math.abs(x(f) - x(f - 1)) > 0.08 || x(f) === x(f - 1)) throw new Error(`the travelling camera jumps or stands still on frame ${f}`);
  return 'ok';
}
