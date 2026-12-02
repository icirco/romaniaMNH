// SEO / accessibility audit of the built site (dist/).
//   npm run build && node scripts/audit-dist.mjs
// Checks every HTML page for: title, meta description, canonical, one <h1>,
// Open Graph image, valid JSON-LD (and BreadcrumbList on inner pages),
// <img> alt attributes, lang="en", em-dashes, duplicate titles/descriptions.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { root } from './lib.mjs';

const dist = path.join(root, 'dist');
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
})(dist);

const problems = [];
const titles = new Map();
const descs = new Map();
const stats = { pages: 0, imgs: 0, decorative: 0, jsonld: 0 };
const types = {};
const flag = (file, msg) => problems.push(`${path.relative(dist, file).replace(/\\/g, '/')}: ${msg}`);
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

for (const f of files) {
  stats.pages++;
  const h = readFileSync(f, 'utf8');
  const rel = '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');
  const is404 = rel === '/404.html';
  const title = decode(h.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const desc = decode(h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!title) flag(f, 'no <title>');
  if (title.length > 90) flag(f, `title ${title.length} chars`);
  if (!desc) flag(f, 'no meta description');
  else if (desc.length < 70 || desc.length > 165) flag(f, `description ${desc.length} chars`);
  if (!is404) {
    titles.set(title, [...(titles.get(title) ?? []), rel]);
    descs.set(desc, [...(descs.get(desc) ?? []), rel]);
  }
  if (!h.includes('<link rel="canonical"')) flag(f, 'no canonical');
  if (!h.includes('property="og:image"')) flag(f, 'no og:image');
  if (!/<html lang="en"/.test(h)) flag(f, 'html lang missing');
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) flag(f, `${h1} <h1>`);
  if (h.includes('—')) flag(f, 'em-dash in HTML');

  const blocks = [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const found = new Set();
  for (const b of blocks) {
    try {
      const j = JSON.parse(b[1]);
      stats.jsonld++;
      const add = (o) => {
        if (!o || typeof o !== 'object') return;
        if (o['@type']) found.add(o['@type']);
        (o['@graph'] ?? []).forEach(add);
      };
      add(j);
    } catch (e) {
      flag(f, `invalid JSON-LD: ${e.message}`);
    }
  }
  found.forEach((t) => (types[t] = (types[t] ?? 0) + 1));
  if (rel !== '/' && !is404 && !found.has('BreadcrumbList')) flag(f, 'no BreadcrumbList');
  if (found.has('Product') || found.has('Offer')) flag(f, 'Product/Offer schema (not allowed)');

  for (const m of h.matchAll(/<img\b[^>]*>/g)) {
    stats.imgs++;
    const alt = attr(m[0], 'alt') ?? (/\salt(\s|>|\/)/.test(m[0]) ? '' : undefined);
    if (alt === undefined) flag(f, `img without alt: ${attr(m[0], 'src')?.slice(0, 60)}`);
    else if (alt === '') stats.decorative++;
    if (!attr(m[0], 'width') || !attr(m[0], 'height')) {
      const src = attr(m[0], 'src') ?? '';
      if (!src.startsWith('data:') && !m[0].includes('data-lb-img') && !m[0].includes('data-img'))
        flag(f, `img without width/height: ${src.slice(0, 60)}`);
    }
  }
}
for (const [t, pages] of titles) if (pages.length > 1) problems.push(`duplicate title "${t}": ${pages.join(', ')}`);
for (const [d, pages] of descs) if (pages.length > 1) problems.push(`duplicate description (${pages.length} pages): ${pages.slice(0, 4).join(', ')}`);

for (const p of ['sitemap-index.xml', 'robots.txt', 'llms.txt', 'CNAME', '404.html']) if (!existsSync(path.join(dist, p))) problems.push(`missing ${p}`);

console.log(stats, '\nJSON-LD types:', types);
console.log(problems.length ? `\n${problems.length} problem(s):\n- ${problems.join('\n- ')}` : '\nNo problems found.');
process.exitCode = problems.length ? 1 : 0;
