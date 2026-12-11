import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { displayTitle, titleHref } from '@/lib/format';
import { deleteAction, importAction, saveAction } from '../../actions';

export const metadata: Metadata = { title: 'რედაქტირება', robots: { index: false } };
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> };

export default async function Edit({ params, searchParams }: Props) {
  const [{ id }, { msg }] = await Promise.all([params, searchParams]);
  const m = await prisma.movie.findUnique({
    where: { id: Number(id) },
    include: { genres: true, credits: { include: { person: true }, orderBy: { order: 'asc' } } },
  });
  if (!m) notFound();
  const directors = m.credits.filter(c => c.role === 'DIRECTOR' || c.role === 'CREATOR').map(c => c.person.name).join(', ');
  const cast = m.credits.filter(c => c.role === 'CAST').slice(0, 8).map(c => c.person.name).join(', ');

  return (
    <div className="wrap" style={{ paddingTop: 30 }}>
      <p><Link href="/admin">← ყველა ფილმი</Link></p>
      <h1>{displayTitle(m)} {m.year && <span className="mute">({m.year})</span>}</h1>
      {msg && <p className="note">{msg}</p>}

      <p className="mute">
        {m.kind === 'tv' ? 'სერიალი' : 'ფილმი'} · TMDB-დან: {m.title} · {m.genres.map(g => g.name).join(', ')} · რეჟ.: {directors || '—'} · {cast}
      </p>

      {m.overview && (
        <details className="note">
          <summary>TMDB-ის ინგლისური აღწერა (შენი ქართული ტექსტისთვის)</summary>
          <p>{m.overview}</p>
        </details>
      )}

      <form action={saveAction} className="form">
        <input type="hidden" name="id" value={m.id} />
        <label>ქართული სათაური<input name="titleKa" defaultValue={m.titleKa} placeholder={m.title} /></label>
        <label>URL (slug) — /film/…<input name="slug" defaultValue={m.slug} /></label>
        <label>
          ქართული აღწერა — საკუთარი ტექსტი, არა თარგმანის ასლი (Google ორიგინალურ შიგთავსს აფასებს)
          <textarea name="overviewKa" defaultValue={m.overviewKa} />
        </label>
        <label>რეცენზია / საინტერესო ფაქტები<textarea name="review" defaultValue={m.review} /></label>
        <label>
          Meta description (სურვილისამებრ, ≈150 სიმბოლო; ცარიელისას აღწერიდან აიღება)
          <input name="metaDescription" defaultValue={m.metaDescription} maxLength={170} />
        </label>
        <label>ტრეილერი (YouTube ბმული ან ID)<input name="trailerKey" defaultValue={m.trailerKey ?? ''} /></label>
        <label className="row" style={{ color: 'var(--ink)' }}>
          <input type="checkbox" name="published" defaultChecked={m.published} style={{ width: 22, height: 22 }} />
          გამოქვეყნებული (ჩანს საიტზე და sitemap-ში)
        </label>
        <div className="row">
          <button className="pri">შენახვა</button>
          {m.published && <Link className="btn" href={titleHref(m)}>საიტზე ნახვა</Link>}
        </div>
      </form>

      <section className="row">
        <form action={importAction}>
          <input type="hidden" name="tmdb" value={m.tmdbId} />
          <input type="hidden" name="kind" value={m.kind} />
          <button>TMDB-დან განახლება</button>
        </form>
        <form action={deleteAction}>
          <input type="hidden" name="id" value={m.id} />
          <button>ფილმის წაშლა</button>
        </form>
      </section>
      <p className="mute">TMDB-დან განახლება შენს ქართულ ტექსტებს არ შეცვლის.</p>
    </div>
  );
}
