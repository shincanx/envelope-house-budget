// Envelope House — the Novak family budget (entry 2 for
// best-household-budget-site-20261126-1457).
//
// The entry point is deliberately boring: the site itself is plain static
// files under app/ (index.html plus ES modules and CSS, no build step, no
// network at all), and this program only stages those files for the
// scorer. It copies app/ and screenshots/ from beside this file into the
// output directory and writes dossier.json — the summary the judge reads
// (screenshots, first-load files and bytes, and the source) — with the
// vendored make.fun library. vendor/makefun-frontend.ts must stay
// untouched: the scorer requires dossier.json to be byte for byte what
// its own copy writes.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// and serve the site with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The directory this file lives in, and the directory the scorer reads.
const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
if (!existsSync(join(rootDir, 'app'))) {
  throw new Error('app/ is missing next to main.ts — nothing to stage');
}
cpSync(join(rootDir, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps (reference/gate.json): only text_max_bytes changes the
// bytes; the rest refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files).
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
