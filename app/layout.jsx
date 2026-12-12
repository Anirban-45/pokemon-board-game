import './globals.css';
import Shell from '@/components/Shell';
import { LOGO } from '@/lib/data';
import { SITE_URL, SITE_NAME, SITE_DESC, KEYWORDS, PAGES, OG_IMAGE } from '@/lib/site';

export const metadata = {
  // Every relative URL below (canonical links, social images) is resolved against the site's public address.
  metadataBase: new URL(SITE_URL + '/'),
  title: { default: SITE_NAME, template: '%s · ' + SITE_NAME },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  category: 'games',
  alternates: { canonical: '/' },
  icons: { icon: LOGO, apple: LOGO },
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', url: '/', title: SITE_NAME, description: SITE_DESC, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: SITE_NAME, description: SITE_DESC, images: [OG_IMAGE] },
  robots: { index: true, follow: true },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#cf3a24' };

// Structured data so search engines know this is a free, browser-based game.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: SITE_URL + '/',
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

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=M+PLUS+2:wght@400;600;700&family=Urbanist:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
