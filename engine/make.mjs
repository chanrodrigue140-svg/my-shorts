/**
 * make.mjs — one command for a phone-pack film. Run from the pack root (no graphics card needed: software GL).
 *
 *   node engine/make.mjs <film> stills 0,60,120    pictures to check → out/<film>_stills/s_NNNN.jpg + one numbered sheet out/<film>_stills/storyboard.jpg
 *   node engine/make.mjs <film> draft              half size, quick → out/<film>-draft.mp4 (story, framing, timing)
 *   node engine/make.mjs <film> full               the finished film with voice + captions → out/<film>.mp4
 *   node engine/make.mjs <film> ref 120            a clean still (no captions/overlay) for the cover prompt → out/<film>-ref.png
 *
 * GL=angle uses a graphics card (v2 PC quality: full AO, 4096 shadows, depth of field); the default swangle runs anywhere (v1 phone/cloud).
 */
import { execFileSync } from 'child_process';
import { mkdirSync, existsSync, writeFileSync, rmSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const ENGINE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(ENGINE, '..'), OUT = join(ROOT, 'out');
const [film, mode = 'stills', arg] = process.argv.slice(2);
if (!film) { console.log('usage: node engine/make.mjs <film> stills 0,60,120 | draft | full'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
// engine/.gl (written by the v2 PC setup: angle when a graphics card is found) sets the default; GL= overrides it
const GL = process.env.GL ?? (existsSync(join(ENGINE, '.gl')) ? readFileSync(join(ENGINE, '.gl'), 'utf8').trim() : 'swangle');
const quality = process.env.QUALITY ?? (GL === 'angle' ? 'pc' : 'phone');   // v1 phone (cloud, software GL) · v2 pc (graphics card)
const propsFile = join(OUT, `.${film}-props.json`); writeFileSync(propsFile, JSON.stringify({ film, quality }));   // a file: Windows shells eat JSON quotes
const gl = `--gl=${GL}`, props = `--props=${propsFile}`, slow = '--timeout=300000';   // software GL can need minutes for a heavy frame
const size = quality === 'pc' ? ['--scale=1.5'] : [];   // v2 renders 1080×1920 (the same film, 1.5× the pixels); v1 720×1280
const run = (args) => execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['remotion', ...args], { cwd: ENGINE, stdio: 'inherit', shell: process.platform === 'win32' });
const t0 = Date.now();

if (mode === 'stills') {
  const frames = (arg ?? '0').split(',').map(Number);
  const dir = join(OUT, `${film}_stills`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const bundle = join(OUT, '.bundle');   // bundle once, then every still reuses it (no re-bundling per frame)
  run(['bundle', 'src/index.ts', `--out-dir=${bundle}`]);
  for (const f of frames) run(['still', bundle, 'Film', join(dir, `s_${String(f).padStart(4, '0')}.jpg`), `--frame=${f}`, gl, props, slow, ...size]);
  // one numbered sheet (rules/CORE.md: show the storyboard as ONE sheet) → <dir>/storyboard.jpg
  try {
    execFileSync(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3.13'] : []), join(ROOT, 'tools', 'storyboard_sheet.py'), dir, frames.join(',')], { stdio: 'inherit' });
  } catch { console.log('(no sheet: tools/storyboard_sheet.py failed; the stills are in ' + dir + ')'); }
} else if (mode === 'ref') {   // the cover reference still: one clean frame (no captions, no overlay) → out/<film>-ref.png
  writeFileSync(propsFile, JSON.stringify({ film, quality, clean: true }));
  run(['still', 'src/index.ts', 'Film', join(OUT, `${film}-ref.png`), `--frame=${arg ?? 0}`, gl, props, slow, ...size]);
} else if (mode === 'draft') {   // drafts carry the voice so story and timing can be judged; the final does not (rules/SOUND.md)
  writeFileSync(propsFile, JSON.stringify({ film, quality, withVoice: true }));
  run(['render', 'src/index.ts', 'Film', join(OUT, `${film}-draft.mp4`), '--scale=0.5', gl, props, slow]);
} else if (mode === 'full') {
  run(['render', 'src/index.ts', 'Film', join(OUT, `${film}.mp4`), gl, props, slow, ...size, '--crf=18']);
  if (!existsSync(join(OUT, `${film}.mp4`))) process.exit(1);
  // the voice ships as its own mastered WAV (rules/SOUND.md §1)
  const voice = join(ENGINE, 'public', `${film}-voice.wav`);
  if (existsSync(voice)) execFileSync(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3.13'] : []), join(ROOT, 'tools', 'voice', 'vo_master.py'), voice, join(OUT, `${film}-voiceover.wav`)], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  else console.log(`(no engine/public/${film}-voice.wav: voiceover not mastered)`);
} else { console.log('unknown mode ' + mode); process.exit(1); }
console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
