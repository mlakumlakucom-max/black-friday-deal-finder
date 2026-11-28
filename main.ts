// Deal Hound — hand-in program (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files, no build
// step, no network requests at run time, deals held in its own data.js.
// This program copies app/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json with buildDossier from the
// kit's vendored make.fun library (vendor/makefun-frontend.ts, unchanged).
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly instead of shipping a dead hand-in: the entrypoint page and
// at least one screenshot must exist before anything is copied.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('refusing to build: app/index.html is missing');
}
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => f.endsWith('.png'))
  : [];
if (shots.length === 0) {
  throw new Error('refusing to build: screenshots/ has no .png to prove the site runs');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
// app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
