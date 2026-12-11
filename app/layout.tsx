import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { siteUrl } from '@/lib/format';
import AppShell from '@/components/AppShell';
import '@fontsource/firago/400.css';
import '@fontsource/firago/500.css';
import '@fontsource/firago/600.css';
import '@fontsource/firago/700.css';
import '@fontsource/firago/800.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'კინობაზა — ფილმები და სერიალები ქართულად', template: '%s | კინობაზა' },
  description: 'ფილმები და სერიალები ქართულად: აღწერები, მსახიობები, რეჟისორები, ჟანრები, რეიტინგი და ტრეილერები.',
  openGraph: { siteName: 'კინობაზა', locale: 'ka_GE', type: 'website' },
  applicationName: 'კინობაზა',
  appleWebApp: { capable: true, title: 'კინობაზა', statusBarStyle: 'black-translucent' },
  icons: { icon: '/favicon-48.png', apple: '/apple-touch-icon.png' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#032541',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka">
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
            <Link href="/search" className="search-ico" aria-label="ძებნა">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21" />
              </svg>
            </Link>
          </div>
        </header>
        <main>{children}</main>
        <AppShell />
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
