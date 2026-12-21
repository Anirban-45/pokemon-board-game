'use client';
// Wheels page: Event, Fight, Location, Item, Egg and wild-encounter wheels with results and an editor.
import { useEffect, useMemo, useRef, useState } from 'react';
import { P, WPRE, ENT, ICOL, ITXT, WCOL, EGGCOL, EGGPAL } from '@/lib/data';
import {
  PI, DIA, DEXI, DEXN, abName, ITN, LEGS, spr, ico, sprN, pE, wEntries, onSpace, tierOf, canFightWild, pct, fmtBP, pn, myMons, oppList,
  entKeys, entIc, entName, ents, readyEgg, slotsUsed, reduceM, RADIO_W, isRadio, METEOR, TRADE_W, tradeTs, colOf, isAllOut, isSq, FRONTIER,
} from '@/lib/game';
import { useGame } from './GameProvider';
import { EVDESC, EVINFO } from '@/lib/info';

const CHIPS = [['event', 'Event'], ['fight', 'Fight'], ['loc', 'Location'], ['item', 'Item'], [TRADE_W, 'Trade']];

/** Works out the fight wheel's two sides from the shared fight state. */
function useFight() {
  const { S, F, mover } = useGame();
  const ms = myMons(S);
  let me = ms.find(v => v.k === F.my);
  if (!me) { const mt = S.trainers.find(t => t.id === mover); me = ms.find(v => mt && v.t === mt && v.m.lead) || ms.find(v => mt && v.t === mt) || ms[0] || null; }
  // Opponent: another player's Pokémon ('P:' + its key), a gym leader, or a custom/wild BP. The Elite Four have their own page.
  const pm = F.oppK?.startsWith('P:') && ms.find(v => 'P:' + v.k === F.oppK);
  const o = pm ? { k: F.oppK, l: pn(pm.t) + ' · ' + (DEXI[pm.m.id]?.n || ''), who: pn(pm.t), n: DEXI[pm.m.id]?.n || '', bp: pm.m.bp } : oppList(isAllOut(S)).find(x => x.k === F.oppK);
  const op = o || (F.opp != null ? { k: 'c', l: F.oppName || 'Opponent', who: F.oppWho || (F.oppName ? 'Wild' : 'Custom'), n: F.oppName, bp: F.opp } : null);
  return { ms, me, op };
}

/** Deals each rarity out evenly around the wheel, so neighbours differ as much as possible. Keeps every chance as it is. */
function spreadTiers(its) {
  const by = new Map();
  its.forEach((o, i) => { o.i0 = i; const k = tierOf(o)?.n || ''; by.set(k, [...(by.get(k) || []), o]); });
  const out = Array(its.length).fill(null);
  [...by.values()].sort((a, b) => b.length - a.length).forEach(g => {
    const free = out.flatMap((x, i) => x ? [] : [i]);
    g.forEach((o, j) => { o.shade = j % 2; out[free[Math.floor(j * free.length / g.length)]] = o; });
  });
  return out;
}

function useItems() {
  const { S, curW, F, noRoutes } = useGame();
  const { me, op } = useFight();
  if (curW === 'fight') {
    if (!me || !op) return [];
    const mn = DEXI[me.m.id]?.n || '', mb = +me.m.bp * (F.x2 ? 2 : 1), ob = +op.bp * (F.ox2 ? 2 : 1);
    // Slices show only who is fighting; the result card still shows the Pokémon.
    const oWho = op.who === 'Wild' ? 'Wild ' + op.n : op.who === 'Custom' ? 'Opponent' : op.who || 'Opponent';
    return [{ n: pn(me.t) + ' · ' + mn, lab: pn(me.t), bp: mb, w: mb, ew: mb, ic: '', noic: 1, rpic: spr(me.m.id), col: '#e2a613', side: 'me' },
      { n: op.l, lab: oWho, bp: ob, w: ob, ew: ob, ic: '', noic: 1, rpic: sprN(op.n), col: '#8d97ab', side: 'opp' }];
  }
  // Trade wheel follows the player list, so a new player shows up on it right away.
  if (curW === TRADE_W) { const ts = tradeTs(S), n = ts.length; return ts.map((t, i) => ({ n: pn(t), w: 1, ew: 1, bp: null, tid: t.id, col: colOf(S, t, i % S.trainers.length), a0: i * 360 / n, sp: 360 / n })); }
  let its = wEntries(S, curW).map(pE).map(o => ({ ...o, ew: o.w }));
  if (curW === 'loc' && noRoutes) its = its.filter(o => { const p = P.find(z => z.n === o.n); return !p || isSq(p); }); // diamond spaces are everything that isn't a town, gym or the League
  if (curW.startsWith('enc-')) its = spreadTiers(its);
  const n = its.length, tot = its.reduce((a, o) => a + o.ew, 0); let acc = 0;
  its.forEach((o, i) => { o.a0 = acc; o.sp = o.ew / tot * 360; acc += o.sp; const tr = tierOf(o); o.col = ICOL[o.n.toLowerCase()] || (curW === 'egg' && tr?.n !== 'Legendary' ? EGGCOL[o.n.toLowerCase()] || EGGPAL[i % EGGPAL.length] : tr ? tr.c[o.shade ?? i % 2] : WCOL[(i + (n > 1 && i === n - 1 && n % WCOL.length === 1 ? 1 : 0)) % WCOL.length]); });
  return its;
}

