// Cuts the hat and stars out of the app icon, leaving a transparent background.
// node scripts/logo.mjs <path to JSExec/build-asset/icon.png>
import sharp from "sharp";

const { data, info } = await sharp(process.argv[2]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const YELLOW = 200; // red channel: about 246 in the background, 0 to 35 in the drawing

const alpha = new Uint8Array(width * height);
for (let i = 0; i < alpha.length; i++) {
  const red = data[i * 4];
  const opaque = data[i * 4 + 3] / 255;
  alpha[i] = Math.round(255 * Math.min(1, Math.max(0, (YELLOW - red) / (YELLOW - 40))) * opaque);
}

// Drop stray specks: keep only connected shapes of a visible size
const seen = new Uint8Array(alpha.length);
const shapes = [];
for (let start = 0; start < alpha.length; start++) {
  if (seen[start] || !alpha[start]) continue;
  const shape = [start];
  seen[start] = 1;
  for (let k = 0; k < shape.length; k++) {
    const i = shape[k];
    const x = i % width;
    for (const j of [x > 0 && i - 1, x < width - 1 && i + 1, i >= width && i - width, i < alpha.length - width && i + width]) {
      if (j === false || seen[j] || !alpha[j]) continue;
      seen[j] = 1;
      shape.push(j);
    }
  }
  if (shape.length < 400) for (const i of shape) alpha[i] = 0;
  else shapes.push(shape.length);
}
console.log("shapes kept:", shapes);

const out = Buffer.alloc(alpha.length * 4);
alpha.forEach((a, i) => (out[i * 4 + 3] = a));
const cut = await sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer();
console.log(await sharp(cut).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile("public/logo.png"));
