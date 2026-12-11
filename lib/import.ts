import { prisma } from './db';
import { slugify } from './slug';
import { tmdb, type TmdbMovie, type TmdbPerson } from './tmdb';

// შემოაქვს ან ანახლებს ფილმს TMDB-დან.
// შენ მიერ დაწერილ ქართულ ტექსტებს (titleKa, overviewKa, review, slug) განახლებისას არ ცვლის.
export async function importMovie(tmdbId: number) {
  const [ka, en] = await Promise.all([
    tmdb<TmdbMovie>(`/movie/${tmdbId}`, {
      language: 'ka-GE',
      append_to_response: 'credits,videos',
      include_video_language: 'ka,en,null',
    }),
    tmdb<TmdbMovie>(`/movie/${tmdbId}`, { language: 'en-US' }),
  ]);

  const year = en.release_date ? Number(en.release_date.slice(0, 4)) : null;
  const titleKa = ka.title && ka.title !== en.title && ka.title !== en.original_title ? ka.title : '';
  const overviewKa = ka.overview && ka.overview !== en.overview ? ka.overview : '';

  const videos = (ka.videos?.results ?? []).filter(v => v.site === 'YouTube');
  const trailer =
    videos.filter(v => v.type === 'Trailer').sort((a, b) => Number(b.official) - Number(a.official))[0] ??
    videos[0];

  // ჟანრები: slug ინგლისური სახელიდან, სახელი — ქართული, თუ TMDB-ს აქვს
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
    imdbId: en.imdb_id,
    title: en.title,
    originalTitle: en.original_title,
    tagline: ka.tagline || en.tagline || '',
    overview: en.overview || '',
    releaseDate: en.release_date || '',
    year,
    runtime: en.runtime || null,
    posterPath: ka.poster_path || en.poster_path,
    backdropPath: en.backdrop_path,
    tmdbRating: en.vote_count ? Math.round(en.vote_average * 10) / 10 : null,
    tmdbVotes: en.vote_count || null,
    countries: (ka.production_countries ?? []).map(c => c.name).join(', '),
    languages: (en.spoken_languages ?? []).map(l => l.english_name || l.name).join(', '),
    trailerKey: trailer?.key ?? null,
  };

  const existing = await prisma.movie.findUnique({ where: { tmdbId } });
  let movie;
  if (existing) {
    movie = await prisma.movie.update({
      where: { id: existing.id },
      data: {
        ...common,
        genres: { set: genreIds },
        titleKa: existing.titleKa || titleKa,
        overviewKa: existing.overviewKa || overviewKa,
      },
    });
  } else {
    const base = slugify(en.title) || slugify(en.original_title) || 'film';
    let slug = year ? `${base}-${year}` : base;
    if (await prisma.movie.findUnique({ where: { slug } })) slug = `${slug}-${tmdbId}`;
    movie = await prisma.movie.create({ data: { ...common, genres: { connect: genreIds }, tmdbId, slug, titleKa, overviewKa } });
  }

  // მონაწილეები
  const crew = ka.credits?.crew ?? [];
  const directors = uniq(crew.filter(c => c.job === 'Director'));
  const writers = uniq(crew.filter(c => c.department === 'Writing')).slice(0, 6);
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