function TurnStrip() {
  const { S, nextTurn, prevTurn, setState } = useGame();
  const t = +S.state.turn || 1, ev = S.state.ev || '';
  return (
    <div className="card tstrip" role="group" aria-label="Turn and event" style={{ '--ev': (ev && ICOL[ev.toLowerCase()]) || 'var(--line)' }}>
      <div className="ts-turn"><small>Turn</small><div className="tseg"><button aria-label="Previous turn" disabled={t <= 1} onClick={prevTurn}>‹</button><b id="turnN2">{t}</b><button aria-label="Next turn" onClick={nextTurn}>›</button></div></div>
      <div className="ts-ev"><small>Current event</small>
        <b id="evN2" className={ev ? '' : 'none'}>{ev || 'No event yet'}</b>
        <span className="ts-evd" title={ev ? EVINFO[ev.toLowerCase()] : undefined}>{ev ? EVINFO[ev.toLowerCase()] || '' : 'Spin the Event wheel to start the turn.'}</span>
      </div>
      {ev && <button className="evx" aria-label="Clear event" title="Clear event" onClick={() => setState({ ev: '' })}>✕</button>}
    </div>
  );
}

function FightSetup({ its }) {
  const { S, F, setF, setOppKey } = useGame();
  const { ms, me, op } = useFight();
  const ol = oppList(isAllOut(S)), gs = [...new Set(ol.map(o => o.g))];
  const win = its.length ? Math.round(its[0].ew / (its[0].ew + its[1].ew) * 100) : null;
  return (
    <div className="wmod" id="wmod">
      <div className="vs">
        <div className="vside" style={{ '--c': '#e2a613' }}><div className="vtag">{me ? pn(me.t) : 'You'}</div>
          <select id="fmy" aria-label="Your Pokémon" value={me?.k || ''} onChange={ev => setF(f => ({ ...f, my: ev.target.value }))}>
            {ms.length ? S.trainers.map(t => { const xs = ms.filter(x => x.t === t); return xs.length ? <optgroup key={t.id} label={pn(t)}>{xs.map(x => <option key={x.k} value={x.k}>{DEXI[x.m.id]?.n || ''} (BP {fmtBP(x.m.bp)})</option>)}</optgroup> : null; }) : <option value="">No healthy Pokémon</option>}
          </select>
          <button className="x2b" aria-pressed={!!F.x2} onClick={() => setF(f => ({ ...f, x2: f.x2 ? 0 : 1 }))}>×2 type advantage</button></div>
        <div className="vmid"><div className="vsb">VS</div>{win != null && <><div className="vpct">{win}%</div><div className="muted">to win</div></>}</div>
        <div className="vside" style={{ '--c': '#8d97ab' }}><div className="vtag">{op?.who || 'Opponent'}</div>
          <div className={'vsel' + (F.oppK === 'c' ? ' wbp' : '')}><select id="fopp" aria-label="Opponent" value={F.oppK} onChange={ev => { const v = ev.target.value; if (v === 'c') setF(f => ({ ...f, oppK: 'c' })); else setOppKey(v); }}>
            <option value="c">{F.oppName ? (F.oppWho || 'Wild') + ' · ' + F.oppName : 'Custom BP'}</option>
            {S.trainers.map(t => { const xs = ms.filter(x => x.t === t); return xs.length ? <optgroup key={'p' + t.id} label={'Player · ' + pn(t)}>{xs.map(x => <option key={x.k} value={'P:' + x.k} disabled={me?.k === x.k}>{DEXI[x.m.id]?.n || ''} (BP {fmtBP(x.m.bp)})</option>)}</optgroup> : null; })}
            {gs.map(gn => <optgroup key={gn} label={gn}>{ol.filter(o => o.g === gn).map(o => <option key={o.k} value={o.k}>{o.l} (BP {fmtBP(o.bp)})</option>)}</optgroup>)}
          </select>
          {F.oppK === 'c' && <label className="vbpin" aria-label="Opponent BP"><input id="fbp" type="number" min="0" max="15" step="0.5" defaultValue={F.opp ?? ''} key={F.oppName + ':' + F.opp} placeholder="BP"
            onChange={ev => { const v = parseFloat(ev.target.value); setF(f => ({ ...f, opp: isNaN(v) ? null : Math.max(0, Math.min(15, Math.round(v * 2) / 2)), oppK: 'c' })); }} /></label>}</div>
          <button className="x2b" aria-pressed={!!F.ox2} onClick={() => setF(f => ({ ...f, ox2: f.ox2 ? 0 : 1 }))}>×2 type advantage</button></div>
      </div>
      {win == null && <div className="muted" style={{ textAlign: 'center', fontSize: 14 }}>Pick your Pokémon and an opponent. Each side gets a slice the size of its BP.</div>}
    </div>
  );
}

