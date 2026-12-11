'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const TABS = [
  { href: '/', label: 'მთავარი', icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { href: '/films', label: 'ფილმები', icon: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4' },
  { href: '/series', label: 'სერიალები', icon: 'M3 7h18v12H3zM8 3l4 4 4-4' },
  { href: '/search', label: 'ძებნა', icon: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21' },
];

// ქვედა ნავიგაცია (ტელეფონზე) + service worker-ის რეგისტრაცია
export default function AppShell() {
  const path = usePathname();

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  if (path.startsWith('/admin')) return null;
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href) || (href === '/films' && path.startsWith('/film/')));

  return (
    <nav className="tabbar" aria-label="მთავარი ნავიგაცია">
      {TABS.map(t => (
        <Link key={t.href} href={t.href} className={active(t.href) ? 'on' : undefined} aria-current={active(t.href) ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={t.icon} />
          </svg>
          <span>{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
