// Wiki: one long reference document built from the game's own data, so it stays in step with the wheels.
import Link from 'next/link';
import { P, LEAD, ELITE, ENT, TYPES, BADGES, WPRE, EPRE, TIERS } from '@/lib/data';
import TypeIcon from './TypeIcon';
import { DEXI, DEXN, spr, ico, trImg, bimg, tyAb, entIc, entName, fmtBP, pE, tierOf, itemOf, kindLabel, LEGS, EGGN, ALLOUT_BP, FRONTIER_UP } from '@/lib/game';
import { EVINFO, MAP_EVENTS, ENTINFO, ITEMINFO, KEYS, TRADE_HOW } from '@/lib/info';

const TOC = [['start', 'Getting started'], ['turn', 'A turn'], ['moving', 'Moving'], ['party', 'Party'], ['battles', 'Battles'], ['gyms', 'Gym leaders'], ['league', 'Elite Four and Champion'], ['frontier', 'Battle Frontier'], ['encounters', 'Wild encounters'], ['eggs', 'Eggs'], ['items', 'Items'], ['events', 'Events'], ['onmap', 'On the map'], ['places', 'Places'], ['keys', 'Shortcuts'], ['saving', 'Saving and sharing']];

/** Wheel entries with their share of the wheel, in percent. */
const odds = es => { const xs = es.map(pE), tot = xs.reduce((a, o) => a + o.w, 0) || 1; return xs.map(o => ({ ...o, pc: o.w / tot * 100 })); };
const pc = v => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10) + '%';
const what = p => p.id === 'frontier' ? 'Item wheel · Evolution challenge' : p.k === 'gym' ? 'Fight ' + p.g[0] : p.k === 'elite' ? 'Fight the Elite Four' : p.k === 'town' ? 'Item wheel' : 'Encounter wheel';

function Tier({ o }) {
  const dx = DEXN[o.n.toLowerCase()], t = tierOf(o);
  if (!t) return null;
  return <span className="chip" style={{ background: t.c[0], color: dx && LEGS.has(dx.id) ? '#1b1d33' : undefined }}>{t.n}</span>;
}

