import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import MovieCard from '@/components/MovieCard';

export const metadata: Metadata = { title: 'ძებნა', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').trim().slice(0, 100);
  const movies = q
    ? await prisma.movie.findMany({
        where: {
          published: true,
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { titleKa: { contains: q, mode: 'insensitive' } },
            { originalTitle: { contains: q, mode: 'insensitive' } },
            { credits: { some: { person: { name: { contains: q, mode: 'insensitive' } } } } },
          ],
        },
        orderBy: { year: 'desc' },
        take: 60,
        select: { slug: true, title: true, titleKa: true, year: true, posterPath: true },
      })
    : [];
  return (
    <>
      <h1>ძებნა{q && `: „${q}“`}</h1>
      {q && !movies.length && <p className="mute">ვერაფერი მოიძებნა.</p>}
      <div className="grid" style={{ marginTop: 20 }}>{movies.map(m => <MovieCard key={m.slug} m={m} />)}</div>
    </>
  );
}
