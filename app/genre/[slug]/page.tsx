import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { prisma } from '@/lib/db';
import MovieCard, { cardSelect } from '@/components/MovieCard';

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

const getGenre = cache((slug: string) =>
  prisma.genre.findUnique({
    where: { slug },
    include: {
      movies: {
        where: { published: true },
        orderBy: [{ popularity: { sort: 'desc', nulls: 'last' } }, { year: 'desc' }],
        select: cardSelect,
      },
    },
  }),
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = await getGenre((await params).slug);
  if (!g) return {};
  return {
    title: `${g.name} — ფილმები და სერიალები ქართულად`,
    description: `${g.name}: ფილმები და სერიალები ქართული აღწერით, მსახიობებით, რეიტინგით და ტრეილერებით.`,
    alternates: { canonical: `/genre/${g.slug}` },
  };
}

export default async function GenrePage({ params }: Params) {
  const g = await getGenre((await params).slug);
  if (!g || !g.movies.length) notFound();
  return (
    <>
      <div className="band"><div className="wrap"><h1>{g.name}</h1><p>{g.movies.length} სათაური</p></div></div>
      <div className="wrap" style={{ paddingTop: 30 }}>
        <div className="grid">{g.movies.map(m => <MovieCard key={m.slug} m={m} />)}</div>
      </div>
    </>
  );
}
