// The site's public address and search-engine text, shared by the layout, each page, the sitemap and robots.txt.
// On Netlify the site address comes from its URL variable. Set NEXT_PUBLIC_SITE_URL (no trailing slash) to move the site to another address, such as a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY && process.env.URL) || 'https://anirban-45.github.io/pokemon-board-game').replace(/\/+$/, '');
export const SITE_NAME = 'Pokémon Board Game';
export const SITE_DESC = 'Play Pokémon as a tabletop board game with friends. A free companion for a Johto adventure: region map, party tracker, encounter and fight wheels, events, dice and a full rules wiki.';
/** Social preview: the region map with the title, 1200x630, in public/og.png. */
export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: 'The Pokémon Board Game region map of Johto, with towns, routes and gyms.' };
export const KEYWORDS = ['Pokémon board game', 'Pokémon tabletop game', 'Pokémon tabletop RPG', 'Johto', 'Pokémon spin wheel', 'Pokémon encounter wheel', 'Pokémon fight wheel', 'battle points', 'board game companion', 'fan-made Pokémon game'];

/** Per-page title, description and path (with the trailing slash the static export uses). */
export const PAGES = {
  map: { path: '/', title: 'Region map', desc: 'Move your party across a hand-drawn map of Johto: gyms, towns, routes and landmarks, each with its own Gym Leader, wheel or wild Pokémon.' },
  party: { path: '/party/', title: 'Party', desc: 'Track every player at the table: up to three Pokémon with Battle Points, a six-slot bag, eggs and all eight Johto badges. Drag Pokémon between players to trade.' },
  wheels: { path: '/wheels/', title: 'Wheels', desc: 'Spin the Event, Fight, Location, Item, Trade, Egg and wild encounter wheels. In a fight, the higher your BP, the bigger your slice.' },
  dice: { path: '/dice/', title: 'Dice', desc: 'Roll one or two six-sided dice for your Pokémon board game and keep your table\'s house rules close at hand.' },
  wiki: { path: '/wiki/', title: 'Wiki', desc: 'Every rule of the Pokémon board game in one place: turns, moving, battles, Gym Leaders, the Elite Four, the Battle Frontier, wild encounters, eggs, items, events and every place in Johto.' },
};

/** Next.js metadata for one page. */
export const pageMeta = k => {
  const p = PAGES[k], title = p.title + ' · ' + SITE_NAME;
  return {
    title: k === 'map' ? { absolute: SITE_NAME + ' · Johto tabletop adventure' } : p.title,
    description: p.desc,
    alternates: { canonical: p.path },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', title, description: p.desc, url: p.path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description: p.desc, images: [OG_IMAGE] },
  };
};
