import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { prisma } from '@/lib/db';
import { img } from '@/lib/format';
import MovieCard from '@/components/MovieCard';

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

const ROLE: Record<string, string> = { DIRECTOR: 'რეჟისორი', WRITER: 'სცენარისტი', CAST: 'მსახიობი' };

const getPerson = cache((slug: string) =>
  prisma.person.findUnique({
    where: { slug },
    include: {
      credits: {
        where: { movie: { published: true } },
        include: { movie: { select: { slug: true, title: true, titleKa: true, year: true, posterPath: true } } },
        orderBy: { movie: { year: 'desc' } },
      },
    },
  }),
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPerson((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} — ფილმები`,
    description: `${p.name}: ფილმოგრაფია ქართულად — ფილმები, როლები და აღწერები.`,
    alternates: { canonical: `/person/${p.slug}` },
  };
}

export default async function PersonPage({ params }: Params) {
  const p = await getPerson((await params).slug);
  if (!p || !p.credits.length) notFound();
  const roles = [...new Set(p.credits.map(c => ROLE[c.role]))].join(', ');
  const seen = new Set<string>();
  const movies = p.credits.filter(c => !seen.has(c.movie.slug) && seen.add(c.movie.slug)).map(c => c.movie);
  const photo = img(p.profilePath, 'w185');

  return (
    <>
      <div className="row" style={{ gap: 20, alignItems: 'end' }}>
        {photo && <Image src={photo} alt={p.name} width={120} height={180} style={{ borderRadius: 10 }} />}
        <div>
          <h1>{p.name}</h1>
          <p className="mute">{roles}</p>
        </div>
      </div>
      <section>
        <h2>ფილმები</h2>
        <div className="grid">{movies.map(m => <MovieCard key={m.slug} m={m} />)}</div>
      </section>
    </>
  );
}
