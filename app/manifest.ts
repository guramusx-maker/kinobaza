import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'კინობაზა — ფილმები და სერიალები',
    short_name: 'კინობაზა',
    description: 'ფილმები და სერიალები ქართულად: აღწერები, მსახიობები, რეიტინგი და ტრეილერები.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#032541',
    lang: 'ka',
    categories: ['entertainment'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'ფილმები', url: '/films' },
      { name: 'სერიალები', url: '/series' },
      { name: 'ძებნა', url: '/search' },
    ],
  };
}
