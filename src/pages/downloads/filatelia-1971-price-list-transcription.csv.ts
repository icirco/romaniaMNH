import type { APIRoute } from 'astro';
import { allRows } from '../../lib/pricelist';

export const PRICE_COLUMNS = [
  ['no', 'List no.'],
  ['printed', 'As printed'],
  ['english', 'English'],
  ['year', 'Year'],
  ['values', 'Values'],
  ['mint', 'Mint (lei)'],
  ['used', 'Used (lei)'],
  ['type', 'Type'],
  ['page', 'Page'],
  ['circled', 'Circled by the collector'],
  ['notes', 'Transcription notes'],
] as const;

const cell = (v: unknown) => {
  const s = typeof v === 'boolean' ? (v ? 'yes' : '') : String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const GET: APIRoute = () => {
  const lines = [
    PRICE_COLUMNS.map(([, l]) => cell(l)).join(','),
    ...allRows.map((r) => PRICE_COLUMNS.map(([k]) => cell(r[k])).join(',')),
  ];
  return new Response('﻿' + lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
