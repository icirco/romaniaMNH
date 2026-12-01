import type { ImageMetadata } from 'astro';
import data from '../data/issues.json';
import highlightsData from '../data/highlights.json';

export type Format = 'sheet' | 'block' | 'souvenir-sheet';
export type Perforation = 'perf' | 'imperf' | 'perf+imperf' | null;
export type Theme = 'space' | 'olympics' | 'sport' | 'art' | 'flora-fauna' | 'anniversaries' | 'other';

export interface IssueImage {
  src: string; // path under src/assets, e.g. "img/c/1960-fish.jpg"
  alt: string;
  caption: string;
  kind: 'scan' | 'photo' | 'envelope';
}

export interface Issue {
  slug: string;
  year: number;
  nameEn: string;
  nameRo: string;
  listNo1971?: string;
  formats: Format[];
  formatNote: string;
  perforation: Perforation;
  perforationNote: string;
  theme: Theme;
  quantityNote: string;
  envelopeLabel: string;
  envelopeOnly: boolean;
  notes: string;
  michel?: string;
  zumstein?: string;
  yearInferred: boolean;
  images: IssueImage[];
}

export const issues = data.issues as Issue[];
export const YEARS = Array.from({ length: 14 }, (_, i) => 1960 + i);

export const THEMES: { id: Theme; label: string }[] = [
  { id: 'space', label: 'Space' },
  { id: 'olympics', label: 'Olympics' },
  { id: 'sport', label: 'Sport' },
  { id: 'art', label: 'Art' },
  { id: 'flora-fauna', label: 'Flora & fauna' },
  { id: 'anniversaries', label: 'Anniversaries' },
  { id: 'other', label: 'Other' },
];
export const themeLabel = (t: Theme) => THEMES.find((x) => x.id === t)?.label ?? t;

export const FORMAT_LABEL: Record<Format, string> = {
  sheet: 'Full sheet',
  block: 'Block',
  'souvenir-sheet': 'Souvenir sheet',
};
export const PERF_LABEL: Record<Exclude<Perforation, null>, string> = {
  perf: 'Perforated',
  imperf: 'Imperforate',
  'perf+imperf': 'Perf + imperf',
};

export const issueKey = (i: Pick<Issue, 'year' | 'slug'>) => `${i.year}/${i.slug}`;
export const issueUrl = (i: Pick<Issue, 'year' | 'slug'>) => `/collection/${i.year}/${i.slug}/`;
export const getIssue = (key: string) => issues.find((i) => issueKey(i) === key);
export const issuesByYear = (year: number) => issues.filter((i) => i.year === year);

/** Badges shown on cards: formats, perf/imperf twins, envelope-only. */
export function badges(i: Issue): string[] {
  const b = i.formats.map((f) => FORMAT_LABEL[f]);
  if (i.perforation === 'perf+imperf') b.push('Perf + imperf');
  else if (i.perforation === 'imperf') b.push('Imperforate');
  if (i.envelopeOnly) b.push('Envelope photo');
  return b;
}

/** Mono meta line on cards: "1965 · List no. 773/774". */
export const metaLine = (i: Issue) => `${i.year} · ${i.listNo1971 ? `List no. ${i.listNo1971}` : 'List no. tbc'}`;

// ---------- images ----------
const assetImages = import.meta.glob<{ default: ImageMetadata }>('/src/assets/{img,issues}/**/*.{jpg,jpeg,png}', {
  eager: true,
});
export function imageFor(src: string): ImageMetadata {
  const mod = assetImages[`/src/assets/${src}`];
  if (!mod) throw new Error(`Image not found in src/assets: ${src}`);
  return mod.default;
}
export const mainImage = (i: Issue) => i.images[0];

// ---------- summary figures ----------
export const stats = {
  issues: issues.length,
  souvenirSheetIssues: issues.filter((i) => i.formats.includes('souvenir-sheet')).length,
  perfImperfPairs: issues.filter((i) => i.perforation === 'perf+imperf').length,
  images: issues.reduce((n, i) => n + i.images.length, 0),
  generated: data.generated,
};
export const yearCounts = YEARS.map((y) => ({ year: y, count: issuesByYear(y).length }));

// ---------- highlights ----------
export interface Highlight {
  issue: string;
  also?: string[];
  title: string;
  titleRo?: string;
  years: string;
  format: string;
  note: string;
  home?: number;
}
export const highlights = (highlightsData.items as Highlight[]).map((h) => {
  const issue = getIssue(h.issue);
  if (!issue) throw new Error(`highlights.json: unknown issue ${h.issue}`);
  return { ...h, issueRecord: issue };
});
export const homeHighlights = highlights.filter((h) => h.home).sort((a, b) => a.home! - b.home!);
