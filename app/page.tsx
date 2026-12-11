import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { img } from '@/lib/format';
import Shelf from '@/components/Shelf';
import { cardSelect } from '@/components/MovieCard';

// ბაზა build-ის დროს მიუწვდომელია (Railway private network), ამიტომ რენდერი მოთხოვნისას
export const dynamic = 'force-dynamic';

const pop = [{ popularity: { sort: 'desc', nulls: 'last' } }, { year: 'desc' }] as const;

export default async function Home() {
  const pub = { published: true };
  const [films, series, top, fresh, genres] = await Promise.all([
    prisma.movie.findMany({ where: { ...pub, kind: 'movie' }, select: { ...cardSelect, backdropPath: true }, orderBy: [...pop], take: 20 }),
    prisma.movie.findMany({ where: { ...pub, kind: 'tv' }, select: cardSelect, orderBy: [...pop], take: 20 }),
    prisma.movie.findMany({ where: { ...pub, tmdbVotes: { gte: 1000 } }, select: cardSelect, orderBy: { tmdbRating: 'desc' }, take: 20 }),
    prisma.movie.findMany({ where: pub, select: cardSelect, orderBy: { releaseDate: 'desc' }, take: 20 }),
    prisma.genre.findMany({ where: { movies: { some: pub } }, orderBy: { name: 'asc' } }),
  ]);
  const bg = img(films.find(f => f.backdropPath)?.backdropPath, 'w1280');
  const empty = !films.length && !series.length;

  return (
    <>
      <div className="welcome">
        {bg && <Image src={bg} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover', opacity: 0.35 }} />}
        <div className="wrap" style={{ position: 'relative' }}>
          <h1>მოგესალმებით.</h1>
          <p>ათასობით ფილმი, სერიალი და მსახიობი — ქართულად.</p>
          <form action="/search" role="search">
            <input name="q" type="search" placeholder="მოძებნე ფილმი, სერიალი ან მსახიობი…" aria-label="ძებნა" />
            <button>ძებნა</button>
          </form>
        </div>
      </div>

      <div className="wrap">
        {empty && <p className="mute" style={{ marginTop: 30 }}>ჯერ გამოქვეყნებული სათაური არ არის. დაამატე ადმინ-პანელიდან: /admin</p>}
        <Shelf title="პოპულარული ფილმები" items={films} more="/films" />
        <Shelf title="პოპულარული სერიალები" items={series} more="/series" />
        <Shelf title="საუკეთესო რეიტინგით" items={top} />
        <Shelf title="უახლესი" items={fresh} />
        {genres.length > 0 && (
          <section className="shelf">
            <div className="shelf-head"><h2>ჟანრები</h2></div>
            <nav className="chips" aria-label="ჟანრები">
              {genres.map(g => <Link key={g.id} href={`/genre/${g.slug}`}>{g.name}</Link>)}
            </nav>
          </section>
        )}
      </div>
    </>
  );
}
