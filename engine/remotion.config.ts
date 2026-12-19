import { Config } from '@remotion/cli/config';
import { existsSync } from 'fs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(4);

// Use a locally installed headless Chrome when present (offline/cloud sandboxes).
const LOCAL_SHELLS = [
  process.env.NEXUS_CHROME,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  '/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell',
].filter(Boolean) as string[];
const local = LOCAL_SHELLS.find((p) => existsSync(p));
if (local) Config.setBrowserExecutable(local);
