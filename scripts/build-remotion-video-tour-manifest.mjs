#!/usr/bin/env node
/**
 * Récupère galeries maison + chambres + communs (images + media=video) et écrit le manifeste Remotion.
 *
 * Usage : npm run remotion:manifest
 */

import fs from "node:fs";
import path from "node:path";
import { register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
register(path.join(root, "scripts/register-alias.mjs"), pathToFileURL(root));

function loadEnvFiles() {
  for (const name of [".env.local", ".env"]) {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq < 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnvFiles();

const outDir = path.join(root, "remotion/generated");
const outFile = path.join(outDir, "video-tour-manifest.json");

const { buildVideoTourManifest } = await import("../lib/api/videoTourManifest.js");

const manifest = await buildVideoTourManifest();
if (!manifest) {
  console.error("[remotion:manifest] API indisponible (API_ADDRESS, API_KEY_WEBSITE, HOUSE_ENTITY_UID).");
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(
  `[remotion:manifest] OK → ${path.relative(root, outFile)} (${manifest.stats.imageCount} images, ${manifest.stats.videoCount} vidéos, ${manifest.rooms.length} chambres)`,
);