import type { APIRoute } from 'astro';
import ExcelJS from 'exceljs';
import { inventoryRows, EXPORT_COLUMNS, DISCLAIMER, UPDATED } from '../../lib/inventory';
import { SITE_URL } from '../../config/site';

export const GET: APIRoute = async () => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Romania MNH';
  wb.title = 'Romania MNH inventory, 1960–1973';

  const ws = wb.addWorksheet('Inventory', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = EXPORT_COLUMNS.map((c) => ({ header: c.label, key: c.key, width: c.width }));
  ws.getRow(1).font = { bold: true };
  for (const r of inventoryRows) {
    const row = ws.addRow(Object.fromEntries(EXPORT_COLUMNS.map((c) => [c.key, r[c.key]])));
    row.getCell('url').value = { text: r.url, hyperlink: r.url };
  }
  ws.autoFilter = { from: 'A1', to: { row: 1, column: EXPORT_COLUMNS.length } };
  ws.eachRow((row, n) => {
    if (n > 1) row.alignment = { vertical: 'top', wrapText: true };
  });

  const about = wb.addWorksheet('About');
  about.columns = [{ width: 110 }];
  [
    'Romania MNH: inventory of a mint, never-hinged Romanian stamp collection, 1960–1973',
    `Source: ${SITE_URL}/inventory/`,
    `Updated: ${UPDATED}`,
    DISCLAIMER,
    'Images © owner, may be shared with a link back. Contact: info@romaniamnh.com',
  ].forEach((t) => about.addRow([t]));
  about.getRow(1).font = { bold: true };

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
};
