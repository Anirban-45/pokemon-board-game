import { SITE_URL, PAGES } from '@/lib/site';

// Built once into out/sitemap.xml by the static export.
export const dynamic = 'force-static';

const PRIORITY = { map: 1, wiki: 0.9, wheels: 0.8, party: 0.7, league: 0.6, dice: 0.5 };

export default function sitemap() {
  return Object.entries(PAGES).map(([k, p]) => ({
    url: SITE_URL + p.path,
    changeFrequency: k === 'wiki' ? 'weekly' : 'monthly',
    priority: PRIORITY[k],
  }));
}
