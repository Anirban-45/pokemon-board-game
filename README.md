# Pokémon Regions

A free, fan-made companion app for a tabletop Pokémon board game set in Johto, inspired by Delicious James.
One screen sits on the table, the GM runs it, and everyone plays together.

**Play it:** https://pokeregions.netlify.app

## What's in it

- **Region map** (`/`): a hand-drawn Johto with towns, routes, gyms and landmarks. Roll, then walk players along the roads with the arrow keys. Events put eggs, the legendary beasts, Silver, Team Rocket, fires and gift boxes on places. Tap a place to see who's there and what you can find.
- **Party** (`/party/`): every trainer's three Pokémon with Battle Points (BP), a six-slot bag, eggs and the eight Johto badges. Drag Pokémon between players to trade, and drag items like Rare Candy or an Evolution Stone onto a Pokémon to use them.
- **Wheels** (`/wheels/`): the Event, Fight, Location, Item, Trade, Egg and wild encounter wheels. In a fight, each side's slice is the size of its BP.
- **Dice** (`/dice/`): one or two six-sided dice, with the table's house rules alongside.
- **Elite Four** (`/elite-four/`): with all eight badges, beat two of the Elite Four and Champion Lance in one run. Champions go into the Hall of Fame.
- **Wiki** (`/wiki/`): every rule in one place: turns, moving, battles, Gym Leaders, the Battle Frontier, encounters, eggs, items, events and every place.

There's a light and a dark theme, keyboard shortcuts (1–4 switch pages, arrows move), and a Share button.

Progress is saved in the browser's local storage, so it stays on that device and isn't shared between devices.

## Built with

[Next.js](https://nextjs.org) 16 (App Router, static export) and React 19. No backend.

```
app/            pages: / (map), /party, /wheels, /dice, /elite-four, /wiki,
                plus layout, global styles (globals.css, pixel.css), sitemap and robots
components/     GameProvider (game state and actions), Shell, Header, Dialogs,
                MapView, PlaceDetails, PartyView, WheelsView, DiceView,
                LeagueView (Elite Four), WikiView, and small helpers
lib/            data.js (Pokédex, places, roads, wheels), game.js (shared game logic),
                info.js (rule and item text), site.js (site name, URL, page metadata),
                sprites.js, terrain.js and typeicons.js (bundled art)
docs/           plans for future features
```

## Run locally

```
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` writes the static site to `out/`.

## Deploying

Netlify builds and publishes the site every time `main` is pushed (settings in `netlify.toml`). A small GitHub Action records each push as a Netlify deployment, so the repo's Deployments pane links to the live site.
The site address comes from Netlify. Set `NEXT_PUBLIC_SITE_URL` to use a custom domain, or `BASE_PATH` to host the build under a sub-folder.

## Roadmap

Progress is tracked in [docs/backlog.md](docs/backlog.md).

- More regions after Johto.
- Online sessions, where players join from their own phones and the GM keeps control. Planned once at least three regions are done. See [docs/coop-plan.md](docs/coop-plan.md).

---

Pokémon and all related names and images are trademarks of Nintendo, Creatures Inc. and GAME FREAK inc. This is an unofficial, non-commercial fan project.
