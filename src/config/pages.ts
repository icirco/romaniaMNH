/**
 * Published sections, used for /llms.txt. Add each section here when its
 * pages go live (steps 4–6), so machine-readable indexes never list a 404.
 */
export const sections: { path: string; title: string; description: string }[] = [
  {
    path: '/',
    title: 'Home',
    description: 'Overview of the collection: years covered, issues per year, highlights and provenance summary.',
  },
  {
    path: '/collection/',
    title: 'All issues',
    description: 'Every documented issue, filterable by year, theme and format.',
  },
  {
    path: '/collection/1965/',
    title: 'Year pages (1960 to 1973)',
    description: 'One page per year at /collection/<year>/ with the issues held and a short summary.',
  },
  {
    path: '/highlights/',
    title: 'Highlights',
    description: 'The items an expert checks first: perforated and imperforate pairs, souvenir sheets in quantity, art and space.',
  },
  {
    path: '/gallery/',
    title: 'Gallery',
    description: 'Every stamp photograph in the collection, filterable by theme.',
  },
  {
    path: '/inventory/',
    title: 'Inventory',
    description:
      'Searchable table of every documented issue. Downloads: /downloads/romania-mnh-inventory.csv, .xlsx and .pdf.',
  },
  {
    path: '/provenance/',
    title: 'Provenance',
    description: "The collector's story and the documents that support it: the circled 1971 price list, a 1973 stamp-factory slip, a 1984 purchase list, covers and magazines.",
  },
  {
    path: '/about-the-collection/',
    title: 'Size and condition',
    description: 'Formats held, typical quantities, storage and condition. Explains why the figures are a sample, not a census.',
  },
  {
    path: '/contact/',
    title: 'Contact',
    description: 'How to reach the owner: email info@romaniamnh.com. No phone, no visits, no contact form.',
  },
  {
    path: '/price-list-1971/',
    title: '1971 Filatelia price list (free reference)',
    description:
      'Transcription of the official 1971 Romanian state stamp price list (Lista de prețuri, Întreprinderea Filatelia), with year views at /price-list-1971/<year>/ and all 68 page scans at /price-list-1971/page-<n>/. Downloads with prices: /downloads/filatelia-1971-price-list-transcription.csv and .xlsx; scan: /downloads/filatelia-lista-de-preturi-1971.pdf. Licence CC BY 4.0.',
  },
  {
    path: '/collection/theme/space/',
    title: 'Theme pages',
    description: 'Space, Olympics, sport, art, flora and fauna, and anniversaries, at /collection/theme/<theme>/.',
  },
];