function Wheel({ its, rot, quick, spinning }) {
  const { curW } = useGame();
  const { me } = useFight();
  const n = its.length;
  if (!n) return (
    <g id="wheel"><circle r="100" fill="var(--panel)" stroke="var(--ink)" strokeWidth="4" /><circle r="74" fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="6 6" /><circle r="36" fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="4 5" /><text textAnchor="middle" y="-50" fontSize="10" fill="var(--mute)">{curW === 'fight' ? (me ? 'Enter the opponent BP' : 'Pick your Pokémon') : curW === TRADE_W ? 'Add players first' : 'No entries yet'}</text></g>
  );
  if (curW === 'fight') { let acc = 0; const tot = its[0].ew + its[1].ew; its.forEach(o => { o.a0 = acc; o.sp = o.ew / tot * 360; acc += o.sp; }); }
  const fs = n <= 8 ? 9 : n <= 14 ? 7.5 : 6.5, pt = a => [Math.sin(a * Math.PI / 180) * 100, -Math.cos(a * Math.PI / 180) * 100];
  return (
    <g id="wheel" style={{ transform: `rotate(${rot}deg)`, transitionDuration: !spinning ? '0s' : quick ? '1.3s' : undefined }}>
      {its.map((o, i) => {
        const [x0, y0] = pt(o.a0), [x1, y1] = pt(o.a0 + o.sp), mid = o.a0 + o.sp / 2, dx = DEXN[o.n.toLowerCase()], it = ITN[o.n.toLowerCase()];
        const ic = o.noic ? '' : o.ic || (dx ? spr(dx.id) : it ? ico(it.s) : ''), big = o.sp >= 17, L0 = o.lab || abName(o.n), lab = L0.length > 16 ? L0.slice(0, 15) + '…' : L0;
        let fz = o.sp < 12 ? 5.5 : n === 2 ? 11 : fs; const sic = ic && big;
        if (sic) { const mx = 44 / (lab.length * 0.56); if (fz > mx) fz = Math.max(5.6, mx); }
        const LH = mid > 180;
        return (
          <g key={i}>
            {n === 1 ? <circle r="100" fill={o.col} /> : <path d={`M0 0L${x0} ${y0}A100 100 0 ${o.sp > 180 ? 1 : 0} 1 ${x1} ${y1}Z`} fill={o.col} stroke="#fff" strokeWidth={o.sp < 3 ? 0.4 : 1.5} />}
            {o.sp >= 8 && <g transform={`rotate(${mid})`}>
              {sic && <image href={ic} className={dx?.red ? 'redmon' : undefined} x="-9" y={n === 2 ? -62 : -44} width="18" height="18" />}
              <text transform={`translate(0 -92) rotate(${LH ? 90 : -90})`} textAnchor={LH ? 'start' : 'end'} dominantBaseline="middle" fontSize={fz} className="wl" style={ITXT[o.n.toLowerCase()] ? { fill: ITXT[o.n.toLowerCase()] } : undefined}>{lab}</text>
            </g>}
          </g>);
      })}
      <circle r="100" fill="none" stroke="var(--ink)" strokeWidth="4" /><circle r="13" fill="#1b1d33" /><circle r="5" fill="#fff" />
    </g>
  );
}

