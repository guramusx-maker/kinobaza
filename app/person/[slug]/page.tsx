import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { prisma } from '@/lib/db';
import { img } from '@/lib/format';
import MovieCard, { cardSelect } from '@/components/MovieCard';

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

const ROLE: Record<string, string> = { DIRECTOR: 'რეჟისორი', WRITER: 'სცენარისტი', CAST: 'მსახიობი', CREATOR: 'სერიალის შემქმნელი' };

const getPerson = cache((slug: string) =>
  prisma.person.findUnique({
    where: { slug },
    include: {
      credits: {
        where: { movie: { published: true } },
        include: { movie: { select: cardSelect } },
        orderBy: { movie: { year: 'desc' } },
      },
    },
  }),
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPerson((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} — ფილმები და სერიალები`,
    description: `${p.name}: ფილმოგრაფია ქართულად — ფილმები, სერიალები, როლები და აღწერები.`,
    alternates: { canonical: `/person/${p.slug}` },
  };
}

export default async function PersonPage({ params }: Params) {
  const p = await getPerson((await params).slug);
  if (!p || !p.credits.length) notFound();
  const roles = [...new Set(p.credits.map(c => ROLE[c.role]))].join(', ');
  const seen = new Set<string>();
  const titles = p.credits.filter(c => !seen.has(c.movie.slug) && seen.add(c.movie.slug)).map(c => c.movie);
  const photo = img(p.profilePath, 'w185');

  return (
    <>
      <div className="band">
        <div className="wrap row">
          {photo && <Image src={photo} alt={p.name} width={110} height={165} style={{ borderRadius: 8 }} />}
          <div><h1>{p.name}</h1><p>{roles}</p></div>
        </div>
      </div>
      <div className="wrap">
        <section>
          <h2>ფილმები და სერიალები</h2>
          <div className="grid">{titles.map(m => <MovieCard key={m.slug} m={m} />)}</div>
        </section>
      </div>
    </>
  );
}
