import data from '../data/documents.json';
import { getIssue, type Issue } from './collection';

export interface DocImage {
  src: string;
  alt: string;
  caption: string;
}
export interface DocItem {
  slug: string;
  year: string;
  title: string;
  short: string;
  card: string;
  onGrid: boolean;
  body: string;
  facts: [string, string][];
  images: DocImage[];
  related?: string;
  relatedIssue?: Issue;
}

export const documents: DocItem[] = (data.items as DocItem[]).map((d) => {
  const relatedIssue = d.related ? getIssue(d.related) : undefined;
  if (d.related && !relatedIssue) throw new Error(`documents.json: unknown issue ${d.related}`);
  return { ...d, relatedIssue };
});
export const docUrl = (d: Pick<DocItem, 'slug'>) => `/provenance/${d.slug}/`;