/** Short rules text for events that have no button on the result card. Edit freely. */
// Event descriptions live in lib/info.js so the wiki and the Battles & events list share them.

/** Pokémon pictured on plain event cards. */
const EVPIC = { 'moomoo festival': 241 };

const fateOpts = (its, skip) => its.map((o, i) => ({ o, i })).filter(({ o }, j, a) => !(skip && /choose your fate/i.test(o.n)) && a.findIndex(z => z.o.n === o.n) === j);

function Card({ pic, tint, title, meta, children }) {
  return <div className="rcard" style={{ '--t': tint }}><div className="rpic">{pic}</div><div className="rbody"><div className="rname">{title}</div>{meta && <div className="rmeta">{meta}</div>}</div>{children && <div className="racts">{children}</div>}</div>;
}

function Result({ spin }) {
  const g = useGame();
  const { S, res, setRes, curW, col, loc, sel, F, placeRandom, showPlace, walkTo, addItem, put, tcopy, toast, hatch, fightWith, needRoom } = g;
  const [used, setUsed] = useState({});
  useEffect(() => setUsed({}), [res]);
  if (!res) return null;
  if (res === 'spinning') return <span className="muted">Spinning…</span>;
  const o = res.o, ts = S.trainers;
  const btn = (t, i, extra) => ({ className: 'sm', style: { background: col(t, i), borderColor: col(t, i) }, ...extra });

  // Event entities (egg, beasts, Silver, Team Rocket…)
  if (res.w === 'event' && entKeys(o.n)) {
    const ks = entKeys(o.n), sp = res.spawn || [];
    // One picture per entity (Beast Mode shows all three beasts).
    const pic = <div className={'rpics n' + ks.length}>{ks.map(k => <img key={k} src={entIc({ k })} alt={entName({ k })} title={entName({ k })} className={k === 'egg' ? 'pix' : undefined} />)}</div>;
    const names = ks.map(k => ['egg', 'item', 'fire', 'sudo'].includes(k) ? 'a ' + entName({ k }).toLowerCase() : entName({ k })), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
    if (!sp.length) return (
      // Nothing is placed until the table presses the button.
      <Card pic={pic} tint={ENT[ks[0]].c} title={o.n} meta={<span className="muted">{list[0].toUpperCase() + list.slice(1)} will appear {ks.length > 1 ? 'at random places' : 'at a random place'} on the map.</span>}>
        <button className="sm" onClick={() => { const a = placeRandom(ks); setRes({ ...res, spawn: a }); toast(a.map(x => entName(x) + ' appeared at ' + PI[x.at].n).join(' · ')); }}>🎲 Place randomly on the map</button>
      </Card>);
    return (
      <Card pic={pic} tint={ENT[ks[0]].c} title={o.n}
        meta={<><span className="muted">On the map: </span>{sp.map((x, i) => <span key={x.id}>{i ? ' · ' : ''}<b>{entName(x)}</b> at {PI[x.at]?.n || ''}</span>)}</>}>
        <div className="rgive">{sp.map(x => <button key={x.id} className="sm showP" onClick={() => showPlace(x.at)}>📍 {PI[x.at]?.n || ''}</button>)}</div>
      </Card>
    );
  }
  if (res.w === 'event' && /choose your fate/i.test(o.n)) return <FatePick spin={spin} />;
  // Trade Time: handled at the table, the Trade wheel just picks players.
  if (res.w === 'event' && /trade time/i.test(o.n)) return (
    <Card pic={<span className="rq rsw"><svg viewBox="0 0 24 24" width="48" height="48" aria-hidden="true"><path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" /></svg></span>} tint="#3f8fe0" title={o.n} meta={<span className="muted">{ts.length ? 'Spin the Trade wheel to pick who trades. Every player is on it twice. Then drag the Pokémon between their cards on the Party page.' : 'Add players first: the Trade wheel is made from them.'}</span>}>
      <button className="sm" disabled={!ts.length} onClick={() => { g.setCurW(TRADE_W); setRes(null); }}>🔄 Open the Trade wheel</button>
    </Card>);
  if (res.w === TRADE_W) { const t = ts.find(z => z.id === o.tid); return (
    <Card pic={<span className="rq" style={{ background: o.col, color: '#fff' }}>{(o.n[0] || '?').toUpperCase()}</span>} tint={o.col} title={o.n} meta={<span className="muted">{t ? 'Picked for the trade. Handle it at the table.' : 'This player was removed.'}</span>} />); }
  // Meteor and Aerodactyl Abduction: roll a random pick, show it for a moment, then play it on the map.
  if (res.w === 'event' && /meteor|aerodactyl/i.test(o.n)) return <PickReveal key={res.k} o={o} kind={/meteor/i.test(o.n) ? 'meteor' : 'abduct'} />;
  if (o.side) {
    const fr = F.oppK === 'c' && F.oppWho === FRONTIER ? F.oppName : '', sv = F.oppK === 'c' && F.entId && F.oppWho === ENT.silver.n;
    const mine = o.side === 'me';
    return (
      <Card pic={o.rpic || o.ic ? <img src={o.rpic || o.ic} alt="" /> : null} tint={mine ? '#e2a613' : '#8d97ab'} title={`${mine ? o.n : o.lab || o.n} wins!`} meta={<span className="muted">{mine ? (fr ? `It evolves into ${fr}! Update it on the Party page.` : sv ? 'Silver is beaten and leaves the map.' : 'Your Pokémon takes this round.') : fr ? `${fr} wins. No evolution this time.` : 'The opponent takes this round.'}</span>} />
    );
  }
  const x = o.n, dx = DEXN[x.toLowerCase()], it = ITN[x.toLowerCase()], wild = res.w.startsWith('enc-') && o.bp != null, tr = tierOf(o), leg = dx && LEGS.has(dx.id);
  const pl = res.w === 'loc' && P.find(p => p.n === x);
  const kindN = { gym: 'Gym town', town: 'Town', elite: 'Pokémon League', route: 'Route', mark: 'Landmark' };
  const evPic = res.w === 'event' && EVPIC[x.toLowerCase()];
  const pic = evPic ? <img src={spr(evPic)} alt="" /> : pl ? <span className="rq">📍</span> : dx ? <img src={spr(dx.id)} alt="" className={dx.red ? 'redmon' : undefined} /> : it ? <img src={ico(it.s)} alt="" className="pix" /> : <span className="rq">!</span>;
  const evd = res.w === 'event' && EVDESC[x.toLowerCase()];
  const meta = evd ? <span className="muted">{evd}</span> : pl ? <span className="chip" style={{ background: ({ gym: '#ef5a5f', town: '#3f8fe0', elite: '#4fae5a', route: '#d9a21c', mark: '#8a5cd6' })[pl.k] || '#5d6078' }}>{kindN[pl.k] || 'Place'}</span>
    : <>{o.bp != null && <span className="lbp">BP {fmtBP(o.bp)}</span>}{tr && <span className="chip" style={{ background: tr.c[0], color: leg ? '#1b1d33' : undefined }}>{tr.n}</span>}{it && <span className="chip" style={{ background: '#5d6078' }}>Item</span>}</>;
  let acts = null;
  if (pl && ts.length) acts = (
    <div className="rgive"><span className="muted">Send</span>
      {ts.map((t, i) => <button key={t.id} {...btn(t, i)} disabled={loc(t) === pl.id || used[t.id]} title={loc(t) === pl.id ? 'Already here' : undefined} onClick={() => { walkTo(t, pl.id); setUsed(u => ({ ...u, [t.id]: 1 })); toast(`${pn(t)} moved to ${pl.n}`); }}>{pn(t)}</button>)}
      {ts.length > 1 && <button className="ghost sm" disabled={used.all} onClick={() => { ts.forEach(t => { if (loc(t) !== pl.id) walkTo(t, pl.id); }); setUsed({ all: 1, ...Object.fromEntries(ts.map(t => [t.id, 1])) }); toast(`Everyone moved to ${pl.n}`); }}>Everyone</button>}
    </div>);
  else if (res.w === 'egg' && dx && ts.length) acts = (
    <div className="rgive"><span className="muted">Hatch for</span>
      {ts.map((t, i) => { const no = readyEgg(t) < 0 ? 'No egg ready to hatch' : ''; return (
        <button key={t.id} {...btn(t, i)} disabled={!!no || used.done} title={no || undefined} onClick={() => { if (hatch(t.id, dx, o.bp)) setUsed({ done: 1 }); }}>{pn(t)}</button>); })}
    </div>);
  else if (wild && dx) acts = <>
    {canFightWild(o) ? <button className="sm" onClick={() => fightWith(x, o.bp)}>⚔ Fight it</button>
      : <p className="muted rnote">Only Rare Pokémon and above can be fought. Catch it for free or let it go.</p>}
    {ts.length > 0 && <div className="rgive"><span className="muted">Give to</span>{ts.map((t, i) => { const full = slotsUsed(t) >= 3; return (
      <button key={t.id} {...btn(t, i)} disabled={used.done} title={full ? 'Party is full: release a Pokémon to make room' : undefined}
        onClick={() => { const m = { id: dx.id, sp: dx.n, bp: o.bp }; setUsed({ done: 1 });
          if (full) { needRoom({ tid: t.id, label: dx.n, img: spr(dx.id), add: y => { y.team = (y.team || []).concat(m); } }); return; }
          const t2 = tcopy(t.id); t2.team = (t2.team || []).slice(0, 3); if (!t2.team.length) m.lead = 1; t2.team.push(m); put('trainers', t2); toast(`${dx.n} joined ${pn(t)}'s party`); }}>{pn(t)}</button>); })}</div>}
  </>;
  else if (it && ts.length) acts = (
    <div className="rgive"><span className="muted">Give to</span>{ts.map((t, i) => { const full = (t.bag || []).length >= 6; return (
      <button key={t.id} {...btn(t, i)} disabled={full || used[t.id]} title={full ? 'Bag is full' : undefined} onClick={() => { if (addItem(t.id, it.s)) { setUsed(u => ({ ...u, [t.id]: 1 })); toast(`${it.n} added to ${pn(t)}'s bag`); } }}>{pn(t)}</button>); })}</div>);
  return <Card pic={pic} tint={tr ? tr.c[0] : (o.col || 'var(--ind)')} title={x} meta={meta}>{acts}</Card>;
}

/** Rolls through random picks, lands on one, shows it for a few seconds, then runs it on the map. */
function PickReveal({ o, kind }) {
  const { S, loc, meteor, abduct } = useGame();
  const ts = S.trainers, [st, setSt] = useState({ phase: 'idle' }), tm = useRef([]);
  useEffect(() => () => tm.current.forEach(clearTimeout), []);
  const rndOf = a => a[Math.floor(Math.random() * a.length)];
  const draw = () => { if (kind === 'meteor') return { at: rndOf(P).id }; const t = rndOf(ts), from = loc(t); return { tid: t.id, at: rndOf(P.filter(p => p.id !== from)).id }; };
  const go = pick => { tm.current.forEach(clearTimeout); if (kind === 'meteor') meteor(pick.at); else abduct(pick.tid, pick.at); };
  const roll = () => {
    const fin = draw(), still = reduceM(), N = still ? 0 : 14;
    for (let i = 0; i < N; i++) tm.current.push(setTimeout(() => setSt({ phase: 'roll', pick: draw() }), i * 85));
    tm.current.push(setTimeout(() => setSt({ phase: 'show', pick: fin, n: 3 }), N * 85));
    [2, 1].forEach((n, j) => tm.current.push(setTimeout(() => setSt(x => ({ ...x, n })), N * 85 + (j + 1) * 1000)));
    tm.current.push(setTimeout(() => go(fin), N * 85 + 3000));
  };
  const pk = st.pick, who = pk?.tid && ts.find(t => t.id === pk.tid);
  const meta = st.phase === 'idle'
    ? <span className="muted">{kind === 'meteor' ? 'A meteor is about to fall on a random place. Players there lose every Pokémon; players next to it lose their active one.' : ts.length ? 'Aerodactyl swoops down, grabs a random player and drops them at a random place.' : 'Add a player first: Aerodactyl needs someone to carry.'}</span>
    : <div className="pickRev">{kind === 'meteor'
        ? <><span className="muted">The meteor will hit</span><b className={st.phase === 'roll' ? 'rolling' : ''}>☄️ {PI[pk.at].n}</b></>
        : <><span className="muted">Aerodactyl grabs</span><b className={st.phase === 'roll' ? 'rolling' : ''}>{pn(who)} → {PI[pk.at].n}</b></>}</div>;
  return (
    <Card pic={<img src={kind === 'meteor' ? METEOR : spr(142)} alt="" />} tint={kind === 'meteor' ? '#e2733a' : '#8d97ab'} title={o.n} meta={meta}>
      {st.phase === 'idle' && <button className="sm" disabled={kind === 'abduct' && !ts.length} onClick={roll}>{kind === 'meteor' ? '🎲 Pick a random place' : '🎲 Pick a player and place'}</button>}
      {st.phase === 'roll' && <span className="muted">Rolling…</span>}
      {st.phase === 'show' && <div className="pickGo"><span className="muted">Heading to the map in {st.n}…</span><button className="sm" onClick={() => go(pk)}>Go now</button></div>}
    </Card>
  );
}

function FatePick({ spin }) {
  const { S } = useGame();
  const its = wEntries(S, 'event').map(pE), opts = fateOpts(its, true);
  const [v, setV] = useState(String(opts[0]?.i ?? ''));
  return (
    <Card pic={<span className="rq">?</span>} tint="#8a5cd6" title="Choose Your Fate" meta={<span className="muted">Pick any event from the wheel.</span>}>
      <div className="rgive"><select aria-label="Choose an event" value={v} onChange={ev => setV(ev.target.value)}>{opts.map(({ o, i }) => <option key={i} value={i}>{o.n}</option>)}</select><button className="sm" onClick={() => spin(+v)}>Choose</button></div>
    </Card>
  );
}

function EditWheel({ its }) {
  const { S, curW, put, drop, toast } = useGame();
  const [txt, setTxt] = useState('');
  useEffect(() => { setTxt(wEntries(S, curW).join('\n')); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curW, S.wheels[curW]]);
  return (
    <div className="card wside" id="wside">
      <h3 style={{ fontSize: 22 }}>Edit wheel</h3>
      <details open><summary>Odds</summary><div className="wodds" id="wodds" style={{ marginTop: 10 }}>
        {[...its].sort((a, b) => (a.i0 ?? 0) - (b.i0 ?? 0)).map((o, i) => { const dx = DEXN[o.n.toLowerCase()], it = ITN[o.n.toLowerCase()], ic = dx ? spr(dx.id) : it ? ico(it.s) : '', tr = tierOf(o); return (
          <div key={i} className={'wo' + (dx && LEGS.has(dx.id) ? ' leg' : '')}><i style={{ background: o.col }}></i>{ic && <img src={ic} alt="" className={it ? 'pix' : dx?.red ? 'redmon' : undefined} />}
            <span className="won" title={o.n}>{abName(o.n)}{o.bp != null && <small>BP {fmtBP(o.bp)}{tr ? ' · ' + tr.n : ''}</small>}</span><b className="p">{pct(its, o)}</b></div>); })}
      </div></details>
      {curW === TRADE_W ? <p className="muted" style={{ margin: '8px 0' }}>Made from your players, each one twice. Add or remove players and the wheel updates by itself.</p> : <details><summary>Entries</summary>
        <p className="muted" id="wnote" style={{ margin: '8px 0' }}>{its.length ? 'Format: Name | BP 4 | 10. The last number is the weight: a bigger number means a bigger slice.' : 'No entries on this wheel yet. Add them below, one per line.'}</p>
        <label>Entries, one per line (up to 30). Pokémon and item names show their picture.<textarea id="wtxt" style={{ minHeight: 180 }} value={txt} onChange={ev => setTxt(ev.target.value)} /></label>
        <div className="row" style={{ marginTop: 8 }}>
          <button id="wsave" onClick={() => { put('wheels', { id: curW, entries: txt.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean).slice(0, 30) }); toast('Wheel saved'); }}>Save wheel</button>
          <button className="ghost" id="wreset" onClick={() => { drop('wheels', curW); toast(WPRE[curW] ? 'Wheel reset to the preset' : 'Wheel cleared'); }}>Reset</button>
        </div>
      </details>}
    </div>
  );
}

