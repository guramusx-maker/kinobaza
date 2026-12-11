import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { siteUrl, titleHref } from '@/lib/format';

// ბაზა build-ის დროს მიუწვდომელია (Railway private network), ამიტომ რენდერი მოთხოვნისას
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pub = { published: true };
  const [movies, genres, people] = await Promise.all([
    prisma.movie.findMany({ where: pub, select: { kind: true, slug: true, updatedAt: true } }),
    prisma.genre.findMany({ where: { movies: { some: pub } }, select: { slug: true } }),
    prisma.person.findMany({ where: { credits: { some: { movie: pub } } }, select: { slug: true }, take: 40000 }),
  ]);
  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/films`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/series`, changeFrequency: 'daily', priority: 0.9 },
    ...movies.map(m => ({ url: `${base}${titleHref(m)}`, lastModified: m.updatedAt, priority: 0.8 })),
    ...genres.map(g => ({ url: `${base}/genre/${g.slug}`, priority: 0.6 })),
    ...people.map(p => ({ url: `${base}/person/${p.slug}`, priority: 0.4 })),
  ];
}
