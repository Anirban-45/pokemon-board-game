'use client';
// All modal dialogs, shown with the native <dialog> element.
import { useEffect, useRef, useState } from 'react';
import { DEX, P } from '@/lib/data';
import { LOGO } from '@/lib/data';
import { DEXI, SPR_HAS, spr, ico, pn, monOf, clampBP, fmtBP, wheelItems, COLS, dstr, uid, slotsUsed } from '@/lib/game';
import { useGame } from './GameProvider';
import { Tags } from './PlaceDetails';

function Dialog({ open, onClose, className, labelledBy, children }) {
  const r = useRef(null);
  useEffect(() => { const d = r.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={r} className={className} aria-labelledby={labelledBy} onClose={onClose}>{open ? children : null}</dialog>;
}

function Welcome() {
  const { dlg, setDlg } = useGame();
  const close = to => { try { localStorage.setItem('pbg.seen', '1'); } catch {} setDlg(to || null); };
  return (
    <Dialog open={dlg === 'welcome'} onClose={() => dlg === 'welcome' && close()} className="xdlg" labelledBy="wdt">
      <div className="xwrap">
        <div className="whero"><img src={LOGO} alt="" /><div><small>Welcome to</small><h3 id="wdt">Pokémon Board Game</h3></div></div>
        <p className="wlead">A companion board for playing Pokémon as a tabletop adventure with friends. Travel across Johto together, catch Pokémon, spin your luck and battle your way to the Pokémon League.</p>
        <ol className="wsteps">
          <li><b>Region map</b><span>Move each player around Johto. Tap a place to see who is there, its Gym Leader or wild Pokémon, and open its wheel.</span></li>
          <li><b>Party</b><span>Add a player for everyone at the table. Each player carries up to 3 Pokémon with Battle Points (BP), 6 items and their badges.</span></li>
          <li><b>Wheels</b><span>Spin for wild Pokémon, items, events and places. Fights are a wheel too: the higher your BP, the bigger your slice.</span></li>
          <li><b>Dice</b><span>Roll one or two six-sided dice and keep your table&apos;s house rules close at hand.</span></li>
        </ol>
        <h4>Map key</h4>
        <div className="legend wkey"><span style={{ '--c': '#ef5a5f' }}>Gym town</span><span style={{ '--c': '#4a9ee8' }}>Town</span><span style={{ '--c': '#4fbf5a' }}>Pokémon League</span><span className="dm">Landmark or route</span></div>
        <p className="wgoal"><b>Goal:</b> earn all 8 badges, beat the Elite Four and Lance, and be crowned Champion.</p>
        <div className="xact"><button className="ghost" onClick={() => close('credits')}>Credits</button><button className="red" onClick={() => close()}>Let&apos;s play</button></div>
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
        <p>I wanted a simple way to play Pokémon as a board game with friends: less bookkeeping than a full role-playing game, but still full of catching, battling and lucky (or unlucky) spins. This board keeps the map, parties and wheels in one place so the table can just play.</p>
        <h4>Inspired by</h4>
        <ul className="clist">
          <li><b>Delicious James</b><span>His YouTube videos turning Pokémon into homemade tabletop and board games, with battle points, spin wheels and chaotic events, are what got this started.</span></li>
          <li><b>Pokémon Master Trainer</b><span>The classic Pokémon board game, for the idea of colour-coded encounter tiers.</span></li>
          <li><b>PokéAPI</b><span>Pokémon and item sprites, plus the Johto encounter data used for the wheels.</span></li>
          <li><b>Google Fonts</b><span>Dela Gothic One, M PLUS 2 and Urbanist.</span></li>
        </ul>
        <p className="muted cfine">Pokémon and all related names and sprites are © Nintendo, Creatures Inc., GAME FREAK inc. and The Pokémon Company. This is a non-commercial fan project, not affiliated with or endorsed by them.</p>
      </div>
    </Dialog>
  );
}

function Champion() {
  const { S, dlg, setDlg, crown, setState, toast } = useGame();
  const h = S.state.hof || [], c = h[h.length - 1], prev = h.slice(0, -1).reverse();
  const [who, setWho] = useState('');
  const pick = S.trainers.find(t => t.id === who) ? who : S.trainers[0]?.id || '';
  const team = ids => (ids || []).filter(id => SPR_HAS(id));
  return (
    <Dialog open={dlg === 'champ'} onClose={() => dlg === 'champ' && setDlg(null)} className="xdlg" labelledBy="cht">
      <div className="xwrap">
        <div className="chero"><button className="ghost mx" onClick={() => setDlg(null)} aria-label="Close">✕</button>
          <div className="ctr" id="cht">Pokémon League Champion</div>
          {c ? <>
            <div className="cname"><span className="cdot" style={{ '--c': c.col }}></span>{c.name}</div>
            <div>Defeated Champion Lance at the Indigo Plateau · {dstr(c.at)}</div>
            {c.team?.length > 0 && <div className="cteam">{team(c.team).map(id => <img key={id} src={spr(id)} alt={DEXI[id]?.n || ''} title={DEXI[id]?.n || ''} />)}</div>}
          </> : <><div className="cnone">No Champion yet</div><div>Beat the Elite Four and Lance at the Indigo Plateau to take the title.</div></>}
        </div>
        {prev.length > 0 && <><h4>Hall of Fame</h4><div className="hof">{prev.map((x, i) => (
          <div key={i} className="hofr"><span className="cdot" style={{ '--c': x.col }}></span><b>{x.name}</b>{team(x.team).map(id => <img key={id} src={spr(id)} alt="" />)}<time>{dstr(x.at)}</time></div>))}</div></>}
        <h4>{c ? 'New Champion' : 'Crown a Champion'}</h4>
        {S.trainers.length ? <div className="crown"><select aria-label="Player to crown" value={pick} onChange={ev => setWho(ev.target.value)}>{S.trainers.map(t => <option key={t.id} value={t.id}>{pn(t)}</option>)}</select><button className="crownB" onClick={() => crown(pick)}>👑 Crown Champion</button></div>
          : <p className="muted">Add players on the Party page to crown a Champion.</p>}
        {h.length > 0 && <div className="xact"><button className="ghost sm" onClick={() => { if (!confirm('Clear the Champion and Hall of Fame for everyone at the table?')) return; setState({ hof: [] }); toast('Hall of Fame cleared'); }}>Clear Hall of Fame</button></div>}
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
  const { S, edit, setEdit, put, col, loc } = useGame();
  const isNew = edit === 'new';
  const [f, setF] = useState(null);
  useEffect(() => {
    if (!edit) { setF(null); return; }
    const t = isNew ? { id: uid(), player: '', color: COLS[S.trainers.length % COLS.length][0], loc: S.trainers[0] ? loc(S.trainers[0]) : (S.state.loc || 'newbark'), badges: [0, 0, 0, 0, 0, 0, 0, 0], team: [], bag: [] } : edit;
    const ix = S.trainers.findIndex(x => x.id === t.id);
    setF({ t, player: isNew ? '' : pn(t), color: col(t, ix < 0 ? S.trainers.length : ix), loc: loc(t) });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit]);
  const save = ev => { ev.preventDefault(); const t = { ...f.t, player: f.player.trim() || 'Player', color: f.color, loc: f.loc }; delete t.name; t.team = t.team || []; t.bag = t.bag || []; put('trainers', t); setEdit(null); };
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
  const ql = q.trim().toLowerCase(), qn = +ql;
  const list = DEX.filter(d => !ql || d.n.toLowerCase().includes(ql) || (qn && d.id === qn) || d.t.some(x => x.toLowerCase() === ql));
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
              <span className="num">#{x.id}</span><img src={spr(x.id)} alt="" /><b>{x.n}</b><span className="mty"><Tags d={x} /></span></button>)
              : <p className="muted" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px 0' }}>No Pokémon matches.</p>}
          </div>
          <div className="mpager"><span className="muted" id="mcount">{list.length ? `${a + 1}–${a + rows.length} of ${list.length}` : ''}</span>
            <div className="pg"><button className="ghost sm" aria-label="Previous page" disabled={p <= 0} onClick={() => setPg(p - 1)}>‹ Prev</button><span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{p + 1} / {pages}</span><button className="ghost sm" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPg(p + 1)}>Next ›</button></div></div>
        </div>
        <div className="mfoot">
          <div className="msel" id="msel">{d ? <><img src={spr(d.id)} alt="" /><div style={{ minWidth: 0 }}><b>{d.n}</b> <span className="muted">#{d.id}</span><div className="mty" style={{ justifyContent: 'start', marginTop: 4 }}><Tags d={d} /></div></div></> : <span className="muted">Pick a Pokémon above.</span>}</div>
          <div className="mbp"><span>BP</span><button className="sm" aria-label="Lower BP" onClick={() => setBp(clampBP(bp - 0.5))}>−</button><b>{fmtBP(bp)}</b><button className="sm" aria-label="Raise BP" onClick={() => setBp(clampBP(bp + 0.5))}>+</button></div>
          <div className="mact">{m && <button className="ghost" onClick={remove}>Remove</button>}<button className="red" disabled={!d} onClick={ok}>{m ? 'Save' : 'Add Pokémon'}</button></div>
        </div>
      </div>
    </Dialog>
  );
}

export default function Dialogs() {
  return <><Welcome /><Credits /><Champion /><Share /><TrainerEdit /><ItemPick /><MonPick /></>;
}
