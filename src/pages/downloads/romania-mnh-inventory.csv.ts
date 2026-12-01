import type { APIRoute } from 'astro';
import { inventoryRows, EXPORT_COLUMNS } from '../../lib/inventory';

const cell = (v: unknown) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const GET: APIRoute = () => {
  const lines = [
    EXPORT_COLUMNS.map((c) => cell(c.label)).join(','),
    ...inventoryRows.map((r) => EXPORT_COLUMNS.map((c) => cell(r[c.key])).join(',')),
  ];
  // BOM so Excel opens the Romanian diacritics correctly.
  return new Response('﻿' + lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
