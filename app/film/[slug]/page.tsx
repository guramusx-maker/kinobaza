import { cache } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { describe, displayTitle, img, runtimeText, siteUrl } from '@/lib/format';

export const revalidate = 3600;

type Params = { params: Promise<{ slug: string }> };

const getMovie = cache((slug: string) =>
  prisma.movie.findFirst({
    where: { slug, published: true },
    include: {
      genres: { orderBy: { name: 'asc' } },
      credits: { include: { person: true }, orderBy: { order: 'asc' } },
    },
  }),
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const m = await getMovie((await params).slug);
  if (!m) return {};
  const t = displayTitle(m);
  const title = `${t}${m.year ? ` (${m.year})` : ''} — აღწერა, მსახიობები, ტრეილერი`;
  const poster = img(m.posterPath, 'w780');
  return {
    title,
    description: describe(m),
    alternates: { canonical: `/film/${m.slug}` },
    openGraph: { type: 'video.movie', title, description: describe(m), images: poster ? [poster] : [] },
  };
}

export default async function FilmPage({ params }: Params) {
  const m = await getMovie((await params).slug);
  if (!m) notFound();

  const t = displayTitle(m);
  const directors = m.credits.filter(c => c.role === 'DIRECTOR');
  const writers = m.credits.filter(c => c.role === 'WRITER');
  const cast = m.credits.filter(c => c.role === 'CAST');
  const poster = img(m.posterPath, 'w500');
  const text = m.overviewKa || m.overview;
  const names = (list: typeof directors) =>
    list.map((c, i) => (
      <span key={c.id}>{i > 0 && ', '}<Link href={`/person/${c.person.slug}`}>{c.person.name}</Link></span>
    ));

  // schema.org Movie — Google-ისთვის
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Movie',
    name: t,
    ...(m.titleKa && m.title !== m.titleKa ? { alternateName: m.title } : {}),
    url: `${siteUrl()}/film/${m.slug}`,
    ...(poster ? { image: poster } : {}),
    ...(text ? { description: text } : {}),
    ...(m.releaseDate ? { datePublished: m.releaseDate } : {}),
    ...(m.runtime ? { duration: `PT${m.runtime}M` } : {}),
    genre: m.genres.map(g => g.name),
    director: directors.map(c => ({ '@type': 'Person', name: c.person.name, url: `${siteUrl()}/person/${c.person.slug}` })),
    actor: cast.slice(0, 10).map(c => ({ '@type': 'Person', name: c.person.name, url: `${siteUrl()}/person/${c.person.slug}` })),
    ...(m.imdbId ? { sameAs: `https://www.imdb.com/title/${m.imdbId}/` } : {}),
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="hero">
        <div className="poster">{poster && <Image src={poster} alt={`${t} — პოსტერი`} fill priority sizes="300px" />}</div>
        <div>
          <h1>{t}{m.year ? ` (${m.year})` : ''}</h1>
          {m.titleKa && <p className="mute">{m.originalTitle || m.title}</p>}
          {m.tagline && <p><i>{m.tagline}</i></p>}
          {m.tmdbRating != null && (
            <p className="rating">★ {m.tmdbRating.toFixed(1)} <span className="mute">/ 10 · TMDB, {m.tmdbVotes} ხმა</span></p>
          )}
          <div className="chips">{m.genres.map(g => <Link key={g.id} href={`/genre/${g.slug}`}>{g.name}</Link>)}</div>
          <dl className="facts">
            {directors.length > 0 && <><dt>რეჟისორი</dt><dd>{names(directors)}</dd></>}
            {writers.length > 0 && <><dt>სცენარი</dt><dd>{names(writers)}</dd></>}
            {m.releaseDate && <><dt>პრემიერა</dt><dd>{m.releaseDate}</dd></>}
            {m.runtime && <><dt>ხანგრძლივობა</dt><dd>{runtimeText(m.runtime)}</dd></>}
            {m.countries && <><dt>ქვეყანა</dt><dd>{m.countries}</dd></>}
            {m.languages && <><dt>ენა</dt><dd>{m.languages}</dd></>}
          </dl>
        </div>
      </div>

      {text && (
        <section className="prose">
          <h2>რას მოგვითხრობს „{t}“</h2>
          <p>{text}</p>
        </section>
      )}

      {m.review && (
        <section className="prose">
          <h2>ჩვენი შეფასება</h2>
          <p>{m.review}</p>
        </section>
      )}

      {m.trailerKey && (
        <section>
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

      {cast.length > 0 && (
        <section>
          <h2>მსახიობები</h2>
          <div className="people">
            {cast.map(c => {
              const p = img(c.person.profilePath, 'w185');
              return (
                <Link key={c.id} href={`/person/${c.person.slug}`}>
                  {p ? <Image src={p} alt={c.person.name} width={185} height={278} /> : <div className="poster" />}
                  <b>{c.person.name}</b>
                  {c.character && <span>{c.character}</span>}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
