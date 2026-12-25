// Cuts the crane out of its blue sky for the home page's hero.
// node scripts/cutout.mjs <full-size crane.jpg>   ->   src/assets/cutouts/crane.png
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const src = process.argv[2];
const m = await sharp(src).metadata(), k = m.width / 480;
const box = { left: Math.round(24 * k), top: Math.round(56 * k), width: Math.round(216 * k), height: Math.round(236 * k) };
const W = 1200;
const { data, info } = await sharp(src).extract(box).resize(W).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const H = info.height, out = Buffer.alloc(W * H * 4);
const ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 3, j = (y * W + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  // sky is blue or white: anything clearly darker, or yellower, is the subject
  const a = Math.max(ramp(98 - lum + (r - b) * 0.6, 0, 34), ramp(r - b, 6, 34));
  // the ground dissolves at the foot and at both sides
  const fy = 1 - ramp(y / H, 0.93, 1), fx = ramp(x / W, 0, 0.3) * (1 - ramp(x / W, 0.78, 1));
  out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = Math.round(255 * a * fy * fx);
}
mkdirSync('src/assets/cutouts', { recursive: true });
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toFile('src/assets/cutouts/crane.png');
console.log(m.width, m.height, W, H);
