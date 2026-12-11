import type { Metadata } from 'next';
import Link from 'next/link';
import { siteUrl } from '@/lib/format';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'კინობაზა — ფილმები და სერიალები ქართულად', template: '%s | კინობაზა' },
  description: 'ფილმები და სერიალები ქართულად: აღწერები, მსახიობები, რეჟისორები, ჟანრები, რეიტინგი და ტრეილერები.',
  openGraph: { siteName: 'კინობაზა', locale: 'ka_GE', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;600;700;800&display=swap"
        />
      </head>
      <body>
        <header className="site-head">
          <div className="wrap">
            <Link href="/" className="logo">კინობაზა</Link>
            <nav>
              <Link href="/films">ფილმები</Link>
              <Link href="/series">სერიალები</Link>
            </nav>
            <form action="/search" role="search">
              <input name="q" type="search" placeholder="ძებნა…" aria-label="ძებნა" />
            </form>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-foot">
          <div className="wrap">
            <Link href="/" className="logo">კინობაზა</Link>
            <p>
              ფილმებისა და სერიალების მონაცემები და სურათები მოწოდებულია{' '}
              <a href="https://www.themoviedb.org/" rel="noopener">TMDB</a>-ის მიერ. ეს პროდუქტი იყენებს TMDB API-ს,
              მაგრამ TMDB-ის მიერ არ არის მოწონებული ან სერტიფიცირებული.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
