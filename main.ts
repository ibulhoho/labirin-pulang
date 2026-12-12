// Labirin Pulang — entrypoint for the make.fun maze bounty (Node 22, stdlib only).
//
// The game itself is the static site in game/ (one self-contained index.html,
// no network, no build step). This program hands it in: it copies game/ and
// screenshots/ next to this file into the grader's output directory and
// writes dossier.json there with the kit's vendored buildDossier, exactly as
// the kit requires. Outside the grader, MAKEFUN_OUTPUT_DIR stands in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this competition, as the kit's starter states them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    'Labirin Pulang: game/, screenshots/ and dossier.json (' +
      Buffer.byteLength(dossier) + ' bytes) written to ' + out,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('Labirin Pulang: dossier refused: ' + err.message);
  process.exitCode = 1;
}
