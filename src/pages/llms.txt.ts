import type { APIRoute } from 'astro';
import { useStrings } from '../i18n';
import { EMAIL, SITE_URL, LAST_UPDATED } from '../config/site';
import { sections } from '../config/pages';
import { facts, years } from '../data/home';
import { issues, issueUrl, formatsPhrase } from '../lib/collection';

// Plain-text site summary for LLMs and AI assistants (https://llmstxt.org).
export const GET: APIRoute = () => {
  const t = useStrings();
  const total = years.reduce((n, y) => n + y.n, 0);

  const body = `# ${t.site.name}

> ${t.site.defaultDescription}

${t.site.summary}

## Key facts

${facts
  .filter((f) => /\d/.test(f.v))
  .map((f) => `- ${f.l}: ${f.v}${f.v.includes('+') ? ' (documented in sample; the full collection holds more)' : ''}`)
  .join('\n')}
- Condition: mint, never hinged (MNH)
- Formats: full sheets, blocks of four, souvenir sheets; some issues held both perforated and imperforate
- Storage: one hand-labelled envelope per issue; labels give year, issue and the item number from the official 1971 Filatelia price list
- Status: private collection, nothing for sale on the site, no prices or valuations given

## Issues documented per year (sample, ${total} issues)

${years.map((y) => `- ${y.y}: ${y.n} issues`).join('\n')}

## Pages

${sections.map((s) => `- [${s.title}](${SITE_URL}${s.path}): ${s.description}`).join('\n')}

## Issues

Each issue has its own page with photos, the 1971 price-list number where known, formats, perforation and the collector's envelope label.

${issues
  .map(
    (i) =>
      `- [${i.year} ${i.nameEn}](${SITE_URL}${issueUrl(i)}) (${i.nameRo}): ${formatsPhrase(i)}${
        i.perforation === 'perf+imperf' ? ', perforated and imperforate' : ''
      }${i.listNo1971 ? `; 1971 list no. ${i.listNo1971}` : ''}`,
  )
  .join('\n')}

## Contact

- Email: ${EMAIL} (collectors, auction houses and dealers)

## Notes for citation

- ${t.sample.full}
- Images © owner, may be shared with a link back to ${SITE_URL}/.
- Last updated: ${LAST_UPDATED}.
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
