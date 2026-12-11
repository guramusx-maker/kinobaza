import Image from 'next/image';
import Link from 'next/link';
import { displayTitle, img } from '@/lib/format';

type Props = { m: { slug: string; title: string; titleKa: string; year: number | null; posterPath: string | null } };

export default function MovieCard({ m }: Props) {
  const src = img(m.posterPath, 'w342');
  const t = displayTitle(m);
  return (
    <Link href={`/film/${m.slug}`} className="card">
      <div className="poster">
        {src && <Image src={src} alt={`${t} — პოსტერი`} fill sizes="(max-width:600px) 45vw, 200px" />}
      </div>
      <h3>{t}</h3>
      <p>{m.year ?? ''}</p>
    </Link>
  );
}
