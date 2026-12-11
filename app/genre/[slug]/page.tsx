import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { prisma } from '@/lib/db';
import MovieCard from '@/components/MovieCard';

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

const getGenre = cache((slug: string) =>
  prisma.genre.findUnique({
    where: { slug },
    include: {
      movies: {
        where: { published: true },
        orderBy: { year: 'desc' },
        select: { slug: true, title: true, titleKa: true, year: true, posterPath: true },
      },
    },
  }),
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = await getGenre((await params).slug);
  if (!g) return {};
  return {
    title: `${g.name} — ფილმები ქართულად`,
    description: `${g.name} ჟანრის ფილმები: აღწერები ქართულად, მსახიობები და ტრეილერები.`,
    alternates: { canonical: `/genre/${g.slug}` },
  };
}

export default async function GenrePage({ params }: Params) {
  const g = await getGenre((await params).slug);
  if (!g || !g.movies.length) notFound();
  return (
    <>
      <h1>{g.name}</h1>
      <p className="mute">{g.movies.length} ფილმი</p>
      <div className="grid" style={{ marginTop: 20 }}>{g.movies.map(m => <MovieCard key={m.slug} m={m} />)}</div>
    </>
  );
}
