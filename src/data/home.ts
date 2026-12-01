import type { ImageMetadata } from 'astro';

import y1960 from '../assets/img/c/1960-fish.jpg';
import y1961 from '../assets/img/1961-marina.jpg';
import y1962 from '../assets/img/c/1962-republic.jpg';
import y1963 from '../assets/img/c/1963-luna4.jpg';
import y1964 from '../assets/img/c/1964-tokyo.jpg';
import y1965 from '../assets/img/1965-iron-gates.jpg';
import y1966 from '../assets/img/c/1966-world-cup.jpg';
import y1967 from '../assets/img/1967-expo.jpg';
import y1968 from '../assets/img/1968-grenoble.jpg';
import y1969 from '../assets/img/1969-three-graces.jpg';
import y1970 from '../assets/img/1970-fresce.jpg';
import y1971 from '../assets/img/1971-balkanfila.jpg';
import y1972 from '../assets/img/1972-apollo.jpg';
import y1973 from '../assets/img/c/1973-cantemir.jpg';

import hNudes from '../assets/img/1969-nudes-brown.jpg';
import hIronGates from '../assets/img/1965-iron-gates.jpg';
import hShooting from '../assets/img/1965-shooting-imperf.jpg';
import hGrenoble from '../assets/img/1968-grenoble.jpg';
import hMiro from '../assets/img/1970-miro.jpg';
import hApollo from '../assets/img/1972-apollo.jpg';

// Step 1 stand-in. Issue counts come from Stamp-Collection-Inventory.xlsx (Nov 2026).
// Step 2 replaces this with values derived from src/data/issues.json.
export const facts = [
  { v: '1960–73', l: 'Years covered' },
  { v: '99+', l: 'Issues documented' },
  { v: '29+', l: 'Souvenir-sheet issues' },
  { v: 'MNH', l: 'Mint, never hinged' },
];

export const years: { y: number; n: number; img: ImageMetadata }[] = [
  { y: 1960, n: 4, img: y1960 },
  { y: 1961, n: 4, img: y1961 },
  { y: 1962, n: 10, img: y1962 },
  { y: 1963, n: 3, img: y1963 },
  { y: 1964, n: 4, img: y1964 },
  { y: 1965, n: 11, img: y1965 },
  { y: 1966, n: 8, img: y1966 },
  { y: 1967, n: 9, img: y1967 },
  { y: 1968, n: 11, img: y1968 },
  { y: 1969, n: 6, img: y1969 },
  { y: 1970, n: 6, img: y1970 },
  { y: 1971, n: 8, img: y1971 },
  { y: 1972, n: 12, img: y1972 },
  { y: 1973, n: 3, img: y1973 },
];

// Links point at /highlights/ until issue pages exist (step 3).
export const highlights = [
  { t: 'Art reproductions: the nudes', ro: 'Reproduceri de artă - Nuduri', y: '1969 · 1971', fmt: 'Full sheets + souvenir sheet', img: hNudes, alt: 'Romania 1969 art reproductions, nudes, full sheet' },
  { t: 'Iron Gates hydro-electric project', ro: 'Porțile de Fier, România - Iugoslavia', y: '1965', fmt: 'Souvenir sheets', img: hIronGates, alt: 'Romania 1965 Iron Gates souvenir sheets' },
  { t: 'European Shooting Championships', ro: 'Campionatele europene de tir', y: '1965', fmt: 'Perf + imperf blocks', img: hShooting, alt: 'Romania 1965 European Shooting Championships, imperforate block' },
  { t: 'Grenoble Winter Olympics', ro: 'Jocurile Olimpice de iarnă Grenoble', y: '1968', fmt: 'Full sheets', img: hGrenoble, alt: 'Romania 1968 Grenoble Winter Olympics, full sheet' },
  { t: 'Inundația II, Joan Miró', ro: 'Inundația II - Joan Miró', y: '1970', fmt: 'Souvenir sheet 3 L', img: hMiro, alt: 'Romania 1970 Joan Miró souvenir sheet' },
  { t: 'End of the Apollo programme', ro: 'Încheierea programului Apollo', y: '1972', fmt: 'Full sheets', img: hApollo, alt: 'Romania 1972 end of the Apollo programme, full sheets' },
];
