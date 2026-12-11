# Pokémon Board Game

A fan-made table companion for a tabletop Pokémon adventure set in Johto, inspired by Delicious James.

**Play it:** https://anirban-45.github.io/pokemon-board-game/

- **Region map**: move players along the roads; event entities (eggs, legendary beasts, Silver, Team Rocket and more) appear on places.
- **Party**: each player's Pokémon, BP, eggs, bag items and badges.
- **Wheels**: Event, Fight, Location, Item, Egg and wild encounter wheels.
- **Dice**: one or two d6 and the table's house rules.

Game progress is saved in each browser's local storage, so it is not shared between devices.

## Built with

[Next.js](https://nextjs.org) (App Router, static export) and React.

```
app/            pages: / (map), /party, /wheels, /dice, plus layout and global styles
components/     GameProvider (game state + actions), Header, MapView, PlaceDetails,
                PartyView, WheelsView, DiceView, Dialogs
lib/            data.js (Pokédex, places, roads, wheels), sprites.js (base64 sprites),
                terrain.js (static map art), game.js (shared game logic)
```

## Run locally

```
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` writes the static site to `out/`.

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.

Pokémon and all related names and images are trademarks of Nintendo, Creatures Inc. and GAME FREAK inc. This is an unofficial, non-commercial fan project.
