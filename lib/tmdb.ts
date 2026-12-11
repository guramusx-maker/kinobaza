const BASE = 'https://api.themoviedb.org/3';

export type TmdbVideo = { key: string; site: string; type: string; official: boolean };
export type TmdbPerson = { id: number; name: string; profile_path: string | null };
export type TmdbMovie = {
  id: number;
  imdb_id: string | null;
  title: string;
  original_title: string;
  tagline: string;
  overview: string;
  release_date: string;
  runtime: number | null;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  genres?: { id: number; name: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  spoken_languages?: { english_name: string; name: string }[];
  credits?: {
    cast: (TmdbPerson & { character: string; order: number })[];
    crew: (TmdbPerson & { job: string; department: string })[];
  };
  videos?: { results: TmdbVideo[] };
};
export type TmdbSearchHit = {
  id: number; title: string; original_title: string; release_date: string; poster_path: string | null;
};

export async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const token = process.env.TMDB_TOKEN;
  if (!token) throw new Error('TMDB_TOKEN არ არის მითითებული .env-ში');
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`TMDB-მ დააბრუნა ${res.status} (${path})`);
  return res.json() as Promise<T>;
}

export async function searchMovies(query: string): Promise<TmdbSearchHit[]> {
  const r = await tmdb<{ results: TmdbSearchHit[] }>('/search/movie', {
    query, language: 'ka-GE', include_adult: 'false',
  });
  return r.results.slice(0, 20);
}

// "https://www.themoviedb.org/movie/550-fight-club" ან "550" → 550
export function parseTmdbId(input: string): number | null {
  const m = input.match(/movie\/(\d+)/) || input.trim().match(/^(\d+)$/);
  return m ? Number(m[1]) : null;
}
