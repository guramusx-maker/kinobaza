const BASE = 'https://api.themoviedb.org/3';

export type Kind = 'movie' | 'tv';
export type TmdbVideo = { key: string; site: string; type: string; official: boolean };
export type TmdbPerson = { id: number; name: string; profile_path: string | null };

// ფილმისა და სერიალის საერთო ველები (სერიალს name/first_air_date აქვს, ფილმს title/release_date)
export type TmdbTitle = {
  id: number;
  imdb_id?: string | null;
  title?: string; original_title?: string; release_date?: string; runtime?: number | null;
  name?: string; original_name?: string; first_air_date?: string; episode_run_time?: number[];
  number_of_seasons?: number; number_of_episodes?: number; status?: string;
  created_by?: TmdbPerson[]; networks?: { name: string }[];
  tagline?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  popularity?: number;
  genres?: { id: number; name: string }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  spoken_languages?: { english_name: string; name: string }[];
  credits?: {
    cast: (TmdbPerson & { character: string; order: number })[];
    crew: (TmdbPerson & { job: string; department: string })[];
  };
  videos?: { results: TmdbVideo[] };
  external_ids?: { imdb_id?: string | null };
};

export type TmdbSearchHit = {
  id: number; media_type?: string;
  title?: string; original_title?: string; release_date?: string;
  name?: string; original_name?: string; first_air_date?: string;
  poster_path: string | null;
};

export async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const token = process.env.TMDB_TOKEN;
  if (!token) throw new Error('TMDB_TOKEN არ არის მითითებული');
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`TMDB-მ დააბრუნა ${res.status} (${path})`);
  return res.json() as Promise<T>;
}

export async function searchTitles(query: string, kind: Kind): Promise<TmdbSearchHit[]> {
  const r = await tmdb<{ results: TmdbSearchHit[] }>(`/search/${kind}`, {
    query, language: 'ka-GE', include_adult: 'false',
  });
  return r.results.slice(0, 20);
}

// პოპულარული და საკმარისად შეფასებული სათაურები (ტოქშოუებისა და ახალი ამბების გარეშე)
export async function discoverPopular(kind: Kind, page: number): Promise<number[]> {
  const params: Record<string, string> = {
    sort_by: 'popularity.desc', include_adult: 'false', page: String(page),
    'vote_count.gte': kind === 'movie' ? '500' : '300',
  };
  if (kind === 'tv') params.without_genres = '10763,10767'; // News, Talk
  const r = await tmdb<{ results: { id: number }[] }>(`/discover/${kind}`, params);
  return r.results.map(x => x.id);
}

// "https://www.themoviedb.org/tv/1399-game-of-thrones" → {kind:'tv', id:1399}; "550" → movie; "tv:1399" → tv
export function parseTmdbRef(input: string, fallback: Kind = 'movie'): { kind: Kind; id: number } | null {
  const s = input.trim();
  let m = s.match(/(movie|tv)\/(\d+)/) || s.match(/^(movie|tv):(\d+)$/);
  if (m) return { kind: m[1] as Kind, id: Number(m[2]) };
  m = s.match(/^(\d+)$/);
  return m ? { kind: fallback, id: Number(m[1]) } : null;
}
