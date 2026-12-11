import Link from 'next/link';
import { prisma } from '@/lib/db';
import MovieCard from '@/components/MovieCard';

// ბაზა build-ის დროს მიუწვდომელია (Railway private network), ამიტომ რენდერი მოთხოვნისას
export const dynamic = 'force-dynamic';

export default async function Home() {
  const [movies, genres] = await Promise.all([
    prisma.movie.findMany({
      where: { published: true },
      orderBy: [{ year: 'desc' }, { updatedAt: 'desc' }],
      take: 60,
      select: { slug: true, title: true, titleKa: true, year: true, posterPath: true },
    }),
    prisma.genre.findMany({ where: { movies: { some: { published: true } } }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <>
      <h1>ფილმები ქართულად</h1>
      <nav className="chips" aria-label="ჟანრები">
        {genres.map(g => <Link key={g.id} href={`/genre/${g.slug}`}>{g.name}</Link>)}
      </nav>
      {movies.length ? (
        <div className="grid">{movies.map(m => <MovieCard key={m.slug} m={m} />)}</div>
      ) : (
        <p className="mute">ჯერ გამოქვეყნებული ფილმი არ არის. დაამატე ადმინ-პანელიდან: /admin</p>
      )}
    </>
  );
}
