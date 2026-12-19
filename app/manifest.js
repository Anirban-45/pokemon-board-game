import { SITE_NAME, SITE_DESC } from '@/lib/site';

// Built once into out/manifest.webmanifest: lets phones add the game to the home screen.
export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: SITE_NAME,
    short_name: 'Poké Regions',
    description: SITE_DESC,
    start_url: '.',
    scope: '.',
    display: 'standalone',
    background_color: '#1c1c1f',
    theme_color: '#cf3a24',
    categories: ['games', 'entertainment'],
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
