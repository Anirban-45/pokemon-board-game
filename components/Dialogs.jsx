'use client';
// All modal dialogs, shown with the native <dialog> element.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { DEX, P, LEAD, ELITE, ENT, TYPES, BADGES, WPRE } from '@/lib/data';
import { EVINFO, MAP_EVENTS, ENTINFO } from '@/lib/info';
import { LOGO } from '@/lib/data';
import TypeIcon from './TypeIcon';
import FitName from './FitName';
import Confetti from './Confetti';
import { DEXI, dexNo, spr, ico, pn, monOf, clampBP, fmtBP, wheelItems, COLS, uid, slotsUsed, SPR_HAS, dstr, trImg, bimg, tyAb, entIc, isAllOut, ALLOUT_BP, pE, FRONTIER_UP, PI } from '@/lib/game';
import { useGame } from './GameProvider';
import { Tags } from './PlaceDetails';

function Dialog({ open, onClose, className, labelledBy, children }) {
  const r = useRef(null);
  useEffect(() => { const d = r.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  // A click on the backdrop lands on the <dialog> itself (its content fills the box), so close then.
  return <dialog ref={r} className={className} aria-labelledby={labelledBy} onClose={onClose} onClick={ev => { if (ev.target === ev.currentTarget) r.current?.close(); }}>{open ? children : null}</dialog>;
}

/** In-app yes/no question, used instead of the browser's confirm(). */
function Ask() {
  const { ask, setAsk } = useGame();
  const no = () => setAsk(null), yes = () => { const f = ask?.onYes; setAsk(null); f?.(); };
  return (
    <Dialog open={!!ask} onClose={() => ask && no()} className="xdlg askdlg" labelledBy="askt">
      {ask && <div className="xwrap askwrap">
        <h3 id="askt">{ask.title}</h3>
        {ask.body && <p>{ask.body}</p>}
        {ask.choices && <div className="askch">{ask.choices.map(c => <button key={c.label} className="ghost" onClick={() => { setAsk(null); c.onPick(); }}>{c.img && <img src={c.img} alt="" />}<span>{c.label}</span></button>)}</div>}
        <div className="askact"><button className="ghost" onClick={no} autoFocus>Cancel</button>{!ask.choices && <button className="red" onClick={yes}>{ask.yes || 'Yes'}</button>}</div>
      </div>}
    </Dialog>
  );
}

/** First visit: a short hello with a running Suicune; the full guide is one click away. */
function Hello() {
  const { S, dlg, setDlg, setEdit, addSample } = useGame(), fresh = !S.trainers.length;
  const close = to => { try { localStorage.setItem('pbg.seen', '1'); } catch {} setDlg(to || null); };
  return (
    <Dialog open={dlg === 'hello'} onClose={() => dlg === 'hello' && close()} className="xdlg wl-dlg" labelledBy="hdt">
      <div className="wl-wrap">
        <div className="wl-top">
          <img className="wl-logo" src={LOGO} alt="" />
          <small>Welcome to</small>
          <h3 id="hdt">Pokémon Regions</h3>
          <p>A board game companion for Johto. Gather your friends, catch Pokémon and race to become Champion.</p>
          <div className="wl-act">{fresh
            ? <><button className="red" onClick={() => { close(); setEdit('new'); }}>Add the first player</button><button className="ghost" onClick={() => { close(); addSample(); }}>Try a sample game</button></>
            : <button className="red" onClick={() => close()}>Let&apos;s play</button>}</div>
          <button className="link wl-how" onClick={() => close('welcome')}>How to play</button>
        </div>
        <div className="wl-scene" aria-hidden="true">
          <div className="wl-sky" /><div className="wl-hills" /><div className="wl-grass" />
          <i className="wl-wind" /><i className="wl-wind" /><i className="wl-wind" />
          <div className="wl-sui" style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH || ""}/suicune-run.png)` }} />
        </div>
      </div>
    </Dialog>
  );
}

function Welcome() {
  const { S, dlg, setDlg, setEdit, addSample } = useGame(), fresh = !S.trainers.length;
  const close = to => { try { localStorage.setItem('pbg.seen', '1'); } catch {} setDlg(to || null); };
  return (
    <Dialog open={dlg === 'welcome'} onClose={() => dlg === 'welcome' && close()} className="xdlg" labelledBy="wdt">
      <div className="xwrap">
        <div className="whero"><img src={LOGO} alt="" /><div><small>Welcome to</small><h3 id="wdt">Pokémon Regions</h3></div></div>
        <p className="wlead">A companion board for playing Pokémon as a tabletop adventure with friends. Travel across Johto together, catch Pokémon, spin your luck and battle your way to the Pokémon League.</p>
        {fresh && <div className="wstart"><p>Your board is empty and your adventure starts in <b>New Bark Town</b>. Add everyone at the table, or look around with a sample game.</p>
          <div className="row"><button className="red" onClick={() => { close(); setEdit('new'); }}>Add the first player</button><button className="ghost" onClick={() => { close(); addSample(); }}>Try a sample game</button></div></div>}
        <ol className="wsteps">
          <li><b>Party</b><span>Everyone at the table gets a trainer with up to 3 Pokémon, 6 items and their badges. Stronger Pokémon have more Battle Points (BP).</span></li>
          <li><b>Region map</b><span>Roll, then walk the roads with the arrow keys. Tap any place to see who&apos;s there and what you can find.</span></li>
          <li><b>Wheels</b><span>Each turn starts with an event. Then spin for wild Pokémon, items, eggs and fights. The more BP you have, the bigger your slice.</span></li>
          <li><b>Dice</b><span>Roll one or two dice, with your house rules close by.</span></li>
        </ol>
        <h4>Keyboard</h4>
        <ul className="wkeys">
          <li><span><kbd aria-label="Up"><svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" style={{ transform: 'rotate(0deg)' }}><path d="M3 7.5 6 4.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg></kbd><kbd aria-label="Down"><svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}><path d="M3 7.5 6 4.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg></kbd><kbd aria-label="Left"><svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" style={{ transform: 'rotate(270deg)' }}><path d="M3 7.5 6 4.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg></kbd><kbd aria-label="Right"><svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" style={{ transform: 'rotate(90deg)' }}><path d="M3 7.5 6 4.5 9 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" /></svg></kbd></span>Move the selected player (or Team Rocket) along the roads on the map</li>
          <li><span><kbd>Space</kbd></span>Map: open the details of the place the selected player is on. Wheels: spin. Dice: roll</li>
          <li><span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd></span>Jump to the Region map, Party, Wheels or Dice page</li>
          <li><span><kbd>Esc</kbd></span>Close a dialog or the place details</li>
        </ul>
        <p className="wtip">Tip: pick who moves with the player picker at the bottom left of the map, or tap their token. At the Battle Frontier, a Pokémon that can still evolve can fight its evolution to evolve.</p>
        <h4>Map key</h4>
        <div className="legend wkey"><span style={{ '--c': '#ef5a5f' }}>Gym town</span><span style={{ '--c': '#4a9ee8' }}>Town</span><span style={{ '--c': '#4fbf5a' }}>Pokémon League</span><span className="dm">Landmark or route</span></div>
        <p className="wgoal"><b>Goal:</b> earn all 8 badges, beat the Elite Four and Lance, and be crowned Champion.</p>
        <div className="xact"><button className="ghost" onClick={() => close('credits')}>Credits</button><Link className="btn ghost" href="/wiki/" onClick={() => close()}>Open the wiki</Link><button className={fresh ? 'ghost' : 'red'} onClick={() => close()}>{fresh ? 'Just look around' : <>Let&apos;s play</>}</button></div>
      </div>
    </Dialog>
  );
}

/** Every fight in the game plus a short list of the events, opened from the ⚔ map button. */
function Battles() {
  const { S, dlg, setDlg, showPlace } = useGame();
  const ao = isAllOut(S), gyms = P.filter(p => p.g).sort((a, b) => a.g[2] - b.g[2]);
  const go = id => { setDlg(null); showPlace(id); };
  const evs = (WPRE.event?.e || []).map(e => pE(e).n);
  const PIN = <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></g></svg>;
  const Row = ({ img, pix, top, name, tag, sub, bp, bpl, at, note }) => (
    <div className="brow"><img src={img} alt="" className={pix ? 'pix' : undefined} /><div className="bmid"><small>{top}</small><b><span className="bnm">{name}</span>{tag}</b>{sub && <span>{sub}</span>}</div>
      <div className="bend">{(bp != null || bpl) && <span className="lbp">{bpl || <>BP {fmtBP(bp)}{note || ''}</>}</span>}{at && <button className="ghost sm bloc" onClick={() => go(at)}>{PIN}<span>{PI[at]?.n}</span></button>}</div></div>);
  return (
    <Dialog open={dlg === 'battles'} onClose={() => dlg === 'battles' && setDlg(null)} className="xdlg bdlg" labelledBy="bdt">
      <div className="xwrap">
        <div className="xhead"><h3 id="bdt">Battles & events</h3><button className="ghost mx" autoFocus onClick={() => setDlg(null)} aria-label="Close">✕</button></div>
        <p className="muted">Every opponent in the game. In a fight, each side gets a slice of the Fight wheel the size of its BP; a type advantage doubles it.</p>
        <h4>Gym leaders</h4>{ao && <div className="encNote">ALL OUT! is on: every gym leader&apos;s Pokémon is BP {ALLOUT_BP} this turn</div>}
        <div className="bgrid2">{gyms.map(p => { const L = LEAD[p.id], m = L?.m[0], d = m && DEXI[m.id]; return (
          <Row key={p.id} img={trImg(L.s)} top={<><img className="bbadge" src={bimg(p.g[2])} alt="" />{BADGES[p.g[2]]} Badge</>} name={p.g[0]} tag={<span className="chip tylab" style={{ background: TYPES[p.g[1]] }}><TypeIcon t={p.g[1]} />{tyAb(p.g[1])}</span>} sub={d?.n} bp={ao ? ALLOUT_BP : m?.bp} note='' at={p.id} />); })}</div>
        <h4>Elite Four and Champion</h4>
        <div className="bgrid2">{ELITE.map((x, i) => <Row key={x.s} img={trImg(x.s)} top={x.r === 'Champion' ? 'Champion' : 'Elite Four ' + (i + 1)} name={x.n} sub={DEXI[x.id]?.n} bp={x.bp} at="victory" />)}</div>
        <h4>Rivals & wild threats</h4>
        <div className="bgrid2">
          <Row img={entIc({ k: 'silver' })} top="Rival Battle event" name="Silver" sub="Crobat · blocks players who run into him" bp={ENT.silver.bp} />
          <Row img={entIc({ k: 'rocket' })} top="Team Rocket event" name="Team Rocket" sub="Can't be fought: steals your lead Pokémon" />
          <Row img={entIc({ k: 'sudo' })} pix top="Strange Tree event" name="Sudowoodo" sub="Can't be fought: blocks the space" />
          {['entei', 'raikou', 'suicune'].map(k => <Row key={k} img={spr(ENT[k].id)} top="Wild Beasts event · roams" name={ENT[k].n} sub="Beat it on its spot to catch it" bp={ENT[k].bp} />)}
        </div>
        <h4>Battle Frontier</h4>
        <div className="bgrid2">
          <Row img={spr(10235)} top="Battle Frontier" name="Evolution challenge" sub="Beat your Pokémon's evolution to evolve" bpl={'+' + FRONTIER_UP + ' BP'} at="frontier" />
        </div>
        <h4>Events</h4>
        <div className="evl">{evs.map(n => { const k = n.toLowerCase(); return (
          <div key={n} className="evr"><b>{n}{MAP_EVENTS.has(k) && <span className="chip evmap">Map</span>}</b><span>{EVINFO[k] || ''}</span></div>); })}</div>
        <div className="xact"><Link className="btn ghost" href="/wiki/#events" onClick={() => setDlg(null)}>More in the wiki</Link><button className="red" onClick={() => setDlg(null)}>Close</button></div>
      </div>
    </Dialog>
  );
}

/** What everything on a player card does, opened from the Party page. */
function PartyHelp() {
  const { S, dlg, setDlg } = useGame();
  const rows = [
    ['Moving', 'Each player moves on their own. Open a place on the map and tap a player to move them there.'],
    ['Battle Points', 'Use − and + to change BP by 0.5, from 1 to 10.'],
    ['Lead Pokémon', 'Tap the Poké Ball under a Pokémon to make it the lead.'],
    ['Fainted', 'Tap OK on a Pokémon to mark it as fainted. Tap KO to revive it.'],
    ['Trading', "Drag a Pokémon onto another player's slot."],
    ['Items', 'Tap an empty bag slot to add an item. Tap an item to remove it.'],
    ['Badges', 'Tap a badge to turn it on or off.'],
    ['Avatar', 'Tap the round picture to upload your own.'],
  ];
  return (
    <Dialog open={dlg === 'partyhelp'} onClose={() => dlg === 'partyhelp' && setDlg(null)} className="xdlg" labelledBy="pht">
      <div className="xwrap">
        <div className="xhead"><h3 id="pht">How the party works</h3><button className="ghost mx" onClick={() => setDlg(null)} aria-label="Close">✕</button></div>
        <ul className="wkeys phelp">{rows.map(([h, t]) => <li key={h}><b>{h}</b>{t}</li>)}</ul>
        {S.trainers.some(t => t.id === 't1') && <p className="muted">Sam and Alex are sample players. Edit or delete them.</p>}
      </div>
    </Dialog>
  );
}

function Credits() {
  const { dlg, setDlg } = useGame();
  return (
    <Dialog open={dlg === 'credits'} onClose={() => dlg === 'credits' && setDlg(null)} className="xdlg" labelledBy="cdt">
      <div className="xwrap">
        <div className="xhead"><h3 id="cdt">Credits</h3><button className="ghost mx" onClick={() => setDlg(null)} aria-label="Close">✕</button></div>
        <div className="cnote">
          <div className="cstart" aria-hidden="true">{[152, 155, 158].map(id => <img key={id} src={spr(id)} alt="" />)}</div>
          <p className="chi">Hello, trainers!</p>
          <p>Johto is where my own Pokémon journey started, so it felt right to start this one there too.</p>
          <p>This whole game exists because of <b>DeliciousJames</b>. I&apos;ve been watching their videos for years and I love pretty much everything they make: the D&amp;D campaigns, the murder mysteries and, most of all, the Pokémon board games. Every time I watched one, I wanted to play it with my own friends.</p>
          <p>I&apos;ve always loved board games, but tracking parties, BP, items and events on paper gets in the way of the fun. So I built this to do the bookkeeping for us, and we can just spin, battle and argue over who gets the Rare Candy.</p>
          <p className="csoon"><span>Coming soon</span>More regions are on the way.</p>
        </div>
        <h4>Thank you</h4>
        <ul className="cthx">
          <li><b>DeliciousJames</b><span>The biggest inspiration by far. Peter and Shannon&apos;s Pokémon board game videos, with battle points, spin wheels and chaotic events, are the heart of this game. If you haven&apos;t seen them, go watch a few first.</span><a href="https://www.youtube.com/@DeliciousJames" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></li>
          <li><b>Pokémon Tabletop United</b><span>For showing that Pokémon adventures work just as well around a table with friends.</span></li>
          <li><b>PokéAPI and Pokémon Showdown</b><span>For the sprites and the Johto encounter data that bring the map and wheels to life.</span></li>
          <li><b>partywhale</b><span>For the type icons on every type label, shared under the MIT License.</span></li>
        </ul>
        <p className="muted cfine">Pokémon and all related names and sprites are © Nintendo, Creatures Inc., GAME FREAK inc. and The Pokémon Company. This is a non-commercial fan project, not affiliated with or endorsed by them.</p>
        <hr className="csep" />
        <p className="cmade">Made with <span role="img" aria-label="sleep">💤</span> and <span role="img" aria-label="tea">🍵</span> by <a href="#" onClick={e => e.preventDefault()}>◗Qitzu◖</a></p>
      </div>
    </Dialog>
  );
}

/** The Champion, everyone before them, and crowning by hand for tables that played the fights themselves. */
function Champion() {
  const { S, dlg, setDlg, crown, setState, toast, setAsk } = useGame();
  const h = S.state.hof || [], c = h.at(-1), prev = h.slice(0, -1).reverse(), [who, setWho] = useState('');
  const pick = S.trainers.find(t => t.id === who) ? who : S.trainers[0]?.id || '', team = ids => (ids || []).filter(id => SPR_HAS(id));
  return (
    <Dialog open={dlg === 'champ'} onClose={() => dlg === 'champ' && setDlg(null)} className="xdlg" labelledBy="cht">
      <div className="xwrap">
      <div className="chero"><button className="ghost mx" onClick={() => setDlg(null)} aria-label="Close">✕</button><div className="ctr" id="cht">Hall of Fame</div>
        {c ? <><div className="cname"><span className="cdot" style={{ '--c': c.col }}></span>{c.name}</div><div>Defeated Champion Lance at the Indigo Plateau · {dstr(c.at)}</div>
          {c.team?.length > 0 && <div className="cteam">{team(c.team).map((id, i) => <img key={i} src={spr(id)} alt={DEXI[id]?.n || ''} title={DEXI[id]?.n || ''} />)}</div>}</>
          : <><div className="cnone">No Champion yet</div><div>Earn all 8 badges, then beat the Elite Four and Lance to take the title.</div></>}</div>
      {prev.length > 0 && <><h4>Past Champions</h4><div className="hof">{prev.map((x, i) => (
        <div key={i} className="hofr"><span className="cdot" style={{ '--c': x.col }}></span><b>{x.name}</b>{team(x.team).map((id, j) => <img key={j} src={spr(id)} alt="" />)}<time>{dstr(x.at)}</time></div>))}</div></>}
      <details className="hofed"><summary>Edit the Hall of Fame</summary><div>
          {S.trainers.length ? <><p className="muted">Played the fights yourselves? Crown the winner here.</p><div className="crown"><select aria-label="Player to crown" value={pick} onChange={ev => setWho(ev.target.value)}>{S.trainers.map(t => <option key={t.id} value={t.id}>{pn(t)}</option>)}</select><button className="crownB" onClick={() => crown(pick)}><svg className="tro" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9.5 17h5" /></g></svg>Crown Champion</button></div></>
            : <p className="muted">Add players on the Party page to crown a Champion.</p>}
          {h.length > 0 && <button className="ghost sm" onClick={() => setAsk({ title: 'Clear the Hall of Fame?', body: 'This clears the Champion and Hall of Fame for everyone at the table.', yes: 'Clear', onYes: () => { setState({ hof: [] }); toast('Hall of Fame cleared'); } })}>Clear Hall of Fame</button>}
        </div></details>
      </div>
    </Dialog>
  );
}

function Share() {
  const { dlg, setDlg } = useGame();
  const url = typeof location !== 'undefined' ? location.origin + (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/' : '';
  return (
    <Dialog open={dlg === 'share'} onClose={() => dlg === 'share' && setDlg(null)}>
      <form onSubmit={ev => { ev.preventDefault(); setDlg(null); }}>
        <h3 style={{ fontSize: 22 }}>Share this page</h3><p className="muted" style={{ margin: 0 }}>Copy the link below.</p>
        <input readOnly aria-label="Page link" value={url} onFocus={ev => ev.target.select()} autoFocus />
        <div className="row"><button className="red">Done</button></div>
      </form>
    </Dialog>
  );
}

function TrainerEdit() {
  const { S, edit, setEdit, put, col, loc, go, toast } = useGame();
  const isNew = edit === 'new';
  const [f, setF] = useState(null);
  useEffect(() => {
    if (!edit) { setF(null); return; }
    const t = isNew ? { id: uid(), player: '', color: COLS[S.trainers.length % COLS.length][0], loc: S.trainers[0] ? loc(S.trainers[0]) : (S.state.loc || 'newbark'), badges: [0, 0, 0, 0, 0, 0, 0, 0], team: [], bag: [] } : edit;
    const ix = S.trainers.findIndex(x => x.id === t.id);
    setF({ t, player: isNew ? '' : pn(t), color: col(t, ix < 0 ? S.trainers.length : ix), loc: loc(t) });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit]);
  const save = ev => { ev.preventDefault(); const t = { ...f.t, player: f.player.trim() || 'Player', color: f.color, loc: f.loc }; delete t.name; t.team = t.team || []; t.bag = t.bag || []; const first = isNew && !S.trainers.length; put('trainers', t); setEdit(null);
    // The very first player goes straight to their card to pick a starter.
    if (first) { go('/party/'); toast(`Welcome, ${pn(t)}! Now add a starter Pokémon.`); } };
  return (
    <Dialog open={!!edit && !!f} onClose={() => setEdit(null)}>
      {f && <form onSubmit={save}>
        <h3 style={{ fontSize: 24 }}>{isNew ? 'New player' : 'Edit player'}</h3>
        <label>Player name<input required maxLength={24} value={f.player} onChange={ev => setF({ ...f, player: ev.target.value })} autoFocus /></label>
        <div className="form3" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
          <label>Colour<select value={f.color} onChange={ev => setF({ ...f, color: ev.target.value })}>{COLS.map(([h, nm]) => <option key={h} value={h}>{nm}</option>)}</select></label>
          <label>Location<select value={f.loc} onChange={ev => setF({ ...f, loc: ev.target.value })}>{P.map(p => <option key={p.id} value={p.id}>{p.n}</option>)}</select></label>
        </div>
        {isNew && <p className="muted" style={{ margin: 0 }}>Add Pokémon from the player&apos;s card after saving.</p>}
        <div className="row"><button className="red">Save player</button><button type="button" className="ghost" onClick={() => setEdit(null)}>Cancel</button></div>
      </form>}
    </Dialog>
  );
}

function ItemPick() {
  const { S, itemFor, setItemFor, addItem } = useGame();
  const t = S.trainers.find(x => x.id === itemFor), items = wheelItems(S);
  return (
    <Dialog open={!!t} onClose={() => setItemFor(null)}>
      {t && <div style={{ display: 'grid', gap: 12, padding: 20 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ fontSize: 22 }}>Add an item to {pn(t)}&apos;s bag</h3><button className="ghost sm" onClick={() => setItemFor(null)}>Close</button></div>
        <p className="muted" style={{ margin: 0 }}>Players can only carry items from the Item wheel.</p>
        <div className="igrid" id="igrid">{items.length ? items.map(i => <button key={i.s} type="button" className="ib" onClick={() => { addItem(t.id, i.s); setItemFor(null); }}><img src={ico(i.s)} alt="" />{i.n}</button>) : <p className="muted">The Item wheel has no items yet.</p>}</div>
      </div>}
    </Dialog>
  );
}

const PER = 18;
function MonPick() {
  const { S, monFor, setMonFor, put, tcopy, toast } = useGame();
  const t = monFor && S.trainers.find(x => x.id === monFor.tid), m = t && monFor.i >= 0 ? t.team[monFor.i] : null;
  const [q, setQ] = useState(''), [pg, setPg] = useState(0), [id, setId] = useState(null), [bp, setBp] = useState(5);
  useEffect(() => {
    if (!monFor) return;
    const d = m && monOf(m);
    setQ(''); setId(d ? d.id : null); setBp(m ? clampBP(m.bp) : 5); setPg(d ? Math.floor(DEX.indexOf(d) / PER) : 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monFor]);
  if (!t) return <Dialog open={false} />;
  const ql = q.trim().toLowerCase(), qn = +ql.replace('#', '');
  const list = DEX.filter(d => !ql || d.n.toLowerCase().includes(ql) || (qn && d.no === qn) || d.t.some(x => x.toLowerCase() === ql));
  const pages = Math.max(1, Math.ceil(list.length / PER)), p = Math.min(Math.max(0, pg), pages - 1), a = p * PER, rows = list.slice(a, a + PER), d = DEXI[id];
  const close = () => setMonFor(null);
  const ok = () => {
    if (!d) return; const x = tcopy(t.id); x.team = (x.team || []).slice(0, 3);
    const o = { id: d.id, sp: d.n, bp };
    if (monFor.i >= 0) { if (x.team[monFor.i]?.lead) o.lead = 1; x.team[monFor.i] = o; }
    else { if (slotsUsed(x) >= 3) { toast('That party is full (3 slots, eggs included)'); return; } if (!x.team.length) o.lead = 1; x.team.push(o); }
    put('trainers', x); close();
  };
  const remove = () => { const o = tcopy(t.id), x = tcopy(t.id), r = x.team.splice(monFor.i, 1)[0]; put('trainers', x); close(); toast('Removed ' + (monOf(r)?.n || r.sp), ['trainers', o]); };
  return (
    <Dialog open onClose={close} className="mdlg" labelledBy="mt">
      <div className="mwrap">
        <div className="mhead"><h3 id="mt">{(m ? 'Change Pokémon' : 'Add a Pokémon') + ' for ' + pn(t)}</h3><button className="ghost mx" onClick={close} aria-label="Close">✕</button></div>
        <div className="mbody">
          <input id="mq" type="search" placeholder="Search by name, number or type" aria-label="Search Pokémon" value={q} onChange={ev => { setQ(ev.target.value); setPg(0); }} />
          <div className="mgrid" id="mgrid">
            {rows.length ? rows.map(x => <button key={x.id} type="button" className={'mb' + (x.id === id ? ' on' : '')} aria-pressed={x.id === id} onClick={() => setId(x.id)}>
              <span className="num">{dexNo(x)}</span><img src={spr(x.id)} alt="" /><FitName n={x.n} /><span className="mty"><Tags d={x} /></span></button>)
              : <p className="muted" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px 0' }}>No Pokémon matches.</p>}
          </div>
          <div className="mpager"><span className="muted" id="mcount">{list.length ? `${a + 1}–${a + rows.length} of ${list.length}` : ''}</span>
            <div className="pg"><button className="ghost sm" aria-label="Previous page" disabled={p <= 0} onClick={() => setPg(p - 1)}>‹ Prev</button><span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{p + 1} / {pages}</span><button className="ghost sm" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPg(p + 1)}>Next ›</button></div></div>
        </div>
        <div className="mfoot">
          <div className="msel" id="msel">{d ? <><img src={spr(d.id)} alt="" /><div style={{ minWidth: 0 }}><b>{d.n}</b> <span className="muted">{dexNo(d)}</span><div className="mty" style={{ justifyContent: 'start', marginTop: 4 }}><Tags d={d} /></div></div></> : <span className="muted">Pick a Pokémon above.</span>}</div>
          <div className="mbp"><span>BP</span><button className="sm" aria-label="Lower BP" onClick={() => setBp(clampBP(bp - 0.5))}>−</button><b>{fmtBP(bp)}</b><button className="sm" aria-label="Raise BP" onClick={() => setBp(clampBP(bp + 0.5))}>+</button></div>
          <div className="mact">{m && <button className="ghost" onClick={remove}>Remove</button>}<button className="red" disabled={!d} onClick={ok}>{m ? 'Save' : 'Add Pokémon'}</button></div>
        </div>
      </div>
    </Dialog>
  );
}

export default function Dialogs() {
  const { party } = useGame();
  return <><Hello /><Ask /><Welcome /><Battles /><PartyHelp /><Credits /><Champion /><Confetti run={party} /><Share /><TrainerEdit /><ItemPick /><MonPick /></>;
}
