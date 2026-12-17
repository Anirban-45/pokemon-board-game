// The site's public address and search-engine text, shared by the layout, each page, the sitemap and robots.txt.
// The main address is the Netlify site. On Netlify it comes from Netlify's URL variable; every other build
// (such as the GitHub Pages copy) points its canonical links here so search engines index one copy only.
// Set NEXT_PUBLIC_SITE_URL (no trailing slash) to move the site, for example to a custom domain.
export const PRIMARY_URL = 'https://pokeregions.netlify.app';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NETLIFY && process.env.URL) || PRIMARY_URL).replace(/\/+$/, '');
/** GoatCounter account name (the part before .goatcounter.com). Empty turns visit counting off. */
export const GOATCOUNTER = 'qitzuphyn';
export const SITE_NAME = 'Pokémon Regions';
/** Home page title: the name plus what it is, for search results. */
export const HOME_TITLE = 'Pokémon Regions · A free Pokémon board game for Johto';
export const SITE_DESC = 'Play Pokémon as a tabletop board game with friends. A free companion for a Johto adventure: region map, party tracker, encounter and fight wheels, events, dice and a full rules wiki.';
/** Social preview: the region map with the title, 1200x630, in public/og.png. */
export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: 'Pokémon Regions: the Johto region map with towns, routes and gyms.' };
export const KEYWORDS = ['Pokémon Regions', 'Pokémon board game', 'Pokémon tabletop game', 'Pokémon tabletop RPG', 'Johto', 'Pokémon spin wheel', 'Pokémon encounter wheel', 'Pokémon fight wheel', 'battle points', 'board game companion', 'fan-made Pokémon game'];

/** Per-page title, description and path (with the trailing slash the static export uses). */
export const PAGES = {
  map: { path: '/', title: 'Region map', desc: 'Move your party across a hand-drawn map of Johto: gyms, towns, routes and landmarks, each with its own Gym Leader, wheel or wild Pokémon.' },
  party: { path: '/party/', title: 'Party', desc: 'Track every player at the table: up to three Pokémon with Battle Points, a six-slot bag, eggs and all eight Johto badges. Drag Pokémon between players to trade.' },
  wheels: { path: '/wheels/', title: 'Wheels', desc: 'Spin the Event, Fight, Location, Item, Trade, Egg and wild encounter wheels. In a fight, the higher your BP, the bigger your slice.' },
  dice: { path: '/dice/', title: 'Dice', desc: 'Roll one or two six-sided dice for your Pokémon board game and keep your table\'s house rules close at hand.' },
  league: { path: '/elite-four/', title: 'Elite Four challenge', desc: 'Earn all eight Johto badges, beat two of the Elite Four and face Champion Lance in one go. Every Champion is remembered in the Hall of Fame.' },
  wiki: { path: '/wiki/', title: 'Wiki', desc: 'Every rule of Pokémon Regions, the Pokémon board game, in one place: turns, moving, battles, Gym Leaders, the Elite Four, the Battle Frontier, wild encounters, eggs, items, events and every place in Johto.' },
};

/** Next.js metadata for one page. */
export const pageMeta = k => {
  const p = PAGES[k], title = k === 'map' ? HOME_TITLE : p.title + ' · ' + SITE_NAME;
  return {
    title: k === 'map' ? { absolute: HOME_TITLE } : p.title,
    description: p.desc,
    alternates: { canonical: p.path },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US', title, description: p.desc, url: p.path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description: p.desc, images: [OG_IMAGE] },
  };
};
