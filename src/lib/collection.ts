import type { ImageMetadata } from 'astro';
import data from '../data/issues.json';
import highlightsData from '../data/highlights.json';
import yearsData from '../data/years.json';
import themesData from '../data/themes.json';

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

// ---------- wording helpers ----------
const FORMAT_PLURAL: Record<Format, string> = {
  sheet: 'full sheets',
  block: 'blocks',
  'souvenir-sheet': 'souvenir sheets',
};
const joinAnd = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** "full sheets and souvenir sheets", or "envelope" for envelope-only issues. */
export function formatsPhrase(i: Issue): string {
  if (!i.formats.length) return i.envelopeOnly ? 'original envelope' : 'stamps';
  return joinAnd(i.formats.map((f) => FORMAT_PLURAL[f]));
}

/** Eyebrow on the issue page: "1965 · Perforated + imperforate". */
export const issueEyebrow = (i: Issue) =>
  `${i.year} · ${i.perforation === 'perf+imperf' ? 'Perforated + imperforate' : i.perforation === 'imperf' ? 'Imperforate' : themeLabel(i.theme)}`;

export const issueSubject = (i: Issue) =>
  `Romania MNH - ${i.year} ${i.nameEn}${i.listNo1971 ? ` (${i.listNo1971.replace(' (probable)', '')})` : ''}`;

/** <title> per README: "Romania {year} {nameEn} MNH - {formats} | Romania MNH". */
/** README pattern; the brand suffix is dropped when the title would be too long. */
export function issueTitle(i: Issue): string {
  const f = formatsPhrase(i);
  const base = `Romania ${i.year} ${i.nameEn} MNH - ${f.charAt(0).toUpperCase() + f.slice(1)}`;
  return base.length <= 72 ? `${base} | Romania MNH` : base;
}

/** 160 characters at most: drop the Romanian name, then the closing line, if needed. */
export function issueDescription(i: Issue): string {
  const perf = i.perforation === 'perf+imperf' ? ', perforated and imperforate' : i.perforation === 'imperf' ? ', imperforate' : '';
  const list = i.listNo1971 ? `, 1971 list no. ${i.listNo1971}` : '';
  const tail = '. Photos and details from a private collection.';
  const candidates = [
    `Mint, never-hinged Romania ${i.year} ${i.nameEn} (${i.nameRo}): ${formatsPhrase(i)}${perf}${list}${tail}`,
    `Mint, never-hinged Romania ${i.year} ${i.nameEn}: ${formatsPhrase(i)}${perf}${list}${tail}`,
    `Mint, never-hinged Romania ${i.year} ${i.nameEn}: ${formatsPhrase(i)}${perf}${list}. Photos and details.`,
    `Mint, never-hinged Romania ${i.year} ${i.nameEn}: ${formatsPhrase(i)}${perf}${list}.`,
  ];
  return candidates.find((c) => c.length <= 160) ?? candidates.at(-1)!;
}

export interface Fact {
  k: string;
  v: string;
}
export function issueFacts(i: Issue): Fact[] {
  const perf = i.perforation ? PERF_LABEL[i.perforation].replace('Perf + imperf', 'Perforated and imperforate') : 'Not recorded';
  const facts: Fact[] = [
    { k: 'Year', v: i.yearInferred ? `${i.year} (dated from the series)` : String(i.year) },
    {
      k: '1971 list no.',
      v: i.listNo1971 || (i.year >= 1972 || /after the price list/.test(i.notes) ? 'Issued after the 1971 list' : 'Not recorded'),
    },
    { k: 'Formats held', v: i.envelopeOnly ? 'Envelope photographed, contents not yet photographed' : tidyFormat(i.formatNote) },
    { k: 'Perforation', v: i.perforationNote ? `${perf}. ${i.perforationNote}` : perf },
    { k: 'Quantity', v: i.quantityNote || 'Several copies, not counted' },
    {
      k: 'Michel / Zumstein',
      v: i.michel ? `Michel ${i.michel}` : i.zumstein ? `Zumstein ${i.zumstein}` : 'To be confirmed',
    },
    { k: 'Theme', v: themeLabel(i.theme) },
  ];
  if (i.envelopeLabel) facts.push({ k: 'Name on envelope', v: i.envelopeLabel });
  return facts;
}
function tidyFormat(s: string): string {
  return s
    .replace(/\bof 4\b/g, 'of four')
    .replace(/\bof 5\b/g, 'of five')
    .replace(/\bof 6\b/g, 'of six')
    .replace(/\bof 8\b/g, 'of eight')
    .replace(/\bof 10\b/g, 'of ten')
    .replace(/(\d)L\b/g, '$1 lei')
    .replace(/(\d)b\b/g, '$1 bani')
    .replace(/\s\+\s/g, ', ');
}

/** Same year first, then same theme (nearest years first), up to n. */
export function relatedIssues(i: Issue, n = 4): Issue[] {
  const sameYear = issues.filter((x) => x !== i && x.year === i.year);
  const sameTheme = issues
    .filter((x) => x !== i && x.year !== i.year && x.theme === i.theme)
    .sort((a, b) => Math.abs(a.year - i.year) - Math.abs(b.year - i.year));
  return [...sameYear, ...sameTheme].slice(0, n);
}

// ---------- years and themes ----------
export interface YearInfo {
  intro: string;
  featured: Issue[];
}
export function yearInfo(year: number): YearInfo {
  const y = (yearsData as unknown as Record<string, { intro: string; featured: string[] }>)[String(year)];
  if (!y) throw new Error(`years.json: missing ${year}`);
  return { intro: y.intro, featured: y.featured.map((k) => getIssue(k) ?? fail(`years.json: unknown issue ${k}`)) };
}
export function yearStats(year: number) {
  const list = issuesByYear(year);
  return {
    issues: list.length,
    souvenir: list.filter((i) => i.formats.includes('souvenir-sheet')).length,
    pairs: list.filter((i) => i.perforation === 'perf+imperf').length,
  };
}

export const THEME_PAGES: Theme[] = ['space', 'olympics', 'sport', 'art', 'flora-fauna', 'anniversaries'];
export interface ThemeInfo {
  id: Theme;
  label: string;
  intro: string;
  hero: Issue;
  ctaHeading: string;
  ctaButton: string;
  issues: Issue[];
  from: number;
  to: number;
}
export function themeInfo(id: Theme): ThemeInfo {
  const t = (themesData as unknown as Record<string, { intro: string; hero: string; ctaHeading: string; ctaButton: string }>)[id];
  if (!t) throw new Error(`themes.json: missing ${id}`);
  const list = issues.filter((i) => i.theme === id);
  return {
    id,
    label: themeLabel(id),
    intro: t.intro,
    hero: getIssue(t.hero) ?? fail(`themes.json: unknown issue ${t.hero}`),
    ctaHeading: t.ctaHeading,
    ctaButton: t.ctaButton,
    issues: list,
    from: Math.min(...list.map((i) => i.year)),
    to: Math.max(...list.map((i) => i.year)),
  };
}
export const themeUrl = (id: Theme) => `/collection/theme/${id}/`;

function fail(msg: string): never {
  throw new Error(msg);
}