export default function WheelsView() {
  const g = useGame();
  const { curW, setCurW, setRes, evSpin, lastSpawn } = g;
  const its = useItems();
  const [rot, setRot] = useState(0), [quick, setQuick] = useState(false), [spinning, setSpinning] = useState(false);
  const [man, setMan] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const opts = useMemo(() => curW === 'event' ? fateOpts(its, false) : [], [curW, its]);
  const manV = opts.some(x => String(x.i) === man) ? man : String(opts[0]?.i ?? '');

  const spinRef = useRef(); spinRef.current = () => spin();
  useEffect(() => onSpace(() => spinRef.current()), []);
  function spin(force) {
    const n = its.length; if (!n || spinning) return;
    const tot = its.reduce((a, o) => a + o.ew, 0); let r = Math.random() * tot, k = 0;
    if (force != null && its[force]) k = force; else while (k < n - 1 && r >= its[k].ew) { r -= its[k].ew; k++; }
    let a0 = 0; for (let i = 0; i < k; i++) a0 += its[i].ew / tot * 360;
    const sp = its[k].ew / tot * 360, c = a0 + sp / 2 + (force != null ? 0 : (Math.random() - 0.5) * sp * 0.6);
    const cur = ((rot % 360) + 360) % 360, target = (360 - c % 360) % 360;
    setQuick(force != null); setSpinning(true); setRot(rot + 360 * (force != null ? 1 : 5) + ((target - cur + 360) % 360)); setRes('spinning');
    const w = curW, o = its[k];
    timer.current = setTimeout(() => {
      setSpinning(false);
      let spawn;
      if (w === 'event') { evSpin(o.n); spawn = lastSpawn(); }
      if (w === 'fight' && o.side === 'me' && g.F.entId) g.beatEnt(g.F.entId);
      setRes({ o, w, spawn, k: Date.now() });
    }, reduceM() ? 60 : (force != null ? 1400 : 4300));
  }

  const pick = w => { if (w.startsWith('enc-') && isRadio(g.S)) w = RADIO_W; setCurW(w); setRes(null); };
  return (
    <section id="v-wheels">
      <TurnStrip />
      <div className="dice">
        <div className="card wcard">
          <h2>Battle wheel</h2>
          <div className="wpick" role="group" aria-label="Choose a wheel">
            {CHIPS.map(([w, n]) => <button key={w} className="wchip" aria-pressed={curW === w || (w === 'item' && curW === 'item-newbark')} onClick={() => pick(w)}>{n}</button>)}
            <select id="encsel" className="wchip" aria-label="Wild encounter wheel" aria-pressed={curW.startsWith('enc-') || curW === 'egg'} value={curW.startsWith('enc-') || curW === 'egg' ? curW : ''} onChange={ev => ev.target.value && pick(ev.target.value)}>
              <option value="">Wild encounters…</option><option value="egg">Egg hatching</option><option value={RADIO_W}>Radio Broadcast (every Pokémon)</option>{DIA.map(p => <option key={p.id} value={'enc-' + p.id}>{p.n}</option>)}
            </select>
          </div>
          {curW === 'loc' && <label className="wtog"><input type="checkbox" id="noRoutes" checked={!g.noRoutes} onChange={ev => { g.setNoRoutes(!ev.target.checked); setRes(null); }} /> Include routes</label>}
          {curW === 'fight' && <FightSetup its={its} />}
          <div className="wwrap"><div className="wptr" aria-hidden="true"></div>
            <svg viewBox="-104 -104 208 208" className="wsvg" role="img" aria-label="Spinner wheel"><Wheel its={its} rot={rot} quick={quick} spinning={spinning} /></svg>
            <button className="wspin" id="spin" disabled={spinning || !its.length} onClick={() => spin()}>Spin</button>
          </div>
          {curW === 'event' && its.length > 0 && <div className="wman" id="wman"><span className="muted">or pick an event</span>
            <select id="wmanS" aria-label="Pick an event by hand" value={manV} onChange={ev => setMan(ev.target.value)}>{opts.map(({ o, i }) => <option key={i} value={i}>{o.n}</option>)}</select>
            <button className="sm" id="wmanGo" disabled={spinning} onClick={() => spin(+manV)}>Use it</button></div>}
        </div>
        <div className="dside">
          <div className="card rescard"><h3>Result</h3><div className="wres" id="wres" aria-live="polite"><Result key={g.res?.k ?? String(g.res)} spin={spin} /></div></div>
          {curW !== 'fight' && <EditWheel its={its} />}
        </div>
      </div>
    </section>
  );
}
