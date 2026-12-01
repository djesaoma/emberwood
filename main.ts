// Node 22.18+ hand-in, adapted from the kit: no input data or environment secrets are needed.
// MAKEFUN_OUTPUT_DIR replaces /output outside the grader. Sources always live beside this file.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const resolvedOut = resolve(out);
const gameSource = resolve(join(here, 'game'));
// Reject an accidental in-place hand-in rather than recursively copying into the source tree.
if (resolvedOut === resolve(here) || resolvedOut === gameSource || resolvedOut.startsWith(gameSource + '/')) {
 throw new Error('MAKEFUN_OUTPUT_DIR must be separate from the repository root and game/.');
}
const caps: DossierCaps = {
 text_max_bytes: 163840,
 screenshots: { max: 4, max_bytes: 262144 },
 game_max_files: 993,
 game_max_bytes: 50331648,
 game_path_max_bytes: 1000,
};
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
 cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
try {
 writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
 console.log('Emberwood: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
 if (!(err instanceof DossierError)) throw err;
 console.error('Emberwood: no dossier.json written: ' + err.message);
 console.error('Supply 3–4 real browser PNG/JPEG captures under screenshots/, each at most 256 KiB, then rerun main.ts.');
 process.exitCode = 1;
}
