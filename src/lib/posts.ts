import { getCollection, type CollectionEntry } from 'astro:content';

const FILENAME = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})-(?<name>.+)$/;
const MORE = '<!--more-->';

export interface Post {
  entry: CollectionEntry<'posts'>;
  title: string;
  date: Date;
  /** YYYY-MM-DD, as shown on the site. */
  dateLabel: string;
  url: string;
  params: { year: string; month: string; day: string; name: string };
  /** Plain-text summary for the archive, RSS and meta tags. */
  excerpt: string;
}

/** Turn a chunk of Markdown into a single line of plain text. */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\{[:.#][^}]*\}/g, '')
    .replace(/^\s{0,3}(#{1,6}|[-*+]|\d+\.|>)\s+/gm, '')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function excerptOf(entry: CollectionEntry<'posts'>): string {
  if (entry.data.excerpt) return toPlainText(entry.data.excerpt);
  const body = entry.body ?? '';
  // Use everything before <!--more-->, otherwise just the first paragraph.
  const intro = body.includes(MORE) ? body.split(MORE)[0] : body.trim().split(/\n\s*\n/)[0];
  return toPlainText(intro ?? '');
}

function toPost(entry: CollectionEntry<'posts'>): Post {
  const match = entry.id.match(FILENAME);
  if (!match?.groups) {
    throw new Error(`Post "${entry.id}" must be named YYYY-MM-DD-name.md`);
  }
  const { year, month, day, name } = match.groups as Post['params'];
  return {
    entry,
    title: entry.data.title,
    date: new Date(`${year}-${month}-${day}T00:00:00Z`),
    dateLabel: `${year}-${month}-${day}`,
    url: `/posts/${year}/${month}/${day}/${name}`,
    params: { year, month, day, name },
    excerpt: excerptOf(entry),
  };
}

/** Published posts, newest first. Drafts are included only in `astro dev`. */
export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('posts', (e) => import.meta.env.DEV || e.data.published);
  return entries.map(toPost).sort((a, b) => b.date.getTime() - a.date.getTime());
}
