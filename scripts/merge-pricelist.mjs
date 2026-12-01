// Merge per-page-range transcription CSVs into src/data/pricelist-1971.csv.
//
//   node scripts/merge-pricelist.mjs <folder with pages-*.csv>
//
// Checks the header, sorts by page (keeping row order within a page) and
// reports gaps or duplicates in the Arabic list numbers.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { root } from './lib.mjs';

const HEADER = 'no,printed,english,year,values,mint_lei,used_lei,type,page,circled,notes';
const dir = process.argv[2];
if (!dir) throw new Error('Usage: node scripts/merge-pricelist.mjs <folder>');

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((x) => x !== '')) rows.push(row); }
  return rows;
}
const cell = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

const files = readdirSync(dir).filter((f) => /^pages-.*\.csv$/.test(f)).sort();
const all = [];
for (const f of files) {
  const [head, ...rows] = parseCsv(readFileSync(path.join(dir, f), 'utf8'));
  if (head.join(',') !== HEADER) throw new Error(`${f}: unexpected header ${head.join(',')}`);
  rows.forEach((r, i) => {
    if (r.length !== 11) throw new Error(`${f} row ${i + 2}: ${r.length} fields`);
    all.push({ r, page: Number(r[8]), order: all.length });
  });
  console.log(`${f}: ${rows.length} rows`);
}
all.sort((a, b) => a.page - b.page || a.order - b.order);

// Sequence check on Arabic numbers (ignores suffixes like "307 bis").
const nums = all.map((x) => x.r[0]).filter((n) => /^\d+$/.test(n)).map(Number);
const seen = new Set();
const problems = [];
nums.forEach((n, i) => {
  if (seen.has(n)) problems.push(`duplicate ${n}`);
  seen.add(n);
  if (i && n !== nums[i - 1] + 1) problems.push(`jump ${nums[i - 1]} -> ${n}`);
});
writeFileSync(
  path.join(root, 'src/data/pricelist-1971.csv'),
  [HEADER, ...all.map((x) => x.r.map(cell).join(','))].join('\n') + '\n',
);
console.log(`\n${all.length} rows written; numbers ${nums[0]}..${nums.at(-1)}; circled ${all.filter((x) => /yes/i.test(x.r[9])).length}`);
console.log(problems.length ? `Sequence issues:\n- ${problems.join('\n- ')}` : 'Sequence OK');
