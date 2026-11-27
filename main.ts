// Gobble Dash — turkey-run-game-01 hand-in program.
//
// The game itself is plain static files under game/ (a 2D canvas turkey
// escape game that plays offline in a desktop browser). This program is the
// entry's hand-in: it copies game/ and screenshots/ into the grader's output
// directory and writes the dossier the judge reads, using the vendored
// make.fun library. It takes no input besides the repository beside it and
// writes nothing besides /output (or MAKEFUN_OUTPUT_DIR outside the grader),
// so running it twice produces byte-identical output.
//
// Run it locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The repository root is the directory holding this file.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));

// Inside the grader the output directory is /output; locally the
// MAKEFUN_OUTPUT_DIR environment variable stands in for it.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });

  // Fail fast on a broken hand-in instead of shipping an empty game: the
  // gate refuses an entry with no playable index.html, so refuse it here.
  const indexHtml = join(repoRoot, "game", "index.html");
  if (!existsSync(indexHtml)) {
    throw new Error(`game/index.html is missing — nothing playable to hand in`);
  }

  // The whole playable game, exactly as it ships in the repository.
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });

  // The screenshots of the game's own code, first by name is the cover.
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const shotsDir = join(repoRoot, "screenshots");
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
  }

  // The judge's dossier: the game's source text plus its screenshots,
  // built from the handed-in files with the same limits the gate enforces.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

handIn();
