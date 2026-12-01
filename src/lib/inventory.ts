// One row builder for the inventory table and every download (CSV, XLSX, PDF),
// so the files always match the page.
import { SITE_URL, LAST_UPDATED } from '../config/site';
import { issues, issueUrl, themeLabel, FORMAT_LABEL, PERF_LABEL, type Issue } from './collection';

export interface InventoryRow {
  year: number;
  listNo: string;
  nameEn: string;
  nameRo: string;
  formats: string;
  perforation: string;
  theme: string;
  quantity: string;
  catalogue: string;
  notes: string;
  url: string;
  issue: Issue;
}

export const inventoryRows: InventoryRow[] = issues.map((i) => ({
  year: i.year,
  listNo: i.listNo1971 ?? '',
  nameEn: i.nameEn,
  nameRo: i.nameRo,
  formats: i.envelopeOnly && !i.formats.length ? 'Envelope' : i.formats.map((f) => FORMAT_LABEL[f]).join(', '),
  perforation: i.perforation ? PERF_LABEL[i.perforation] : '',
  theme: themeLabel(i.theme),
  quantity: i.quantityNote || 'Several copies, not counted',
  catalogue: i.michel ? `Michel ${i.michel}` : i.zumstein ? `Zumstein ${i.zumstein}` : '',
  notes: i.notes,
  url: `${SITE_URL}${issueUrl(i)}`,
  issue: i,
}));

/** Columns used by every download, in order. */
export const EXPORT_COLUMNS: { key: Exclude<keyof InventoryRow, 'issue'>; label: string; width: number }[] = [
  { key: 'year', label: 'Year', width: 7 },
  { key: 'listNo', label: '1971 list no.', width: 14 },
  { key: 'nameEn', label: 'Issue', width: 42 },
  { key: 'nameRo', label: 'Romanian name', width: 42 },
  { key: 'formats', label: 'Formats', width: 30 },
  { key: 'perforation', label: 'Perforation', width: 14 },
  { key: 'theme', label: 'Theme', width: 14 },
  { key: 'quantity', label: 'Quantity', width: 36 },
  { key: 'catalogue', label: 'Michel / Zumstein', width: 18 },
  { key: 'notes', label: 'Notes', width: 60 },
  { key: 'url', label: 'Page', width: 60 },
];

export const DISCLAIMER =
  'Sample-based estimate, not a census: some envelopes are unopened, opened ones hold more than was photographed, and most items exist in several copies. Quantities are noted only where the envelope records them.';

export const DOWNLOAD_BASENAME = 'romania-mnh-inventory';
export const UPDATED = LAST_UPDATED;
