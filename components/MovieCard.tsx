import Image from 'next/image';
import Link from 'next/link';
import { dateText, displayTitle, img, titleHref } from '@/lib/format';
import Rating from './Rating';

export type CardMovie = {
  kind: string; slug: string; title: string; titleKa: string; year: number | null;
  posterPath: string | null; tmdbRating: number | null; releaseDate: string;
};

export const cardSelect = {
  kind: true, slug: true, title: true, titleKa: true, year: true, posterPath: true, tmdbRating: true, releaseDate: true,
} as const;

export default function MovieCard({ m }: { m: CardMovie }) {
  const src = img(m.posterPath, 'w342');
  const t = displayTitle(m);
  const href = titleHref(m);
  return (
    <div className="card">
      <Link href={href} className="poster" style={{ display: 'block' }} aria-label={t}>
        {src && <Image src={src} alt={`${t} — პოსტერი`} fill sizes="(max-width:600px) 45vw, 180px" />}
      </Link>
      <div className="meta">
        <Rating value={m.tmdbRating} />
        <h3><Link href={href}>{t}</Link></h3>
        <p>{dateText(m.releaseDate) || m.year || ''}</p>
      </div>
    </div>
  );
}
