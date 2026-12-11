import { cache } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { dateText, describe, displayTitle, img, runtimeText, siteUrl, titleHref } from '@/lib/format';
import Rating from './Rating';

export type Kind = 'movie' | 'tv';

export const getTitle = cache((slug: string, kind: Kind) =>
  prisma.movie.findFirst({
    where: { slug, kind, published: true },
    include: {
      genres: { orderBy: { name: 'asc' } },
      credits: { include: { person: true }, orderBy: { order: 'asc' } },
    },
  }),
);

type Full = NonNullable<Awaited<ReturnType<typeof getTitle>>>;

export function titleMetadata(m: Full): Metadata {
  const t = displayTitle(m);
  const what = m.kind === 'tv' ? 'სერიალი' : 'ფილმი';
  const title = `${t}${m.year ? ` (${m.year})` : ''} — ${what}, მსახიობები, ტრეილერი`;
  const poster = img(m.posterPath, 'w780');
  return {
    title,
    description: describe(m),
    alternates: { canonical: titleHref(m) },
    openGraph: {
      type: m.kind === 'tv' ? 'video.tv_show' : 'video.movie',
      title, description: describe(m), images: poster ? [poster] : [],
    },
  };
}

export default function TitleView({ m }: { m: Full }) {
  const t = displayTitle(m);
  const isTv = m.kind === 'tv';
  const by = (role: string) => m.credits.filter(c => c.role === role);
  const creators = by('CREATOR'), directors = by('DIRECTOR'), writers = by('WRITER'), cast = by('CAST');
  const poster = img(m.posterPath, 'w500');
  const backdrop = img(m.backdropPath, 'w1280');
  const text = m.overviewKa || m.overview;
  const url = `${siteUrl()}${titleHref(m)}`;

  // მთავარი შემოქმედები hero-ში: სერიალზე შემქმნელები, ფილმზე რეჟისორი + სცენარისტები
  const keyCrew = new Map<number, { slug: string; name: string; jobs: string[] }>();
  const addCrew = (list: typeof cast, job: string) => {
    for (const c of list) {
      const e = keyCrew.get(c.personId) ?? { slug: c.person.slug, name: c.person.name, jobs: [] };
      if (!e.jobs.includes(job)) e.jobs.push(job);
      keyCrew.set(c.personId, e);
    }
  };
  addCrew(creators, 'შემქმნელი');
  addCrew(directors, 'რეჟისორი');
  addCrew(writers.slice(0, isTv ? 2 : 4), 'სცენარი');

  const person = (c: (typeof cast)[number]) => ({ '@type': 'Person', name: c.person.name, url: `${siteUrl()}/person/${c.person.slug}` });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': isTv ? 'TVSeries' : 'Movie',
    name: t,
    ...(m.titleKa && m.title !== m.titleKa ? { alternateName: m.title } : {}),
    url,
    ...(poster ? { image: poster } : {}),
    ...(text ? { description: text } : {}),
    ...(m.releaseDate ? { [isTv ? 'startDate' : 'datePublished']: m.releaseDate } : {}),
    ...(!isTv && m.runtime ? { duration: `PT${m.runtime}M` } : {}),
    ...(isTv && m.seasons ? { numberOfSeasons: m.seasons } : {}),
    ...(isTv && m.episodes ? { numberOfEpisodes: m.episodes } : {}),
    genre: m.genres.map(g => g.name),
    ...(isTv ? { creator: creators.map(person) } : { director: directors.map(person) }),
    actor: cast.slice(0, 10).map(person),
    ...(m.imdbId ? { sameAs: `https://www.imdb.com/title/${m.imdbId}/` } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="backdrop">
        {backdrop && <Image src={backdrop} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover', objectPosition: 'right top' }} />}
        <div className="wrap hero">
          <div className="poster">{poster && <Image src={poster} alt={`${t} — პოსტერი`} fill priority sizes="300px" />}</div>
          <div>
            <h1>{t} {m.year && <span>({m.year})</span>}</h1>
            <div className="facts-line">
              <span className="cert">{isTv ? 'სერიალი' : 'ფილმი'}</span>
              {m.releaseDate && <span>{dateText(m.releaseDate)}</span>}
              {m.genres.length > 0 && (
                <span>• {m.genres.map((g, i) => <span key={g.id}>{i > 0 && ', '}<Link href={`/genre/${g.slug}`}>{g.name}</Link></span>)}</span>
              )}
              {m.runtime && <span>• {runtimeText(m.runtime)}{isTv && ' (ეპიზოდი)'}</span>}
            </div>
            <div className="score">
              <Rating value={m.tmdbRating} large />
              <b>მაყურებლის<br />შეფასება</b>
              {m.trailerKey && <a className="play" href="#trailer">▶ ტრეილერი</a>}
            </div>
            {m.tagline && <p className="tagline">{m.tagline}</p>}
            {text && (
              <div className="overview">
                <h3>მიმოხილვა</h3>
                <p>{text}</p>
              </div>
            )}
            {keyCrew.size > 0 && (
              <div className="crew">
                {[...keyCrew.values()].map(c => (
                  <div key={c.slug}><b><Link href={`/person/${c.slug}`}>{c.name}</Link></b><span>{c.jobs.join(', ')}</span></div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="wrap columns">
        <div>
          {cast.length > 0 && (
            <section style={{ marginTop: 0 }}>
              <h2>{isTv ? 'სერიალის' : 'ფილმის'} მსახიობები</h2>
              <div className="fade">
                <div className="scroller">
                  {cast.map(c => {
                    const p = img(c.person.profilePath, 'w185');
                    return (
                      <Link key={c.id} href={`/person/${c.person.slug}`} className="person-card">
                        <div className="ph">{p && <Image src={p} alt={c.person.name} fill sizes="150px" />}</div>
                        <div className="t"><b>{c.person.name}</b>{c.character && <span>{c.character}</span>}</div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {m.review && (
            <section className="prose">
              <h2>ჩვენი შეფასება</h2>
              <div className="review"><p>{m.review}</p></div>
            </section>
          )}

          {m.trailerKey && (
            <section id="trailer">
              <h2>ტრეილერი</h2>
              <iframe
                className="video"
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.trailerKey)}`}
                title={`${t} — ტრეილერი`}
                loading="lazy"
                allow="encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </section>
          )}
        </div>

        <aside className="side">
          <dl>
            {m.titleKa && <><dt>ორიგინალი სათაური</dt><dd>{m.originalTitle || m.title}</dd></>}
            {m.status && <><dt>სტატუსი</dt><dd>{STATUS[m.status] ?? m.status}</dd></>}
            {isTv && m.seasons != null && <><dt>სეზონები / ეპიზოდები</dt><dd>{m.seasons} / {m.episodes ?? '—'}</dd></>}
            {m.networks && <><dt>არხი</dt><dd>{m.networks}</dd></>}
            {m.countries && <><dt>ქვეყანა</dt><dd>{m.countries}</dd></>}
            {m.languages && <><dt>ენა</dt><dd>{m.languages}</dd></>}
            {m.tmdbVotes != null && <><dt>ხმები (TMDB)</dt><dd>{m.tmdbVotes.toLocaleString('ka-GE')}</dd></>}
          </dl>
          {m.genres.length > 0 && (
            <>
              <dt style={{ fontWeight: 700, marginTop: 16 }}>ჟანრები</dt>
              <div className="chips">{m.genres.map(g => <Link key={g.id} href={`/genre/${g.slug}`}>{g.name}</Link>)}</div>
            </>
          )}
        </aside>
      </div>
    </article>
  );
}

const STATUS: Record<string, string> = {
  Released: 'გამოსულია', 'Returning Series': 'გრძელდება', Ended: 'დასრულებულია', Canceled: 'შეწყვეტილია',
  'In Production': 'წარმოებაშია', 'Post Production': 'პოსტ-პროდაქშენი', Planned: 'დაგეგმილია', Pilot: 'პილოტი',
};
