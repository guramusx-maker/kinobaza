import type { Metadata } from 'next';
import Link from 'next/link';
import { siteUrl } from '@/lib/format';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'კინობაზა — ფილმების ქართული ბაზა', template: '%s | კინობაზა' },
  description: 'ფილმების აღწერები ქართულად: მსახიობები, რეჟისორები, ჟანრები, ტრეილერები და რეცენზიები.',
  openGraph: { siteName: 'კინობაზა', locale: 'ka_GE', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@400;600;800&family=Noto+Serif+Georgian:wght@700;900&display=swap"
        />
      </head>
      <body>
        <header className="site-head">
          <div className="wrap">
            <Link href="/" className="logo">კინო<b>ბაზა</b></Link>
            <form action="/search" role="search">
              <input name="q" type="search" placeholder="ფილმის, მსახიობის ან რეჟისორის ძებნა…" aria-label="ძებნა" />
            </form>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="site-foot">
          <div className="wrap">
            ფილმების მონაცემები და სურათები მოწოდებულია{' '}
            <a href="https://www.themoviedb.org/" rel="noopener">TMDB</a>-ის მიერ. ეს პროდუქტი იყენებს TMDB API-ს, მაგრამ
            TMDB-ის მიერ არ არის მოწონებული ან სერტიფიცირებული.
          </div>
        </footer>
      </body>
    </html>
  );
}
