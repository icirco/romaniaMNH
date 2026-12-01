import type { APIRoute } from 'astro';
import PDFDocument from 'pdfkit';
import path from 'node:path';
import { inventoryRows, DISCLAIMER, UPDATED } from '../../lib/inventory';
import { SITE_URL, EMAIL } from '../../config/site';

// Static TTFs (full character set) from @expo-google-fonts; the site's own
// web fonts are split subsets that PDF embedding cannot use.
const FONTS = path.resolve(process.cwd(), 'node_modules/@expo-google-fonts');
const SERIF = path.join(FONTS, 'newsreader/400Regular/Newsreader_400Regular.ttf');
const SERIF_I = path.join(FONTS, 'newsreader/400Regular_Italic/Newsreader_400Regular_Italic.ttf');
const SERIF_M = path.join(FONTS, 'newsreader/500Medium/Newsreader_500Medium.ttf');
const MONO = path.join(FONTS, 'ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf');

const INK = '#1f1c17';
const MUTED = '#6f675a';
const RULE = '#ddd6c8';
const ACCENT = '#9a3b26';

const COLS = [
  { label: 'Year', w: 38, font: 'mono', get: (r: (typeof inventoryRows)[number]) => String(r.year) },
  { label: 'List no.', w: 62, font: 'mono', get: (r: (typeof inventoryRows)[number]) => r.listNo },
  { label: 'Issue', w: 145, font: 'serif', get: (r: (typeof inventoryRows)[number]) => r.nameEn },
  { label: 'Romanian', w: 140, font: 'italic', get: (r: (typeof inventoryRows)[number]) => r.nameRo },
  { label: 'Formats', w: 90, font: 'mono', get: (r: (typeof inventoryRows)[number]) => r.formats },
  { label: 'Perf', w: 62, font: 'mono', get: (r: (typeof inventoryRows)[number]) => r.perforation },
  { label: 'Theme', w: 70, font: 'mono', get: (r: (typeof inventoryRows)[number]) => r.theme },
  { label: 'Quantity', w: 100, font: 'mono', get: (r: (typeof inventoryRows)[number]) => r.quantity },
];

export const GET: APIRoute = async () => {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    bufferPages: true,
    margins: { top: 40, bottom: 40, left: 40, right: 40 },
    info: { Title: 'Romania MNH inventory, 1960–1973', Author: 'Romania MNH', Subject: 'Inventory of a mint, never-hinged Romanian stamp collection' },
  });
  doc.registerFont('serif', SERIF);
  doc.registerFont('italic', SERIF_I);
  doc.registerFont('medium', SERIF_M);
  doc.registerFont('mono', MONO);

  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res) => doc.on('end', () => res(Buffer.concat(chunks))));

  const left = doc.page.margins.left;
  const gap = 7;
  const bottom = () => doc.page.height - doc.page.margins.bottom - 20;

  // Title block
  doc.font('medium').fontSize(22).fillColor(INK).text('Romania MNH: inventory, 1960–1973', left, 40);
  doc.font('mono').fontSize(8.5).fillColor(MUTED).text(`${inventoryRows.length} issues · updated ${UPDATED} · ${SITE_URL}/inventory/`);
  doc.moveDown(0.6);
  doc.font('italic').fontSize(10).fillColor(INK).text(DISCLAIMER, { width: 760 });
  doc.moveDown(0.8);

  const header = () => {
    const y = doc.y;
    doc.moveTo(left, y).lineTo(left + 760, y).lineWidth(1).strokeColor(INK).stroke();
    let x = left;
    doc.font('mono').fontSize(7.5).fillColor(MUTED);
    for (const c of COLS) {
      doc.text(c.label.toUpperCase(), x, y + 5, { width: c.w, lineBreak: false });
      x += c.w + gap;
    }
    doc.y = y + 18;
    doc.moveTo(left, doc.y).lineTo(left + 760, doc.y).lineWidth(0.5).strokeColor(INK).stroke();
    doc.y += 4;
  };

  const setFont = (f: string) => {
    if (f === 'mono') doc.font('mono').fontSize(8);
    else doc.font(f).fontSize(10);
  };
  const rowHeight = (r: (typeof inventoryRows)[number]) =>
    Math.max(...COLS.map((c) => (setFont(c.font), doc.heightOfString(c.get(r) || ' ', { width: c.w })))) + 8;

  header();
  for (const r of inventoryRows) {
    const h = rowHeight(r);
    if (doc.y + h > bottom()) {
      doc.addPage();
      doc.y = doc.page.margins.top;
      header();
    }
    const y = doc.y;
    let x = left;
    for (const c of COLS) {
      setFont(c.font);
      doc.fillColor(c.label === 'List no.' ? ACCENT : INK);
      doc.text(c.get(r), x, y + 3, {
        width: c.w,
        link: c.label === 'Issue' ? r.url : undefined,
      });
      x += c.w + gap;
    }
    doc.y = y + h;
    doc.moveTo(left, doc.y).lineTo(left + 760, doc.y).lineWidth(0.5).strokeColor(RULE).stroke();
  }

  // Footer on every page
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    // Draw inside the bottom margin without triggering a new page.
    const bottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font('mono').fontSize(7.5).fillColor(MUTED);
    doc.text(
      `Romania MNH · ${EMAIL} · Images © owner · page ${i + 1} of ${range.count}`,
      left,
      doc.page.height - bottomMargin + 14,
      { width: 760, align: 'right', lineBreak: false },
    );
    doc.page.margins.bottom = bottomMargin;
  }

  doc.end();
  const buf = await done;
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'application/pdf' } });
};
