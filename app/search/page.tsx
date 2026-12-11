import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import MovieCard, { cardSelect } from '@/components/MovieCard';

export const metadata: Metadata = { title: 'ძებნა', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').trim().slice(0, 100);
  const c = { contains: q, mode: 'insensitive' as const };
  const items = q
    ? await prisma.movie.findMany({
        where: {
          published: true,
          OR: [{ title: c }, { titleKa: c }, { originalTitle: c }, { credits: { some: { person: { name: c } } } }],
        },
        orderBy: [{ popularity: { sort: 'desc', nulls: 'last' } }],
        take: 60,
        select: cardSelect,
      })
    : [];
  return (
    <>
      <div className="band">
        <div className="wrap">
          <form action="/search" role="search" className="row">
            <input name="q" type="search" defaultValue={q} autoFocus={!q} placeholder="მოძებნე ფილმი, სერიალი ან მსახიობი…" aria-label="ძებნა" style={{ flex: '1 1 260px', width: 'auto' }} />
            <button className="pri">ძებნა</button>
          </form>
        </div>
      </div>
      <div className="wrap" style={{ paddingTop: 30 }}>
        {q && <h1 style={{ fontSize: 24 }}>„{q}“ — {items.length} შედეგი</h1>}
        <div className="grid">{items.map(m => <MovieCard key={m.slug} m={m} />)}</div>
      </div>
    </>
  );
}
