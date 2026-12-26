// Converts the Blender renders to the WebP files the page serves.
// node scripts/art/export.mjs <folder with the PNG renders> [names, default all]
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const [from, ...only] = process.argv.slice(2);
await mkdir("public/art", { recursive: true });
for (const [name, width] of [["wide", 2400], ["tall", 1200], ["ward", 1400], ["tower", 2400], ["tower-tall", 1200], ["wand", 2400], ["wand-tall", 1200]]) {
  if (only.length && !only.includes(name)) continue;
  const info = await sharp(`${from}/${name}.png`)
    .resize({ width, withoutEnlargement: true })
    .modulate({ saturation: 1.3 })
    .webp({ quality: 90 })
    .toFile(`public/art/${name}.webp`);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
