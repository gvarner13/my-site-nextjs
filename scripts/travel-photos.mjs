#!/usr/bin/env node
// Prepare original photos for a trip:
//   pnpm travel:photos <slug> <folder-or-files...>
//
// For each image: HEIC/HEIF is converted to JPEG with macOS `sips`, then
// sharp applies EXIF rotation, resizes to fit 2400px, and writes a JPEG to
// public/images/travels/<slug>/. sharp drops all metadata (EXIF, GPS,
// camera info) unless asked to keep it, and this script never asks.
// next/image serves WebP/AVIF from these JPEGs at request time.

import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const MAX_EDGE = 2400;
const QUALITY = 85;
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif"]);
const HEIC_EXT = new Set([".heic", ".heif"]);

const [slug, ...inputs] = process.argv.slice(2);

if (!slug || !inputs.length || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: pnpm travel:photos <slug> <folder-or-files...>");
  console.error("  slug: lowercase letters, digits and dashes, e.g. 2025-09-antelope-canyon");
  process.exit(1);
}

const outDir = path.join(process.cwd(), "public", "images", "travels", slug);

async function collect(input) {
  const stat = await fs.stat(input);
  if (!stat.isDirectory()) return [input];
  const names = await fs.readdir(input);
  return names.sort().map((name) => path.join(input, name));
}

function outputName(file) {
  const base = path
    .basename(file, path.extname(file))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "photo"}.jpg`;
}

async function toSharpInput(file, tmpDir) {
  if (!HEIC_EXT.has(path.extname(file).toLowerCase())) return file;
  if (process.platform !== "darwin") {
    throw new Error("HEIC conversion uses macOS `sips`; export as JPEG on other systems.");
  }
  const jpeg = path.join(tmpDir, `${path.basename(file)}.jpg`);
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "best", file, "--out", jpeg], {
    stdio: "ignore",
  });
  return jpeg;
}

const files = (await Promise.all(inputs.map(collect)))
  .flat()
  .filter((file) => IMAGE_EXT.has(path.extname(file).toLowerCase()));

if (!files.length) {
  console.error("No images found (looked for jpg, png, webp, tiff, heic).");
  process.exit(1);
}

await fs.mkdir(outDir, { recursive: true });
const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "travel-photos-"));

try {
  for (const file of files) {
    const target = path.join(outDir, outputName(file));
    const input = await toSharpInput(file, tmpDir);
    const info = await sharp(input)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(target);
    const kb = Math.round(info.size / 1024);
    console.log(`${path.basename(file)} -> ${path.relative(process.cwd(), target)} (${info.width}x${info.height}, ${kb} KB)`);
  }
  console.log(`\nUse in MDX as: <Photo src="/images/travels/${slug}/<name>.jpg" alt="..." />`);
} finally {
  await fs.rm(tmpDir, { recursive: true, force: true });
}
