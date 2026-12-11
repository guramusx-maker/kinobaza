import Link from 'next/link';
import { prisma } from '@/lib/db';
import MovieCard, { cardSelect } from './MovieCard';

const PER = 40;

export default async function ListPage({ kind, page, title, base }: { kind: 'movie' | 'tv'; page: number; title: string; base: string }) {
  const where = { published: true, kind };
  const [items, total] = await Promise.all([
    prisma.movie.findMany({
      where, select: cardSelect,
      orderBy: [{ popularity: { sort: 'desc', nulls: 'last' } }, { year: 'desc' }],
      skip: (page - 1) * PER, take: PER,
    }),
    prisma.movie.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  return (
    <>
      <div className="band"><div className="wrap"><h1>{title}</h1><p>{total} სათაური</p></div></div>
      <div className="wrap" style={{ paddingTop: 30 }}>
        {items.length ? <div className="grid">{items.map(m => <MovieCard key={m.slug} m={m} />)}</div> : <p className="mute">ჯერ ცარიელია.</p>}
        {pages > 1 && (
          <nav className="row" style={{ justifyContent: 'center', marginTop: 40 }} aria-label="გვერდები">
            {page > 1 && <Link className="btn" href={page === 2 ? base : `${base}?page=${page - 1}`}>← წინა</Link>}
            <span className="mute">{page} / {pages}</span>
            {page < pages && <Link className="btn" href={`${base}?page=${page + 1}`}>შემდეგი →</Link>}
          </nav>
        )}
      </div>
    </>
  );
}
