// Build web-ready issue images from the owner's originals.
//
//   npm run images
//
// 1. data/image-crops.json: hand-set crops (envelope labels, recrops) -> src/assets/issues/<out>.jpg
// 2. Flatbed scans (<year>/<folder>/scans/*.png): crop to content, max 1600 px, strip metadata,
//    except those listed in skipScans (duplicates of a designer crop, checked by eye)
//    -> src/assets/issues/<year>-<slug>-<desc>.jpg
//    and record them in data/images-manifest.json (read by build-issues.mjs).
//
// Phone photos are not processed automatically: most show room backgrounds.
// Add a crop to data/image-crops.json to publish one.

import sharp from 'sharp';
import { readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { root, stampsDir, slugify, readJson, readInventory } from './lib.mjs';

const outDir = path.join(root, 'src/assets/issues');
mkdirSync(outDir, { recursive: true });
const editorial = readJson('data/issues-editorial.json');
const crops = readJson('data/image-crops.json');
const captionOverrides = readJson('data/image-captions.json');

const MAX = 1600;
const JPEG = { quality: 84, mozjpeg: true };

// ---------- 1. hand-set crops ----------
for (const c of crops.crops) {
  const src = c.from.startsWith('assets/') ? path.join(root, 'src', c.from) : path.join(stampsDir, c.from);
  const img = sharp(src).rotate(); // apply EXIF orientation
  let buf = await img.toBuffer();
  if (c.rotate) buf = await sharp(buf).rotate(c.rotate).toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const [l, t, w, h] = c.box; // fractions of the (rotated) image
  const region = {
    left: Math.round(l * width), top: Math.round(t * height),
    width: Math.round(w * width), height: Math.round(h * height),
  };
  await sharp(buf).extract(region).resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
    .jpeg(JPEG).toFile(path.join(outDir, c.out));
  console.log('crop ', c.out);
}

// ---------- 2. scans ----------
// Colour fingerprint: 12x12 RGB thumbnail. Sheets of one issue share a grid
// layout but differ in colour, so a greyscale hash is not enough.
const fingerprint = (input) =>
  sharp(input).removeAlpha().resize(12, 12, { fit: 'fill' }).blur(0.5).raw().toBuffer();
const distance = (a, b) => {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
  return d / a.length; // mean absolute difference, 0-255
};
const skipScans = new Set(crops.skipScans ?? []);

// Crop a flatbed scan to its content. sharp's trim() stops at the scanner's
// grey edge, so find the bounding box of clearly non-white pixels instead,
// ignoring a thin frame at the image border.
async function trimScan(file) {
  const base = sharp(file).rotate().removeAlpha();
  const { width, height } = await base.metadata();
  const S = 800;
  const scale = Math.min(1, S / Math.max(width, height));
  const w = Math.round(width * scale), h = Math.round(height * scale);
  const px = await base.clone().greyscale().resize(w, h).raw().toBuffer();
  const edge = Math.round(Math.max(w, h) * 0.015);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = edge; y < h - edge; y++) {
    for (let x = edge; x < w - edge; x++) {
      if (px[y * w + x] < 215) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return base.toBuffer();
  const pad = Math.round(Math.max(w, h) * 0.012);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  return base
    .extract({ left: Math.floor(x0 / scale), top: Math.floor(y0 / scale),
      width: Math.min(width - Math.floor(x0 / scale), Math.ceil((x1 - x0 + 1) / scale)),
      height: Math.min(height - Math.floor(y0 / scale), Math.ceil((y1 - y0 + 1) / scale)) })
    .toBuffer();
}

const humanize = (desc) =>
  desc
    .replace(/(\d)-(\d\d)L\b/g, '$1.$2 lei')
    .replace(/\b(\d+)L\b/g, '$1 lei')
    .replace(/\b(\d+)b\b/g, '$1 bani')
    .replace(/-x(\d+)\b/g, ' ($1)')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());

const { rows } = await readInventory();
const manifest = {};
let written = 0, skipped = 0;

for (const row of rows) {
  const key = `${row.Year}|${row.Issue}`;
  const ed = editorial[key];
  if (!ed || ed.exclude) continue;
  const slug = ed.slug ?? slugify(ed.en);
  const scanDir = path.join(stampsDir, row['Photo folder'], 'scans');
  if (!existsSync(scanDir)) continue;

  const existing = [];
  for (const s of ed.img ?? []) {
    const p = path.join(root, 'src/assets', s.startsWith('issues/') ? s : `img/${s}`);
    if (existsSync(p)) existing.push(await fingerprint(p));
  }

  for (const file of readdirSync(scanDir).filter((f) => /\.png$/i.test(f)).sort()) {
    if (skipScans.has(file)) {
      skipped++;
      continue;
    }
    const trimmed = await trimScan(path.join(scanDir, file));
    // Similarity to images the issue already shows. Informational: a low value
    // suggests a duplicate worth adding to skipScans after a visual check.
    const h = await fingerprint(trimmed);
    const near = existing.length ? Math.min(...existing.map((e) => distance(e, h))).toFixed(1) : '-';
    existing.push(h);
    const desc = file.replace(/\.png$/i, '').split('_scan_')[1] ?? 'scan';
    const out = `${row.Year}-${slug}-${slugify(desc)}.jpg`;
    await sharp(trimmed).resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }).jpeg(JPEG).toFile(path.join(outDir, out));
    written++;
    (manifest[`${row.Year}/${slug}`] ??= []).push({
      src: `issues/${out}`,
      kind: 'scan',
      caption: captionOverrides[out] ?? humanize(desc),
    });
    console.log('scan ', out, 'distance', near);
  }
}

writeFileSync(path.join(root, 'data/images-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n${written} scans written, ${skipped} skipped (skipScans).`);
