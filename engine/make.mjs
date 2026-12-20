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
import os from 'os';
import { mkdirSync, existsSync, writeFileSync, rmSync, readFileSync, renameSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const ENGINE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(ENGINE, '..'), OUT = join(ROOT, 'out');
const [film, mode = 'stills', arg] = process.argv.slice(2);
if (!film) { console.log('usage: node engine/make.mjs <film> stills 0,60,120 | draft | full'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
// engine/.gl (written by the v2 PC setup: angle when a graphics card is found) sets the default; GL= overrides it
const GL = process.env.GL ?? (existsSync(join(ENGINE, '.gl')) ? readFileSync(join(ENGINE, '.gl'), 'utf8').trim() : 'swangle');
const quality = process.env.QUALITY ?? (GL === 'angle' ? 'pc' : 'phone');   // v1 phone (cloud, software GL) · v2 pc (graphics card)
const lookFile = join(ROOT, 'channel', 'look.json');   // this channel's own colours (tools/channel_look.py)
const base = { film, quality, ...(existsSync(lookFile) ? { channelLook: JSON.parse(readFileSync(lookFile, 'utf8')) } : {}) };
const propsFile = join(OUT, `.${film}-props.json`); writeFileSync(propsFile, JSON.stringify(base));   // a file: Windows shells eat JSON quotes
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
  writeFileSync(propsFile, JSON.stringify({ ...base, clean: true }));
  run(['still', 'src/index.ts', 'Film', join(OUT, `${film}-ref.png`), `--frame=${arg ?? 0}`, gl, props, slow, ...size]);
} else if (mode === 'draft') {   // drafts carry the voice too, so story and timing can be judged
  writeFileSync(propsFile, JSON.stringify({ ...base, withVoice: true }));
  run(['render', 'src/index.ts', 'Film', join(OUT, `${film}-draft.mp4`), '--scale=0.5', gl, props, slow]);
} else if (mode === 'full') {
  // Light mode (owner 2026-12-18: the PC stays usable, the render still comes first): below-normal priority (the render's browser
  // inherits it), 2 frames at a time, 300-frame pieces (a graphics-card crash redoes one piece; a re-run carries on). Same quality.
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const bundle = join(OUT, '.bundle'), parts = join(OUT, `${film}_parts`); mkdirSync(parts, { recursive: true });
  run(['bundle', 'src/index.ts', `--out-dir=${bundle}`]);
  const total = +(execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['remotion', 'compositions', bundle, props], { cwd: ENGINE, shell: process.platform === 'win32' }).toString().match(/Film\s+\d+\s+\d+x\d+\s+(\d+)/) ?? [])[1];
  if (!total) { console.log('could not read the film length'); process.exit(1); }
  const list = [];
  for (let a = 0; a < total; a += 300) {
    const p = join(parts, `p_${String(a).padStart(4, '0')}.mp4`); list.push(`file '${p.replace(/\\/g, '/')}'`);
    for (let t = 1; !existsSync(p); t++) {   // one render job at a time: two writing the same piece lose it
      try { run(['render', bundle, 'Film', p, `--frames=${a}-${Math.min(a + 299, total - 1)}`, '--muted', '--concurrency=2', gl, props, slow, ...size, '--crf=18']); }
      catch { rmSync(p, { force: true }); if (t === 3) { console.log(`piece ${a} failed 3 times`); process.exit(1); } }
    }
    console.log(`piece ${a} done`);
  }
  writeFileSync(join(parts, 'list.txt'), list.join('\n'));
  const sfx = join(ENGINE, 'public', `${film}-sfx.wav`);   // the effects; the voice is added below
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(parts, 'list.txt'), ...(existsSync(sfx) ? ['-i', sfx, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-c:v', 'copy', join(OUT, `${film}.mp4`)], { stdio: 'inherit' });
  // the pieces go only when the joined film has every frame (2026-12-18: a missing piece made a 30 s film and the pieces were lost)
  const got = existsSync(join(OUT, `${film}.mp4`)) ? parseInt(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', join(OUT, `${film}.mp4`)]).toString().trim(), 10) : 0;
  if (got !== total) { console.log(`joined film has ${got} of ${total} frames: pieces kept in ${parts}; run again`); process.exit(1); }
  rmSync(parts, { recursive: true, force: true });
  // the mastered voice (rules/SOUND.md §1), then voice + effects go INSIDE the finished video
  const voice = join(ENGINE, 'public', `${film}-voice.wav`), vo = join(OUT, `${film}-voiceover.wav`), mp4 = join(OUT, `${film}.mp4`);
  if (existsSync(voice)) {
    execFileSync(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3.13'] : []), join(ROOT, 'tools', 'voice', 'vo_master.py'), voice, vo], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (!existsSync(join(ENGINE, '.voice-apart'))) {   // an empty engine/.voice-apart file keeps the voice out of the video
      const tmp = join(OUT, `.${film}-voiced.mp4`), v = '[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad[v]', end = 'volume=-1dB,alimiter=limit=0.84:level=false[a]';   // about -14 LUFS
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-i', vo, '-filter_complex',
        existsSync(sfx) ? `${v};[0:a]aresample=48000,apad[s];[v][s]amix=inputs=2:duration=longest:normalize=0,${end}` : `${v};[v]${end}`,
        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(total / 30), '-movflags', '+faststart', tmp], { stdio: 'inherit' });
      renameSync(tmp, mp4);   // only after ffmpeg finished well
      console.log('the voice is inside the video');
    }
  } else console.log(`(no engine/public/${film}-voice.wav: the video has no voice)`);
} else { console.log('unknown mode ' + mode); process.exit(1); }
console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
