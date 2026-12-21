# Co-op: online sessions (planned)

**Status:** idea only, nothing built. Start this once at least three regions are finished.

## The idea

Players join the GM's game from their own phones. They can watch the board and do their own part of a turn, just like at a real table. The GM keeps control of the game.

This is **not** about players teaming up. Trades stay involuntary (the Trade Time event and the Trade wheel decide who trades), and players never choose to team up against legendaries.

## How a session works

**GM (main screen)**

- Taps **Start online session**. The app shows a short room code and a QR code.
- **Approves each player** who asks to join and links them to their trainer.
- Keeps full control: the Event, Item, Location and Trade wheels, **moving every token**, party edits, Undo, Next turn and settings.
- Can still do any player's action for them, for example if a phone dies.

**Player (their phone)**

- Opens the site, enters the room code and waits for the GM's approval.
- Sees the board live (players, beasts, Silver, eggs and so on) plus their own party and bag.
- On their turn, gets a **Your turn** panel:
  - **Roll:** the number of dice follows the game rules. It's one die normally, and two with Big Dice or Running Shoes, moving up to that many spaces. The GM moves the token, so nobody can cheat on movement.
  - **Spin:** the Fight wheel, the Encounter wheel for the place they're on, and the Egg wheel.
  - **Catch or fight:** after an encounter, the player decides.
- Every spin plays on all screens at the same time.

**Choose Your Fate**

When the GM's Event wheel lands on Choose Your Fate, the player whose turn it is gets the event list on their phone and picks one. It then appears for everyone, and the GM can override it.

## Party page access for players

Players can only act on their own turn. Otherwise a player could, for example, switch their ace just as Team Rocket arrives, since Rocket steals the lead Pokémon.
On phones these work by tapping (tap the item, then tap the Pokémon) instead of dragging.

| Who | What |
| --- | --- |
| Player, on their own | Choose their ace (lead) Pokémon. Use Rare Candy, Evolution Stone, Starter Pokémon and Revive on their own Pokémon. |
| Player, during their own spin or fight (shown on the GM's screen) | Repel, Ultra Ball, Focus Sash, Omni Boost, Poké Doll |
| GM only | Running Shoes and Bicycle (they involve movement), Snag Machine (it affects another player), trades, releasing Pokémon, badges, editing BP or names, Undo |

Every player action shows up on the GM's screen with Undo, so the GM can reverse anything that breaks a house rule.

## What it needs

- **A live-sync service.** The site is static, so phones need a relay to share the board. Free options include Firebase, Supabase and PartyKit. The project owner creates that account.
- **The GM's device stays the source of truth.** Players send requests ("roll", "spin", "use Rare Candy"), and the GM's app does the random rolls and saves the board. That keeps results fair and the GM's save safe.
- **Permissions:** players' buttons only work on their own turn and only for the actions they're allowed.
- **Reconnecting:** a player who reloads or loses signal rejoins with the same code.
- **Single-screen mode stays.** Online sessions are an extra, so the game still works with no internet.

## Build order

1. **Live board.** Room code, GM approval, and players watching the board and their party.
2. **Player turns.** Rolling, spinning, catch-or-fight, and their own party actions.
3. **Choose Your Fate pick** on the player's phone.

Each step works on its own and can be tested at the table before the next one.
