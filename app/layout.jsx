import './globals.css';
import './pixel.css';
import Shell from '@/components/Shell';
import VisitCounter from '@/components/VisitCounter';
import { SITE_URL, SITE_NAME, HOME_TITLE, SITE_DESC, KEYWORDS, PAGES, OG_IMAGE } from '@/lib/site';

// Files in public/ live under the base path on GitHub Pages (empty on Netlify and locally).
const BP = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata = {
  // Every relative URL below (canonical links, social images) is resolved against the site's public address.
  metadataBase: new URL(SITE_URL + '/'),
  title: { default: SITE_NAME, template: '%s · ' + SITE_NAME },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  category: 'games',
  alternates: { canonical: '/' },
  icons: { icon: [{ url: BP + '/favicon-48.png', sizes: '48x48', type: 'image/png' }, { url: BP + '/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: BP + '/apple-icon.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { title: SITE_NAME, capable: true },
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', url: '/', title: HOME_TITLE, description: SITE_DESC, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: HOME_TITLE, description: SITE_DESC, images: [OG_IMAGE] },
  robots: { index: true, follow: true },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: [{ media: '(prefers-color-scheme: light)', color: '#cf3a24' }, { media: '(prefers-color-scheme: dark)', color: '#b8331f' }] };

// Structured data so search engines know this is a free, browser-based game.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  alternateName: 'Pokémon Board Game',
  url: SITE_URL + '/',
  image: SITE_URL + OG_IMAGE.url,
  description: SITE_DESC,
  applicationCategory: 'GameApplication',
  genre: ['Board game', 'Tabletop role-playing game'],
  operatingSystem: 'Any (web browser)',
  inLanguage: 'en',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  hasPart: Object.values(PAGES).filter(p => p.path !== '/').map(p => ({ '@type': 'WebPage', name: p.title, url: SITE_URL + p.path, description: p.desc })),
};

// Apply the saved light/dark choice before the first paint.
const themeScript = `try{var t=localStorage.getItem('johto.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

// Netlify adds a comment and a line break near the top of every page it serves. React stops at the stray line break
// and reports a hydration mismatch (#418), so clear both out of <head> before React starts.
const headScript = `try{[].slice.call(document.head.childNodes).forEach(function(n){if(n.nodeType===3||n.nodeType===8&&/netlify/i.test(n.data))n.remove()})}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + headScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=M+PLUS+2:wght@400;600;700&family=Pixelify+Sans:wght@400..700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Shell>{children}</Shell>
        <VisitCounter />
      </body>
    </html>
  );
}
