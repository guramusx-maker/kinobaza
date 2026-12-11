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
