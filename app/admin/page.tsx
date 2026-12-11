import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { bulkState } from '@/lib/bulk';
import { displayTitle, img, titleHref } from '@/lib/format';
import { searchTitles, type Kind, type TmdbSearchHit } from '@/lib/tmdb';
import { bulkImportAction, importAction, logoutAction } from './actions';

export const metadata: Metadata = { title: 'ადმინ-პანელი', robots: { index: false } };
export const dynamic = 'force-dynamic';

type SP = Promise<{ q?: string; kind?: string; msg?: string; show?: string }>;

export default async function Admin({ searchParams }: { searchParams: SP }) {
  const { q = '', kind: k, msg, show } = await searchParams;
  const kind: Kind = k === 'tv' ? 'tv' : 'movie';
  let results: TmdbSearchHit[] = [];
  let searchError = '';
  if (q.trim()) {
    try { results = await searchTitles(q.trim(), kind); } catch (e) { searchError = (e as Error).message; }
  }
  const where = show === 'draft' ? { published: false } : show === 'pub' ? { published: true } : {};
  const [rows, counts, have] = await Promise.all([
    prisma.movie.findMany({
      where, orderBy: { updatedAt: 'desc' }, take: 300,
      select: { id: true, kind: true, tmdbId: true, slug: true, title: true, titleKa: true, year: true, overviewKa: true, published: true },
    }),
    prisma.movie.groupBy({ by: ['kind', 'published'], _count: true }),
    prisma.movie.findMany({ where: { kind }, select: { id: true, tmdbId: true } }),
  ]);
  const haveMap = new Map(have.map(m => [m.tmdbId, m.id]));
  const count = (kd: string, p?: boolean) => counts.filter(c => c.kind === kd && (p === undefined || c.published === p)).reduce((a, c) => a + c._count, 0);
  const bulk = bulkState();

  return (
    <div className="wrap" style={{ paddingTop: 30 }}>
      {bulk.running && <meta httpEquiv="refresh" content="5" />}
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>ადმინ-პანელი</h1>
        <form action={logoutAction}><button>გასვლა</button></form>
      </div>
      <p className="mute">
        ფილმები: {count('movie')} (გამოქვეყნებული {count('movie', true)}) · სერიალები: {count('tv')} (გამოქვეყნებული {count('tv', true)})
      </p>
      {msg && <p className="note">{msg}</p>}

      <section>
        <h2>პოპულარულის მასობრივი იმპორტი</h2>
        {bulk.running || bulk.finishedAt ? (
          <div className="note">
            {bulk.running ? <b>მიმდინარეობს: {bulk.done} / {bulk.total}</b> : <b>დასრულდა: {bulk.done} / {bulk.total}</b>}
            {bulk.running && <span className="mute"> — გვერდი ყოველ 5 წამში ახლდება</span>}
            {bulk.added.length > 0 && <p className="mute" style={{ margin: '6px 0 0' }}>ბოლოს: {bulk.added.slice(-5).join(', ')}</p>}
            {bulk.errors.length > 0 && (
              <details style={{ marginTop: 6 }}><summary>შეცდომები ({bulk.errors.length})</summary>
                <ul>{bulk.errors.slice(0, 30).map((e, i) => <li key={i}>{e}</li>)}</ul>
              </details>
            )}
          </div>
        ) : null}
        {!bulk.running && (
          <form action={bulkImportAction} className="row">
            <label className="row">ფილმები <input name="movies" type="number" min={0} max={200} defaultValue={50} style={{ width: 90 }} /></label>
            <label className="row">სერიალები <input name="tv" type="number" min={0} max={200} defaultValue={50} style={{ width: 90 }} /></label>
            <label className="row"><input type="checkbox" name="publish" style={{ width: 22, height: 22 }} /> მაშინვე გამოქვეყნება</label>
            <button className="pri">იმპორტის დაწყება</button>
          </form>
        )}
        <p className="mute" style={{ marginTop: 8 }}>
          TMDB-ზე ყველაზე პოპულარული სათაურები, რომლებიც ბაზაში ჯერ არ არის. „მაშინვე გამოქვეყნების“ გარეშე მონახაზებად შეინახება —
          SEO-სთვის ჯობია ქართული აღწერა დაუწერო და ისე გამოაქვეყნო.
        </p>
      </section>

      <section>
        <h2>TMDB-დან ერთი სათაურის დამატება</h2>
        <form method="get" className="row">
          <select name="kind" defaultValue={kind} style={{ width: 'auto' }}>
            <option value="movie">ფილმი</option>
            <option value="tv">სერიალი</option>
          </select>
          <input name="q" defaultValue={q} placeholder="სახელი, მაგ. Wuthering Heights" style={{ flex: '1 1 240px', width: 'auto' }} />
          <button className="pri">ძებნა TMDB-ზე</button>
        </form>
        <form action={importAction} className="row" style={{ marginTop: 10 }}>
          <input name="tmdb" placeholder="ან ჩასვი TMDB ბმული (movie/… ან tv/…)" style={{ flex: '1 1 260px', width: 'auto' }} />
          <input type="hidden" name="kind" value={kind} />
          <button>იმპორტი</button>
        </form>
        {searchError && <p className="note">{searchError}</p>}
        {results.length > 0 && (
          <table style={{ marginTop: 16 }}>
            <tbody>
              {results.map(r => {
                const p = img(r.poster_path, 'w92');
                const existing = haveMap.get(r.id);
                const name = r.title ?? r.name ?? '';
                const orig = r.original_title ?? r.original_name ?? '';
                const date = r.release_date ?? r.first_air_date ?? '';
                return (
                  <tr key={r.id}>
                    <td style={{ width: 60 }}>{p && <Image src={p} alt="" width={46} height={69} />}</td>
                    <td>
                      <b>{name}</b> {date && <span className="mute">({date.slice(0, 4)})</span>}
                      {orig !== name && <div className="mute">{orig}</div>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {existing ? (
                        <Link className="btn" href={`/admin/edit/${existing}`}>უკვე ბაზაშია</Link>
                      ) : (
                        <form action={importAction}>
                          <input type="hidden" name="tmdb" value={r.id} />
                          <input type="hidden" name="kind" value={kind} />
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
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>ბაზაში</h2>
          <nav className="chips">
            <Link href="/admin">ყველა</Link>
            <Link href="/admin?show=draft">მონახაზები</Link>
            <Link href="/admin?show=pub">გამოქვეყნებული</Link>
          </nav>
        </div>
        <table>
          <thead><tr><th>სათაური</th><th>ტიპი</th><th>ქართ. აღწერა</th><th>სტატუსი</th></tr></thead>
          <tbody>
            {rows.map(m => (
              <tr key={m.id}>
                <td><Link href={`/admin/edit/${m.id}`}>{displayTitle(m)}</Link> <span className="mute">{m.year ?? ''}</span></td>
                <td>{m.kind === 'tv' ? 'სერიალი' : 'ფილმი'}</td>
                <td>{m.overviewKa ? '✓' : <span className="mute">აკლია</span>}</td>
                <td>{m.published ? <Link href={titleHref(m)}>გამოქვეყნებული</Link> : <span className="mute">მონახაზი</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
