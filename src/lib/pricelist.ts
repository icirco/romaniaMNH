// 1971 Filatelia price list: transcription (src/data/pricelist-1971.csv) and page scans.
import type { ImageMetadata } from 'astro';
import raw from '../data/pricelist-1971.csv?raw';
import { issues, issueUrl, type Issue } from './collection';

export const PAGE_COUNT = 68;
export const PDF_URL = '/downloads/filatelia-lista-de-preturi-1971.pdf';
export const CITATION = 'Filatelia, Lista de preturi, Bucuresti 1971; transcribed by Romania MNH (romaniamnh.com), 2026.';
export const LICENCE = 'Transcription CC BY 4.0, attribution with a link.';

export interface PriceRow {
  no: string;
  printed: string;
  english: string;
  year: string;
  values: string;
  mint: string;
  used: string;
  type: string;
  page: number;
  circled: boolean;
  notes: string;
  /** Issue in this collection with the same 1971 list number. */
  issue?: Issue;
  /** Held: circled by the collector or matched to an issue on this site. */
  held: boolean;
}

/** Minimal RFC 4180 CSV parser (quoted fields, doubled quotes, CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let q = false;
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

// Map list numbers ("773/774", "934 (probable)") to issues.
const byListNo = new Map<string, Issue>();
for (const i of issues) {
  for (const n of (i.listNo1971 ?? '').replace(/\(.*?\)/g, '').split('/')) {
    const k = n.trim();
    if (k) byListNo.set(k, i);
  }
}

const [header, ...body] = parseCsv(raw);
const col = (name: string) => header.indexOf(name);
const C = {
  no: col('no'), printed: col('printed'), english: col('english'), year: col('year'), values: col('values'),
  mint: col('mint_lei'), used: col('used_lei'), type: col('type'), page: col('page'), circled: col('circled'), notes: col('notes'),
};

/** All rows, including text-only page notes (no list number). */
export const allRows: PriceRow[] = body.map((r) => {
  const no = (r[C.no] ?? '').trim();
  const issue = byListNo.get(no);
  const circled = /^(yes|y|true|1)$/i.test((r[C.circled] ?? '').trim());
  return {
    no,
    printed: r[C.printed] ?? '',
    english: r[C.english] ?? '',
    year: (r[C.year] ?? '').trim(),
    values: (r[C.values] ?? '').trim(),
    mint: (r[C.mint] ?? '').trim(),
    used: (r[C.used] ?? '').trim(),
    type: (r[C.type] ?? '').trim(),
    page: Number(r[C.page]) || 0,
    circled,
    notes: r[C.notes] ?? '',
    issue,
    held: circled || !!issue,
  };
});
/** List entries only. */
export const entries = allRows.filter((r) => r.no);
export const pageNotes = (page: number) => allRows.filter((r) => !r.no && r.page === page && r.notes);

export const TYPE_LABEL: Record<string, string> = {
  perf: 'Perforated',
  imperf: 'Imperforate',
  'souvenir-sheet': 'Souvenir sheet',
  'souvenir-sheet-imperf': 'Souvenir sheet, imperf',
};
export const typeLabel = (t: string) => TYPE_LABEL[t] ?? '';
/** Lei as printed in the list, with a decimal comma. */
export const lei = (v: string) => (v ? v.replace('.', ',') : '');

export const years = [...new Set(entries.map((e) => e.year).filter((y) => /^\d{4}$/.test(y)))].sort();
export const entriesForYear = (y: string) => entries.filter((e) => e.year === y);
export const entriesForPage = (p: number) => entries.filter((e) => e.page === p);
export const heldIssueUrl = (r: PriceRow) => (r.issue ? issueUrl(r.issue) : undefined);

// ---------- page scans ----------
const scans = import.meta.glob<{ default: ImageMetadata }>('/src/assets/pricelist/page-*.jpg', { eager: true });
export function pageImage(n: number): ImageMetadata {
  const m = scans[`/src/assets/pricelist/page-${String(n).padStart(2, '0')}.jpg`];
  if (!m) throw new Error(`Missing price-list scan for page ${n}`);
  return m.default;
}
export const pageUrl = (n: number) => `/price-list-1971/page-${n}/`;
export const yearUrl = (y: string) => `/price-list-1971/${y}/`;
export const PAGES = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
