import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'work'>;
export const pagePath = (project: Project) => `/work/${project.id}/`;
export function actions({data}: Project) {
  return [
    { label: 'Code', url: data.repository },
    { label: 'Demo', url: data.demo },
    { label: 'Final report', url: data.report },
    ...data.sources
  ].filter(item => item.url.startsWith('https://'));
}

export async function projects() {
  const all = await getCollection('work', ({data}) => !data.draft && !data.hidden);
  for (const entry of all) {
    if (!entry.data.study && !actions(entry).length) throw new Error(`Missing resource for ${entry.id}`);
    if (entry.data.study && !entry.body?.trim()) throw new Error(`Empty study: ${entry.id}`);
  }
  return all.sort((a,b) => (a.data.featured ?? Infinity) - (b.data.featured ?? Infinity)
    || a.data.title.localeCompare(b.data.title, 'en'));
}
