// Vesper Bell's hand-in (Node 22, standard library only). The game is game/: plain static files a
// desktop browser loads offline (game/index.html, its ES modules under game/src/ and two vendored
// fonts), with no build step and no network request. This program copies game/ and screenshots/
// to /output and writes /output/dossier.json, the summary the judge reads, with the kit's vendored
// make.fun library. Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's own caps: only text_max_bytes shapes the dossier; the rest refuse what the scorer would. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies the playable game and its screenshots beside the dossier. */
function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

/** Names the screenshots over the scorer's size cap, so a local run says why before the grader does. */
function oversizedShots(): string[] {
  const dir = join(out, 'screenshots');
  if (!existsSync(dir)) return ['screenshots/ is missing'];
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .filter((name) => statSync(join(dir, name)).size > caps.screenshots!.max_bytes!)
    .map((name) => `screenshots/${name} is ${statSync(join(dir, name)).size} bytes (max ${caps.screenshots!.max_bytes})`);
}

handIn();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  for (const line of oversizedShots()) console.error(`main.ts: ${line}`);
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
