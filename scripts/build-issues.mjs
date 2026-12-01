// Convert Stamp-Collection-Inventory.xlsx (+ data/issues-editorial.json and
// data/images-manifest.json) into src/data/issues.json.
//
//   npm run data            (inventory path defaults to ../Stamp-Collection-Inventory.xlsx)
//   INVENTORY_XLSX=path npm run data
//
// Run locally whenever the inventory or editorial file changes, then commit
// the generated JSON. CI never needs the originals.

import ExcelJS from 'exceljs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { slugify, xlsxPath as defaultXlsx } from './lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const xlsxPath = defaultXlsx;
const editorial = JSON.parse(readFileSync(path.join(root, 'data/issues-editorial.json'), 'utf8'));
const manifestPath = path.join(root, 'data/images-manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};

const THEMES = ['space', 'olympics', 'sport', 'art', 'flora-fauna', 'anniversaries', 'other'];
const errors = [];
const fail = (msg) => errors.push(msg);

// ---------- helpers ----------
const text = (v) => {
  if (v == null) return '';
  if (typeof v === 'object' && 'richText' in v) return v.richText.map((r) => r.text).join('');
  if (typeof v === 'object' && 'text' in v) return String(v.text);
  return String(v).trim();
};


function parseFormats(raw) {
  const s = raw.toLowerCase();
  const out = [];
  if (/sheet/.test(s.replace(/souvenir sheets?/g, ''))) out.push('sheet');
  if (/block/.test(s)) out.push('block');
  if (/souvenir/.test(s)) out.push('souvenir-sheet');
  return out;
}

function parsePerforation(raw) {
  const s = raw.toLowerCase();
  if (!s) return null;
  if (/perf \+ imperf|perf\+imperf/.test(s)) return 'perf+imperf';
  if (/^imperf/.test(s)) return 'imperf';
  if (/sheet imperf/.test(s)) return 'perf';
  if (/perf/.test(s)) return 'perf';
  return null;
}

function parseRefs(raw) {
  const out = { listNo: '', michel: '', zumstein: '' };
  if (!raw) return out;
  const michel = raw.match(/Michel\s+((?:Bl\.\s*)?\d+)/i);
  if (michel) out.michel = michel[1];
  const z = raw.match(/\bZ\s+(\d{4}(?:-\d{4})?)/);
  if (z) out.zumstein = z[1];
  if (/not in 1971 list/i.test(raw)) return out;
  const nums = [...raw.matchAll(/(?<![A-Za-z]\s|\d|Bl\.\s|no\.\s)\b(\d{3})\b(?![\d,]*\s*printed)/g)].map((m) => m[1]);
  if (nums.length) out.listNo = [...new Set(nums)].join('/') + (/probable/i.test(raw) ? ' (probable)' : '');
  return out;
}

const FORMAT_WORD = { sheet: 'full sheet', block: 'block', 'souvenir-sheet': 'souvenir sheet' };
const BANNED = [/\bprice\b(?! list)/i, /\bworth\b/i, /\bvaluation\b/i, /\bfor sale\b/i, /—/];

// ---------- read inventory ----------
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(xlsxPath);
const ws = wb.getWorksheet('Inventory');
if (!ws) throw new Error('Sheet "Inventory" not found in ' + xlsxPath);

const header = ws.getRow(1).values.slice(1).map(text);
const col = (name) => {
  const i = header.findIndex((h) => h.toLowerCase().startsWith(name.toLowerCase()));
  if (i < 0) throw new Error(`Column "${name}" not found. Columns: ${header.join(', ')}`);
  return i + 1;
};
const C = {
  year: col('Year'), issue: col('Issue'), refs: col('1971 list'), label: col('Name on envelope'),
  format: col('Format seen'), perf: col('Perf'), qty: col('Quantity'), dating: col('Dating'), folder: col('Photo folder'),
};

const issues = [];
const seenKeys = new Set();

ws.eachRow((row, n) => {
  if (n === 1) return;
  const year = Number(text(row.getCell(C.year).value));
  const issueName = text(row.getCell(C.issue).value);
  if (!year || !issueName) return;
  const key = `${year}|${issueName}`;
  seenKeys.add(key);
  const ed = editorial[key];
  if (!ed) return fail(`No editorial entry for "${key}" (add it to data/issues-editorial.json)`);
  if (ed.exclude) return;

  const refs = parseRefs(text(row.getCell(C.refs).value));
  const formatRaw = text(row.getCell(C.format).value);
  const perfRaw = text(row.getCell(C.perf).value);
  const qtyRaw = text(row.getCell(C.qty).value);
  const slug = ed.slug ?? slugify(ed.en);

  if (!THEMES.includes(ed.theme)) fail(`${key}: unknown theme "${ed.theme}"`);
  if (!ed.en || !ed.ro) fail(`${key}: en and ro names are required`);

  // Images: designer crops first, then processed extras from the manifest.
  const images = [];
  (ed.img ?? []).forEach((src, i) => {
    if (!existsSync(path.join(root, 'src/assets', src.startsWith('issues/') ? src : `img/${src}`))) fail(`${key}: image not found: ${src}`);
    const isLabel = /label|envelope/.test(src) || (ed.env && i === 0);
    const isDoc = /slip/.test(src);
    const kind = isLabel ? 'envelope' : 'photo';
    const caption =
      ed.captions?.[i] ??
      (isDoc
        ? 'Stamp-factory packing slip kept with the sheets'
        : isLabel
          ? "Original envelope with the collector's label"
          : capital(describe(ed, formatRaw)));
    images.push({ src: src.startsWith('issues/') ? src : `img/${src}`, kind, caption, alt: `Romania ${year} ${ed.en}, ${lowerFirst(caption)}` });
  });
  for (const extra of manifest[`${year}/${slug}`] ?? []) {
    images.push({ ...extra, alt: `Romania ${year} ${ed.en}, ${lowerFirst(extra.caption)}` });
  }
  if (!images.length) fail(`${key}: no images. Every issue needs at least one photo (add one to "img" or a crop to data/image-crops.json)`);

  const record = {
    slug,
    year,
    nameEn: ed.en,
    nameRo: ed.ro,
    listNo1971: ed.listNo ?? refs.listNo,
    formats: ed.formats ?? parseFormats(formatRaw),
    formatNote: formatRaw,
    perforation: ed.perforation ?? parsePerforation(perfRaw),
    perforationNote: ed.perforationNote ?? '',
    theme: ed.theme,
    quantityNote: ed.quantity ?? qtyRaw,
    envelopeLabel: text(row.getCell(C.label).value),
    envelopeOnly: !!ed.env,
    notes: ed.note ?? '',
    michel: ed.michel ?? refs.michel,
    zumstein: ed.zumstein ?? refs.zumstein,
    yearInferred: ed.yearInferred ?? text(row.getCell(C.dating).value) !== 'H',
    images,
  };
  for (const k of ['listNo1971', 'michel', 'zumstein']) if (!record[k]) delete record[k];

  const captionsSeen = new Set();
  for (const im of images) {
    if (captionsSeen.has(im.caption)) fail(`${key}: two images share the caption "${im.caption}" (set "captions" in the editorial file)`);
    captionsSeen.add(im.caption);
  }

  for (const field of ['notes', 'quantityNote', 'nameEn', 'nameRo']) {
    for (const re of BANNED) if (re.test(record[field])) fail(`${key}: ${field} contains banned wording ${re}: "${record[field]}"`);
  }
  issues.push(record);
});

for (const key of Object.keys(editorial)) {
  if (!key.startsWith('_') && !seenKeys.has(key)) fail(`Editorial key "${key}" matches no inventory row`);
}
const slugKeys = issues.map((i) => `${i.year}/${i.slug}`);
const dupes = slugKeys.filter((s, i) => slugKeys.indexOf(s) !== i);
if (dupes.length) fail(`Duplicate slugs: ${dupes.join(', ')}`);

if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n- ` + errors.join('\n- '));
  process.exit(1);
}

issues.sort((a, b) => a.year - b.year || a.nameEn.localeCompare(b.nameEn));
const out = {
  generated: new Date().toISOString(),
  source: path.basename(xlsxPath),
  count: issues.length,
  issues,
};
writeFileSync(path.join(root, 'src/data/issues.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${issues.length} issues to src/data/issues.json`);

// ---------- caption helpers ----------
function capital(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function describe(ed, formatRaw) {
  const f = (ed.formats ?? parseFormats(formatRaw));
  if (ed.env) return 'original envelope';
  if (!f.length) return 'stamps from the issue';
  const words = f.map((x) => FORMAT_WORD[x]);
  if (words.length === 1) {
    if (words[0] === 'block') return /of 4|blocks of 4/i.test(formatRaw) ? 'block of four' : 'block';
    return words[0];
  }
  return words.slice(0, -1).join(', ') + ' and ' + words.at(-1);
}
function lowerFirst(s) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
