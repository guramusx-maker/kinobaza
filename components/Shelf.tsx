import Link from 'next/link';
import MovieCard, { type CardMovie } from './MovieCard';

export default function Shelf({ title, items, more }: { title: string; items: CardMovie[]; more?: string }) {
  if (!items.length) return null;
  return (
    <section className="shelf">
      <div className="shelf-head">
        <h2>{title}</h2>
        {more && <Link href={more} className="mute">ყველა →</Link>}
      </div>
      <div className="fade">
        <div className="scroller">{items.map(m => <MovieCard key={m.slug} m={m} />)}</div>
      </div>
    </section>
  );
}
