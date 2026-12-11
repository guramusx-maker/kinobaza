import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { displayTitle, img } from '@/lib/format';
import { searchMovies, type TmdbSearchHit } from '@/lib/tmdb';
import { importAction, logoutAction } from './actions';

export const metadata: Metadata = { title: 'ადმინ-პანელი', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string; msg?: string }> }) {
  const { q = '', msg } = await searchParams;
  let results: TmdbSearchHit[] = [];
  let searchError = '';
  if (q.trim()) {
    try { results = await searchMovies(q.trim()); } catch (e) { searchError = (e as Error).message; }
  }
  const movies = await prisma.movie.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 300,
    select: { id: true, tmdbId: true, slug: true, title: true, titleKa: true, year: true, overviewKa: true, published: true },
  });
  const have = new Map(movies.map(m => [m.tmdbId, m.id]));

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>ადმინ-პანელი</h1>
        <form action={logoutAction}><button>გასვლა</button></form>
      </div>
      {msg && <p className="note">{msg}</p>}

      <section style={{ marginTop: 12 }}>
        <h2>TMDB-დან დამატება</h2>
        <form method="get" className="row">
          <input name="q" defaultValue={q} placeholder="ფილმის სახელი, მაგ. Wuthering Heights" style={{ flex: '1 1 260px', width: 'auto' }} />
          <button className="pri">ძებნა TMDB-ზე</button>
        </form>
        <form action={importAction} className="row" style={{ marginTop: 10 }}>
          <input name="tmdb" placeholder="ან ჩასვი TMDB ID / ბმული" style={{ flex: '1 1 260px', width: 'auto' }} />
          <button>იმპორტი</button>
        </form>
        {searchError && <p className="note">{searchError}</p>}
        {results.length > 0 && (
          <table style={{ marginTop: 16 }}>
            <tbody>
              {results.map(r => {
                const p = img(r.poster_path, 'w92');
                const existing = have.get(r.id);
                return (
                  <tr key={r.id}>
                    <td style={{ width: 60 }}>{p && <Image src={p} alt="" width={46} height={69} />}</td>
                    <td>
                      <b>{r.title}</b> {r.release_date && <span className="mute">({r.release_date.slice(0, 4)})</span>}
                      {r.original_title !== r.title && <div className="mute">{r.original_title}</div>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {existing ? (
                        <Link className="btn" href={`/admin/edit/${existing}`}>უკვე ბაზაშია</Link>
                      ) : (
                        <form action={importAction}>
                          <input type="hidden" name="tmdb" value={r.id} />
                          <button className="pri">დამატება</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>ბაზაში ({movies.length})</h2>
        <table>
          <thead><tr><th>ფილმი</th><th>ქართ. აღწერა</th><th>სტატუსი</th></tr></thead>
          <tbody>
            {movies.map(m => (
              <tr key={m.id}>
                <td><Link href={`/admin/edit/${m.id}`}>{displayTitle(m)}</Link> <span className="mute">{m.year ?? ''}</span></td>
                <td>{m.overviewKa ? '✓' : <span className="mute">აკლია</span>}</td>
                <td>{m.published ? <Link href={`/film/${m.slug}`}>გამოქვეყნებული</Link> : <span className="mute">მონახაზი</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
