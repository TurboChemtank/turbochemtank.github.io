import { getCollection, type CollectionEntry } from 'astro:content';

export type Solution = CollectionEntry<'solutions'>;

export async function listSolutions() {
  return (await getCollection('solutions')).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }).replaceAll('-', '.');
}

export function problemInfo(title: string) {
  const clean = title.replace(/（[^（）]+）\s*$/, '').trim();
  const match = clean.match(/^(Codeforces|Gym|AtCoder) #([\w ]+?)(?:\. | - )(.+)$/i);
  if (match) return { platform: match[1], number: match[2].replaceAll(' ', '').toUpperCase(), name: match[3] };
  const contest = clean.match(/AtCoder Beginner Contest (\d+)/);
  if (contest) return { platform: 'AtCoder', number: 'ABC' + contest[1], name: clean };
  return { platform: '其他', number: '', name: clean };
}
