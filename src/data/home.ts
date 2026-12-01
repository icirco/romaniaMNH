import type { ImageMetadata } from 'astro';
import { stats, yearCounts, homeHighlights, imageFor, mainImage, issueUrl } from '../lib/collection';

// Year-strip thumbnails chosen in design 1a (one striking item per year).
const YEAR_THUMBS: Record<number, string> = {
  1960: 'img/c/1960-fish.jpg',
  1961: 'img/1961-marina.jpg',
  1962: 'img/c/1962-republic.jpg',
  1963: 'img/c/1963-luna4.jpg',
  1964: 'img/c/1964-tokyo.jpg',
  1965: 'img/1965-iron-gates.jpg',
  1966: 'img/c/1966-world-cup.jpg',
  1967: 'img/1967-expo.jpg',
  1968: 'img/1968-grenoble.jpg',
  1969: 'img/1969-three-graces.jpg',
  1970: 'img/1970-fresce.jpg',
  1971: 'img/1971-balkanfila.jpg',
  1972: 'img/1972-apollo.jpg',
  1973: 'img/c/1973-cantemir.jpg',
};

export const facts = [
  { v: '1960–73', l: 'Years covered' },
  { v: `${stats.issues}+`, l: 'Issues documented' },
  { v: `${stats.souvenirSheetIssues}+`, l: 'Souvenir-sheet issues' },
  { v: 'MNH', l: 'Mint, never hinged' },
];

export const years: { y: number; n: number; img: ImageMetadata }[] = yearCounts.map(({ year, count }) => ({
  y: year,
  n: count,
  img: imageFor(YEAR_THUMBS[year]),
}));

export const highlights = homeHighlights.map((h) => {
  const main = mainImage(h.issueRecord);
  return {
    t: h.title,
    ro: h.titleRo ?? h.issueRecord.nameRo,
    y: h.years,
    fmt: h.format,
    img: imageFor(main.src),
    alt: main.alt,
    href: issueUrl(h.issueRecord),
  };
});
