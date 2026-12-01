import type { APIRoute } from 'astro';
import ExcelJS from 'exceljs';
import { allRows, CITATION, LICENCE } from '../../lib/pricelist';
import { SITE_URL } from '../../config/site';

const COLS = [
  { key: 'no', header: 'List no.', width: 9 },
  { key: 'printed', header: 'As printed', width: 46 },
  { key: 'english', header: 'English', width: 40 },
  { key: 'year', header: 'Year', width: 7 },
  { key: 'values', header: 'Values', width: 8 },
  { key: 'mint', header: 'Mint (lei)', width: 11 },
  { key: 'used', header: 'Used (lei)', width: 11 },
  { key: 'type', header: 'Type', width: 20 },
  { key: 'page', header: 'Page', width: 6 },
  { key: 'circled', header: 'Circled by the collector', width: 12 },
  { key: 'notes', header: 'Transcription notes', width: 60 },
] as const;

export const GET: APIRoute = async () => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Romania MNH';
  wb.title = 'Filatelia, Lista de preturi, Bucuresti 1971: transcription';
  const ws = wb.addWorksheet('Price list 1971', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = COLS.map((c) => ({ header: c.header, key: c.key, width: c.width }));
  ws.getRow(1).font = { bold: true };
  for (const r of allRows) {
    ws.addRow({
      ...Object.fromEntries(COLS.map((c) => [c.key, r[c.key]])),
      mint: r.mint === '' ? '' : Number(r.mint),
      used: r.used === '' ? '' : Number(r.used),
      values: r.values === '' ? '' : Number(r.values) || r.values,
      year: r.year === '' ? '' : Number(r.year) || r.year,
      circled: r.circled ? 'yes' : '',
    });
  }
  ws.getColumn('mint').numFmt = '0.00';
  ws.getColumn('used').numFmt = '0.00';
  ws.autoFilter = { from: 'A1', to: { row: 1, column: COLS.length } };

  const about = wb.addWorksheet('About');
  about.columns = [{ width: 110 }];
  [
    'Filatelia "Lista de prețuri", Întreprinderea Filatelia, Bucharest 1971: transcription',
    `Cite as: ${CITATION}`,
    LICENCE + ' https://creativecommons.org/licenses/by/4.0/',
    `Source and page scans: ${SITE_URL}/price-list-1971/`,
    'Historical state list prices, reproduced as a document. Uncertain readings are explained in the notes column; corrections welcome at info@romaniamnh.com.',
  ].forEach((t) => about.addRow([t]));
  about.getRow(1).font = { bold: true };

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
};
