/**
 * FilmView — renders one phone-pack film: the 3D world through the shot camera (two cameras during a dissolve),
 * the grade, the voice, and the captions. Composition "Film", inputProps { film: '<name>' } (src/films/index.ts).
 */
import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Audio, CalculateMetadataFunction, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { CameraRig, Captions, Grade, Env, Word } from '../style/kit';
import { LookCtx } from '../style/toon';
import { FINISH } from '../style/look';
import { SunProvider } from '../style/v2fx';
import { preloadImages } from '../style/props2';
import { CharStyleCtx } from '../style/Person';
import { camAt, Cam, FilmDef } from './film';
import { FILMS } from '../films';

const pick = (props: Record<string, unknown>) => {
  const name = ((props.film as string) ?? (getInputProps() as { film?: string }).film ?? 'test_sala');
  const film = FILMS[name];
  if (!film) throw new Error(`unknown film "${name}": add it to src/films/index.ts`);
  return film;
};

export const filmMetadata: CalculateMetadataFunction<Record<string, unknown>> = ({ props }) => ({ durationInFrames: pick(props).frames });

function useJson<T>(file?: string): T | null {
  const [v, setV] = useState<T | null>(null);
  const [h] = useState(() => (file ? delayRender(file) : null));
  useEffect(() => {
    if (!file || h === null) return;
    fetch(staticFile(file)).then((r) => r.json()).then((j) => { setV(j); continueRender(h); }).catch((e) => { console.error(e); continueRender(h); });
  }, [file, h]);
  return v;
}

const View: React.FC<{ film: FilmDef; cam: Required<Cam>; f: number; voice?: number[]; old?: boolean }> = ({ film, cam, f, voice, old }) => (
  <ThreeCanvas width={720} height={1280} shadows gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}>
    <SunProvider>
    <CameraRig pos={cam.pos} target={cam.target} fov={cam.fov} roll={cam.roll} />
    <Env />
    <LookCtx.Provider value={film.look ?? FINISH.look ?? 'real'}><CharStyleCtx.Provider value={film.characters ?? 'volume'}><film.World f={f} voice={voice} old={old} /></CharStyleCtx.Provider></LookCtx.Provider>
    <Grade focusDist={Math.hypot(cam.pos[0] - cam.target[0], cam.pos[1] - cam.target[1], cam.pos[2] - cam.target[2])} {...FINISH.grade} {...(film.grade ?? {})} />
    </SunProvider>
  </ThreeCanvas>
);

const CLEAN = !!(getInputProps() as { clean?: boolean }).clean;   // a clean picture: no overlay, no captions (cover reference stills)

export const FilmView: React.FC<Record<string, unknown>> = (props) => {
  const film = pick(props);
  const f = useCurrentFrame();
  const [ready, setReady] = useState(!film.preload?.length);
  const [hp] = useState(() => (film.preload?.length ? delayRender('preload') : null));
  useEffect(() => { if (hp !== null) preloadImages(film.preload!, () => { setReady(true); continueRender(hp); }); }, [hp]);
  const words = useJson<{ words?: Word[] } | Word[]>(film.words);
  const mouth = useJson<number[] | { open: number[] }>(film.mouth);
  const voice = mouth ? (Array.isArray(mouth) ? mouth : mouth.open) : undefined;
  const { a, b, mix, flash } = camAt(film, f);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {ready && <AbsoluteFill><View film={film} cam={a} f={f} voice={voice} /></AbsoluteFill>}
      {b && mix > 0 && <AbsoluteFill style={{ opacity: mix }}><View film={film} cam={b} f={f} voice={voice} old /></AbsoluteFill>}
      {flash > 0 && <AbsoluteFill style={{ background: '#FFFFFF', opacity: flash }} />}
      {film.overlay && !CLEAN && <film.overlay f={f} voice={voice} />}
      {film.sfx && <Audio src={staticFile(film.sfx)} />}
      {film.voice && (film.preview || !!(getInputProps() as { withVoice?: boolean }).withVoice) && <Audio src={staticFile(film.voice)} />}
      {words && !CLEAN && <Captions words={Array.isArray(words) ? words : words.words ?? []} fps={30} />}
    </AbsoluteFill>
  );
};
