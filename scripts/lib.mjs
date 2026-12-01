import ExcelJS from 'exceljs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** The owner's Stamps folder (originals). Never committed. */
export const stampsDir = process.env.STAMPS_DIR ?? path.resolve(root, '..');
export const xlsxPath = process.env.INVENTORY_XLSX ?? path.join(stampsDir, 'Stamp-Collection-Inventory.xlsx');

export const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const readJson = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));

export const cellText = (v) => {
  if (v == null) return '';
  if (typeof v === 'object' && 'richText' in v) return v.richText.map((r) => r.text).join('');
  if (typeof v === 'object' && 'text' in v) return String(v.text);
  return String(v).trim();
};

/** Read the Inventory tab as plain objects keyed by header name. */
export async function readInventory() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('Inventory');
  if (!ws) throw new Error('Sheet "Inventory" not found in ' + xlsxPath);
  const header = ws.getRow(1).values.slice(1).map(cellText);
  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const o = {};
    header.forEach((h, i) => (o[h] = cellText(row.getCell(i + 1).value)));
    if (o.Year && o.Issue) rows.push(o);
  });
  return { header, rows };
}
