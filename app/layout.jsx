import './globals.css';
import Shell from '@/components/Shell';
import { LOGO } from '@/lib/data';

export const metadata = {
  title: 'Pokémon Board Game',
  description: 'A fan-made table companion for a tabletop Pokémon adventure in Johto: region map, party tracker, spin wheels and dice.',
  icons: { icon: LOGO },
};
export const viewport = { width: 'device-width', initialScale: 1 };

// Apply the saved light/dark choice before the first paint.
const themeScript = `try{var t=localStorage.getItem('johto.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
