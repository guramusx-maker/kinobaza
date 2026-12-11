export const img = (path: string | null | undefined, size = 'w500') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;

export const displayTitle = (m: { titleKa: string; title: string }) => m.titleKa || m.title;

export function describe(m: { metaDescription: string; overviewKa: string; overview: string }) {
  const t = (m.metaDescription || m.overviewKa || m.overview).replace(/\s+/g, ' ').trim();
  return t.length > 160 ? t.slice(0, 157).trimEnd() + '…' : t;
}

export const runtimeText = (min: number | null) =>
  min ? (min >= 60 ? `${Math.floor(min / 60)} სთ ${min % 60} წთ` : `${min} წთ`) : '';

export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

const MONTHS = ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ'];
// "2026-02-13" → "13 თებ, 2026"
export function dateText(d: string) {
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}, ${m[1]}` : '';
}

export const titleHref = (m: { kind: string; slug: string }) => `/${m.kind === 'tv' ? 'series' : 'film'}/${m.slug}`;
