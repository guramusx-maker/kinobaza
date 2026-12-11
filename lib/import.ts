import { prisma } from './db';
import { slugify } from './slug';
import { tmdb, type Kind, type TmdbPerson, type TmdbTitle } from './tmdb';

// შემოაქვს ან ანახლებს ფილმს/სერიალს TMDB-დან.
// შენ მიერ დაწერილ ქართულ ტექსტებს (titleKa, overviewKa, review, slug) განახლებისას არ ცვლის.
export async function importTitle(kind: Kind, tmdbId: number, opts: { publish?: boolean } = {}) {
  const path = `/${kind}/${tmdbId}`;
  const [ka, en] = await Promise.all([
    tmdb<TmdbTitle>(path, {
      language: 'ka-GE',
      append_to_response: kind === 'tv' ? 'credits,videos,external_ids' : 'credits,videos',
      include_video_language: 'ka,en,null',
    }),
    tmdb<TmdbTitle>(path, { language: 'en-US' }),
  ]);

  const enTitle = en.title ?? en.name ?? '';
  const original = en.original_title ?? en.original_name ?? '';
  const kaTitleRaw = ka.title ?? ka.name ?? '';
  const date = en.release_date ?? en.first_air_date ?? '';
  const year = date ? Number(date.slice(0, 4)) : null;
  const titleKa = kaTitleRaw && kaTitleRaw !== enTitle && kaTitleRaw !== original ? kaTitleRaw : '';
  const overviewKa = ka.overview && ka.overview !== en.overview ? ka.overview : '';

  const videos = (ka.videos?.results ?? []).filter(v => v.site === 'YouTube');
  const trailer =
    videos.filter(v => v.type === 'Trailer').sort((a, b) => Number(b.official) - Number(a.official))[0] ??
    videos[0];

  const kaGenre = new Map((ka.genres ?? []).map(g => [g.id, g.name]));
  const genreIds: { id: number }[] = [];
  for (const g of en.genres ?? []) {
    const name = kaGenre.get(g.id) || g.name;
    const row = await prisma.genre.upsert({
      where: { tmdbId: g.id },
      update: { name },
      create: { tmdbId: g.id, name, slug: slugify(g.name) || `genre-${g.id}` },
    });
    genreIds.push({ id: row.id });
  }

  const common = {
    imdbId: en.imdb_id ?? ka.external_ids?.imdb_id ?? null,
    title: enTitle,
    originalTitle: original,
    tagline: ka.tagline || en.tagline || '',
    overview: en.overview || '',
    releaseDate: date,
    year,
    runtime: en.runtime || en.episode_run_time?.[0] || null,
    posterPath: ka.poster_path || en.poster_path,
    backdropPath: en.backdrop_path,
    tmdbRating: en.vote_count ? Math.round(en.vote_average * 10) / 10 : null,
    tmdbVotes: en.vote_count || null,
    popularity: en.popularity ?? null,
    countries: (ka.production_countries ?? []).map(c => c.name).join(', '),
    languages: (en.spoken_languages ?? []).map(l => l.english_name || l.name).join(', '),
    trailerKey: trailer?.key ?? null,
    seasons: en.number_of_seasons ?? null,
    episodes: en.number_of_episodes ?? null,
    status: en.status ?? '',
    networks: (en.networks ?? []).map(n => n.name).join(', '),
  };

  const existing = await prisma.movie.findFirst({ where: { kind, tmdbId } });
  let movie;
  if (existing) {
    movie = await prisma.movie.update({
      where: { id: existing.id },
      data: {
        ...common,
        genres: { set: genreIds },
        titleKa: existing.titleKa || titleKa,
        overviewKa: existing.overviewKa || overviewKa,
        ...(opts.publish ? { published: true } : {}),
      },
    });
  } else {
    const base = slugify(enTitle) || slugify(original) || (kind === 'tv' ? 'series' : 'film');
    let slug = year ? `${base}-${year}` : base;
    if (await prisma.movie.findUnique({ where: { slug } })) slug = `${slug}-${kind}${tmdbId}`;
    movie = await prisma.movie.create({
      data: {
        ...common, kind, tmdbId, slug, titleKa, overviewKa,
        genres: { connect: genreIds },
        published: !!opts.publish,
      },
    });
  }

  // მონაწილეები
  const crew = ka.credits?.crew ?? [];
  const directors = uniq(crew.filter(c => c.job === 'Director')).slice(0, 4);
  const writers = uniq(crew.filter(c => c.department === 'Writing')).slice(0, 6);
  const creators = uniq(ka.created_by ?? []).slice(0, 6);
  const cast = (ka.credits?.cast ?? []).slice(0, 15);

  const rows: { personId: number; role: string; character: string; order: number }[] = [];
  const add = async (p: TmdbPerson, role: string, order: number, character = '') => {
    const person = await prisma.person.upsert({
      where: { tmdbId: p.id },
      update: { name: p.name, profilePath: p.profile_path },
      create: {
        tmdbId: p.id, name: p.name, profilePath: p.profile_path,
        slug: `${slugify(p.name) || 'person'}-${p.id}`,
      },
    });
    rows.push({ personId: person.id, role, character, order });
  };
  for (const [i, p] of creators.entries()) await add(p, 'CREATOR', i);
  for (const [i, p] of directors.entries()) await add(p, 'DIRECTOR', i);
  for (const [i, p] of writers.entries()) await add(p, 'WRITER', i);
  for (const p of cast) await add(p, 'CAST', p.order, p.character || '');

  await prisma.$transaction([
    prisma.credit.deleteMany({ where: { movieId: movie.id } }),
    prisma.credit.createMany({ data: rows.map(r => ({ ...r, movieId: movie.id })) }),
  ]);

  return movie;
}

function uniq<T extends { id: number }>(list: T[]): T[] {
  const seen = new Set<number>();
  return list.filter(x => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}
