// Writes dist/sitemap-images.xml after the build: for every issue and document
// page, the images in its gallery (Google image sitemap format). Image URLs are
// content-hashed, so they are read from the built HTML.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export default function imageSitemap({ site }) {
  return {
    name: 'image-sitemap',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const pages = [];
        (function walk(d) {
          for (const f of readdirSync(d)) {
            const p = path.join(d, f);
            if (statSync(p).isDirectory()) walk(p);
            else if (f === 'index.html') pages.push(p);
          }
        })(dist);

        let count = 0;
        const urls = [];
        for (const file of pages) {
          const rel = '/' + path.relative(dist, path.dirname(file)).replace(/\\/g, '/');
          const route = rel === '/' ? '/' : `${rel}/`;
          if (!/^\/(collection\/\d{4}\/[^/]+|provenance\/[^/]+)\/$/.test(route)) continue;
          const html = readFileSync(file, 'utf8');
          const gallery = html.match(/data-slides[\s\S]*?<\/div>\s*(?:<span class="counter|<div class="thumbs|<\/div>)/)?.[0] ?? '';
          const imgs = [...gallery.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*\balt="([^"]*)"/g)];
          if (!imgs.length) continue;
          const entries = imgs.map(([, src, alt]) => {
            count++;
            return `    <image:image><image:loc>${esc(new URL(src, site).href)}</image:loc><image:caption>${esc(decode(alt))}</image:caption></image:image>`;
          });
          urls.push(`  <url>\n    <loc>${esc(new URL(route, site).href)}</loc>\n${entries.join('\n')}\n  </url>`);
        }
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
        writeFileSync(path.join(dist, 'sitemap-images.xml'), xml);
        logger.info(`sitemap-images.xml: ${urls.length} pages, ${count} images`);
      },
    },
  };
}
