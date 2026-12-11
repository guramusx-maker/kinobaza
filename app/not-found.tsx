import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingTop: 40 }}>
      <h1>გვერდი ვერ მოიძებნა</h1>
      <p><Link href="/">მთავარ გვერდზე დაბრუნება</Link></p>
    </div>
  );
}