export default function WikiView() {
  const gyms = P.filter(p => p.g).sort((a, b) => a.g[2] - b.g[2]);
  const encPlaces = P.filter(p => EPRE[p.id]);
  const items = odds(WPRE.item?.e || []), nbStarter = (WPRE['item-newbark']?.e || []).map(pE).find(o => /^starter/i.test(o.n)),
    itemRows = nbStarter ? (k => k < 0 ? [...items, nbStarter] : [...items.slice(0, k), nbStarter, ...items.slice(k)])(items.findIndex(o => /^nothing$/i.test(o.n))) : items, eggs = odds(WPRE.egg?.e || []), evs = odds(WPRE.event?.e || []);
  return (
    <section id="v-wiki" className="wiki">
      <aside className="wtoc" aria-label="Contents">
        <b>Contents</b>
        <ol>{TOC.map(([id, n]) => <li key={id}><a href={'#' + id}>{n}</a></li>)}</ol>
        <Link className="btn ghost sm" href="/">← Back to the map</Link>
      </aside>
      <article className="wdoc card">
        <header className="whd">
          <small>Pokémon Regions</small>
          <h1>Wiki</h1>
          <p>Everything the board does, in one place: how a turn works, every battle, every wheel and every event. The lists below are read from the game itself, so they always match the wheels.</p>
        </header>

        <h2 id="start">Getting started</h2>
        <p>Pokémon Regions is a board game companion for playing Pokémon as a tabletop adventure in Johto. The site keeps the map, the parties and the wheels; you bring the dice (or use the Dice page), the friends and the house rules.</p>
        <ol>
          <li>Open <Link href="/party/">Party</Link> and add a player for everyone at the table.</li>
          <li>Give each player their Pokémon. Every Pokémon has Battle Points (BP): the higher the BP, the stronger it is in a fight.</li>
          <li>Go to the <Link href="/">Region map</Link> and start playing turns.</li>
        </ol>
        <p><b>Goal:</b> earn all 8 badges, beat the Elite Four and Champion Lance at Victory Road, and be crowned Champion in the Hall of Fame.</p>

        <h2 id="turn">A turn</h2>
        <ol>
          <li><b>Spin the Event wheel.</b> The event lasts for the turn and shows at the top of every page. Some events change the rules; others put things on the map (see <a href="#events">Events</a>).</li>
          <li><b>Roll and move.</b> Each player rolls the dice and moves up to that many spaces.</li>
          <li><b>Play the space.</b> Tap the place you landed on to open its details: fight the Gym Leader in a gym town, spin the Item wheel in a town, or spin the Encounter wheel on a route or landmark.</li>
          <li><b>Next turn.</b> Press › next to the turn number. Everything an event put on the map leaves, except Team Rocket. Spin the Event wheel again for the new turn.</li>
        </ol>

        <h2 id="moving">Moving</h2>
        <ul>
          <li>Pick who moves in the box at the bottom left of the map, then use the <kbd>arrow keys</kbd> to walk along the roads. The step counter shows how far they went.</li>
          <li>You can also move a player from a place&apos;s details: tap their name under <i>Present players</i>, or <i>Move everyone here</i>.</li>
          <li>A fire or a Strange Tree blocks its space until the next turn. A player with a Water-type Pokémon in their party can pass through a fire; nobody can pass a Strange Tree.</li>
          <li>Silver is a blockade the other way round: you can walk onto his spot, but you can&apos;t leave it until you beat him or he leaves at the next turn.</li>
          <li>Aerodactyl Abduction ignores roads and drops a player anywhere.</li>
        </ul>

        <h2 id="party">Party</h2>
        <ul>
          <li>Each player has <b>3 party slots</b>. An egg takes a slot until it hatches.</li>
          <li>One Pokémon is the <b>lead</b>. It is picked first on the Fight wheel, and it is the one Team Rocket steals.</li>
          <li>A fainted Pokémon can&apos;t be picked for fights or the Battle Frontier until it is healed (for example at the Moomoo Festival).</li>
          <li>The <b>bag</b> holds 6 items, including unopened gift boxes.</li>
          <li>Badges are tracked on each player&apos;s card: one for each of the 8 gyms.</li>
          <li><b>Trades:</b> {TRADE_HOW} The Trade Time event picks who trades.</li>
        </ul>

        <h2 id="battles">Battles</h2>
        <p>Every fight is a spin of the <Link href="/wheels/">Fight wheel</Link>. Pick your Pokémon on the left and the opponent on the right; each side gets a slice the size of its BP, so a BP 8 Pokémon against a BP 4 one wins about two times in three. Press <i>×2 type advantage</i> for the side with the better type matchup to double its slice. The opponent can be another player&apos;s Pokémon, a Gym Leader, or any custom or wild BP. Wild Pokémon can only be fought from the <a href="#encounters">Rare tier</a> up.</p>
        <p>The ⚔ button under the map controls lists every opponent at a glance.</p>

        <h3 id="gyms">Gym leaders</h3>
        <p>Beat a Gym Leader in their town to earn the badge. During <b>ALL OUT!</b> every Gym Leader&apos;s Pokémon is BP {ALLOUT_BP}; during <b>Stat Holiday</b> the gyms are closed.</p>
        <table className="wtab">
          <thead><tr><th>Badge</th><th>Leader</th><th>Town</th><th>Type</th><th>Pokémon</th><th>BP</th></tr></thead>
          <tbody>{gyms.map(p => { const L = LEAD[p.id], m = L?.m[0], d = m && DEXI[m.id]; return (
            <tr key={p.id}><td><span className="wic"><img src={bimg(p.g[2])} alt="" />{p.g[2] + 1}. {BADGES[p.g[2]]}</span></td><td><span className="wic"><img src={trImg(L.s)} alt="" />{p.g[0]}</span></td><td>{p.n}</td>
              <td><span className="chip tylab" style={{ background: TYPES[p.g[1]] }}><TypeIcon t={p.g[1]} />{tyAb(p.g[1])}</span></td><td><span className="wic"><img src={spr(d.id)} alt="" />{d.n}</span></td><td>{fmtBP(m.bp)}</td></tr>); })}</tbody>
        </table>

        <h3 id="league">Elite Four and Champion</h3>
        <p>Move to Victory Road and open it on the map: the sidebar checks the player’s badges and starts the challenge. It takes all 8 badges and at least one healthy Pokémon. Then it is one way: pick any two of the Elite Four, beat them one at a time, and face Champion Lance. A Pokémon that loses faints, and the next one takes on the same opponent. A Revive in the bag brings a fainted Pokémon back, and a Focus Sash lets the one that just lost spin again; both are used up. If every Pokémon faints, the attempt fails and starts over. Beat Lance to become Champion; past Champions stay in the Hall of Fame, which is in the Menu on every page.</p>
        <table className="wtab">
          <thead><tr><th>Order</th><th>Trainer</th><th>Pokémon</th><th>BP</th></tr></thead>
          <tbody>{ELITE.map((x, i) => (
            <tr key={x.s}><td>{x.r === 'Champion' ? 'Champion' : 'Elite Four ' + (i + 1)}</td><td><span className="wic"><img src={trImg(x.s)} alt="" />{x.n}</span></td><td><span className="wic"><img src={spr(x.id)} alt="" />{DEXI[x.id]?.n}</span></td><td>{fmtBP(x.bp)}</td></tr>))}</tbody>
        </table>

        <h3>Rivals and wild threats</h3>
        <table className="wtab">
          <thead><tr><th>Who</th><th>Comes with</th><th>BP</th><th>How it works</th></tr></thead>
          <tbody>
            <tr><td><span className="wic"><img src={entIc({ k: 'silver' })} alt="" />Silver · Crobat</span></td><td>Rival Battle</td><td>{fmtBP(ENT.silver.bp)}</td><td>{ENTINFO.silver}</td></tr>
            {['entei', 'raikou', 'suicune'].map(k => <tr key={k}><td><span className="wic"><img src={spr(ENT[k].id)} alt="" />{ENT[k].n}</span></td><td>WILD BEASTS</td><td>{fmtBP(ENT[k].bp)}</td><td>{ENTINFO[k]}</td></tr>)}
            <tr><td><span className="wic"><img src={entIc({ k: 'rocket' })} alt="" />Team Rocket</span></td><td>Team Rocket</td><td>–</td><td>{ENTINFO.rocket}</td></tr>
          </tbody>
        </table>

        <h2 id="frontier">Battle Frontier</h2>
        <p>The Battle Frontier, west of Olivine, has a special challenge. When a player is there, its place details list each of their healthy Pokémon that can still evolve. Pick one and the Fight wheel opens against its evolution, with <b>+{FRONTIER_UP} BP</b> over your Pokémon. Win and your Pokémon evolves: update it on the Party page. Pokémon with several evolutions (like Eevee) can pick which one to face. The Battle Frontier also has an Item wheel, like any town.</p>

        <h2 id="encounters">Wild encounters</h2>
        <p>Routes and landmarks have an Encounter wheel. Each Pokémon&apos;s slice shows how likely it is; the colour shows its tier:</p>
        <div className="wtiers">{TIERS.map((t, i) => <span key={t.n} className="chip" style={{ background: t.c[0] }}>{t.n} · BP {i ? fmtBP(TIERS[i - 1].m) + '–' : 'up to '}{t.m < 99 ? fmtBP(t.m) : '+'}</span>)}<span className="chip" style={{ background: '#dc9a2c', color: '#fff' }}>Legendary</span></div>
        <p><b>Only Rare, Very rare and Legendary Pokémon can be fought.</b> Common and Uncommon Pokémon can&apos;t be battled, so they never give BP: catch them for free or let them go. This stops players from beating weak Pokémon over and over for easy BP.</p>
        <p>During <b>Ball Shortage</b> nobody can catch; during <b>Radio Broadcast</b> every wild Pokémon in the game can appear, all with the same chance.</p>
        {encPlaces.map(p => (
          <details key={p.id} className="wenc"><summary><b>{p.n}</b><span className="muted"> · {odds(EPRE[p.id]).length} Pokémon</span></summary>
            <table className="wtab"><thead><tr><th>Pokémon</th><th>BP</th><th>Tier</th><th>Chance</th></tr></thead>
              <tbody>{odds(EPRE[p.id]).map((o, i) => <tr key={i}><td>{o.n}</td><td>{o.bp != null ? fmtBP(o.bp) : '–'}</td><td><Tier o={o} /></td><td>{pc(o.pc)}</td></tr>)}</tbody></table>
          </details>))}

        <h2 id="eggs">Eggs</h2>
        <p>The EGG event drops an egg on the map. Every player who reaches it can take one; it fills a party slot and hatches after {EGGN} steps. When it is ready, spin the Egg wheel to see what hatches:</p>
        <table className="wtab"><thead><tr><th>Pokémon</th><th>BP</th><th>Chance</th></tr></thead>
          <tbody>{eggs.map((o, i) => { const d = DEXN[o.n.toLowerCase()]; return <tr key={i}><td><span className="wic">{d && <img src={spr(d.id)} alt="" />}{o.n}</span></td><td>{o.bp != null ? fmtBP(o.bp) : '–'}</td><td>{pc(o.pc)}</td></tr>; })}</tbody></table>

        <h2 id="items">Items</h2>
        <p>Spin the Item wheel in a town, or open a gift box from your bag. Keep items in your bag (6 slots) and use them when you need them:</p>
        <table className="wtab"><thead><tr><th>Item</th><th>What it does</th></tr></thead>
          <tbody>{itemRows.map((o, i) => { const it = itemOf(o.n); return <tr key={i}><td><span className="wic">{it && <img className="pix" src={ico(it.s)} alt="" />}{o.n}</span></td><td>{(it && ITEMINFO[it.s]) || ''}</td></tr>; })}</tbody></table>

        <h2 id="events">Events</h2>
        <p>Spin the Event wheel at the start of each turn. Events marked <span className="chip evmap">Map</span> put something on the map.</p>
        <table className="wtab"><thead><tr><th>Event</th><th>Chance</th><th>What happens</th></tr></thead>
          <tbody>{evs.map((o, i) => { const k = o.n.toLowerCase(); return <tr key={i}><td><b>{o.n}</b>{MAP_EVENTS.has(k) && <> <span className="chip evmap">Map</span></>}</td><td>{pc(o.pc)}</td><td>{EVINFO[k] || ''}</td></tr>; })}</tbody></table>

        <h2 id="onmap">On the map</h2>
        <p>Things events put on the map. Tap their place to see them and act on them.</p>
        <table className="wtab"><tbody>{Object.keys(ENTINFO).map(k => <tr key={k}><td><span className="wic"><img src={ENT[k].id && k !== 'sudo' ? spr(ENT[k].id) : entIc({ k })} alt="" className={k === 'egg' || k === 'sudo' ? 'pix' : undefined} />{entName({ k })}</span></td><td>{ENTINFO[k]}</td></tr>)}</tbody></table>

        <h2 id="places">Places</h2>
        <p>Squares are towns, gyms and the League; diamonds are routes and landmarks.</p>
        <table className="wtab"><thead><tr><th>Place</th><th>Kind</th><th>What you do</th><th>About</th></tr></thead>
          <tbody>{P.map(p => <tr key={p.id}><td><b>{p.n}</b></td><td>{kindLabel(p)}</td><td>{what(p)}</td><td className="muted">{p.b}</td></tr>)}</tbody></table>

        <h2 id="keys">Shortcuts</h2>
        <table className="wtab"><tbody>{KEYS.map(([k, d]) => <tr key={[].concat(k).join()}><td><span className="kbds">{[].concat(k).map(x => <kbd key={x}>{x}</kbd>)}</span></td><td>{d}</td></tr>)}</tbody></table>

        <h2 id="saving">Saving and sharing</h2>
        <ul>
          <li>The game saves by itself in this browser. Another device or browser starts with its own empty board.</li>
          <li><i>Share</i> in the header sends or copies a link to the site.</li>
          <li><i>Menu → Restart game</i> removes every player, party, bag and badge. Place notes, house rules and wheels stay.</li>
          <li>Wheels can be edited on the Wheels page (<i>Edit wheel → Entries</i>). An edited wheel keeps your version even when the game&apos;s default wheel changes.</li>
        </ul>
      </article>
    </section>
  );
}
