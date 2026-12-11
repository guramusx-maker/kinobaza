import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>გვერდი ვერ მოიძებნა</h1>
      <p><Link href="/">მთავარ გვერდზე დაბრუნება</Link></p>
    </>
  );
}
