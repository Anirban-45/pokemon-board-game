'use client';
// Wheels page: Event, Fight, Location, Item, Egg and wild-encounter wheels with results and an editor.
import { useEffect, useMemo, useRef, useState } from 'react';
import { P, WPRE, ENT, ELITE, ICOL, WCOL } from '@/lib/data';
import {
  PI, DIA, DEXI, DEXN, ITN, LEGS, spr, ico, sprN, pE, wEntries, tierOf, pct, fmtBP, pn, myMons, oppList,
  entKeys, entIc, entName, ents, readyEgg, reduceM,
} from '@/lib/game';
import { useGame } from './GameProvider';

const CHIPS = [['event', 'Event'], ['fight', 'Fight'], ['loc', 'Location'], ['item', 'Item'], ['egg', 'Egg']];

/** Works out the fight wheel's two sides from the shared fight state. */
function useFight() {
  const { S, F, mover } = useGame();
  const ms = myMons(S);
  let me = ms.find(v => v.k === F.my);
  if (!me) { const mt = S.trainers.find(t => t.id === mover); me = ms.find(v => mt && v.t === mt && v.m.lead) || ms.find(v => mt && v.t === mt) || ms[0] || null; }
  const o = oppList().find(x => x.k === F.oppK);
  const op = o || (F.opp != null ? { k: 'c', l: F.oppName || 'Opponent', who: F.oppName ? 'Wild' : 'Custom', n: F.oppName, bp: F.opp } : null);
  return { ms, me, op };
}

function useItems() {
  const { S, curW, F } = useGame();
  const { me, op } = useFight();
  if (curW === 'fight') {
    if (!me || !op) return [];
    const mn = DEXI[me.m.id]?.n || '', mb = +me.m.bp * (F.x2 ? 2 : 1), ob = +op.bp * (F.ox2 ? 2 : 1);
    return [{ n: pn(me.t) + ' · ' + mn, lab: mn, bp: mb, w: mb, ew: mb, ic: spr(me.m.id), col: '#e2a613', side: 'me' },
      { n: op.l, lab: op.n || 'Opponent', bp: ob, w: ob, ew: ob, ic: sprN(op.n), col: '#8d97ab', side: 'opp' }];
  }
  const its = wEntries(S, curW).map(pE).map(o => ({ ...o, ew: o.w }));
  const n = its.length, tot = its.reduce((a, o) => a + o.ew, 0); let acc = 0;
  its.forEach((o, i) => { o.a0 = acc; o.sp = o.ew / tot * 360; acc += o.sp; const tr = tierOf(o); o.col = ICOL[o.n.toLowerCase()] || (tr ? tr.c[i % 2] : WCOL[(i + (n > 1 && i === n - 1 && n % WCOL.length === 1 ? 1 : 0)) % WCOL.length]); });
  return its;
}

function TurnStrip() {
  const { S, nextTurn, prevTurn, setState } = useGame();
  const t = +S.state.turn || 1, ev = S.state.ev || '';
  return (
    <div className="card tstrip" role="group" aria-label="Turn and event">
      <div className="ts-turn"><small>Turn</small><div className="twn"><button aria-label="Previous turn" disabled={t <= 1} onClick={prevTurn}>‹</button><b id="turnN2">{t}</b><button aria-label="Next turn" onClick={nextTurn}>›</button></div></div>
      <div className="ts-ev"><small>Current event</small><div className="ts-evr"><b id="evN2" className={ev ? '' : 'none'}>{ev || 'No event yet · spin the Event wheel'}</b>{ev && <button className="evx" aria-label="Clear event" onClick={() => setState({ ev: '' })}>✕</button>}</div></div>
    </div>
  );
}

function FightSetup({ its }) {
  const { S, F, setF, setOppKey } = useGame();
  const { ms, me, op } = useFight();
  const ol = oppList(), gs = [...new Set(ol.map(o => o.g))];
  const win = its.length ? Math.round(its[0].ew / (its[0].ew + its[1].ew) * 100) : null;
  return (
    <div className="wmod" id="wmod">
      <div className="vs">
        <div className="vside" style={{ '--c': '#e2a613' }}><div className="vtag">You</div>
          <select id="fmy" aria-label="Your Pokémon" value={me?.k || ''} onChange={ev => setF(f => ({ ...f, my: ev.target.value }))}>
            {ms.length ? S.trainers.map(t => { const xs = ms.filter(x => x.t === t); return xs.length ? <optgroup key={t.id} label={pn(t)}>{xs.map(x => <option key={x.k} value={x.k}>{DEXI[x.m.id]?.n || ''} (BP {fmtBP(x.m.bp)})</option>)}</optgroup> : null; }) : <option value="">No healthy Pokémon</option>}
          </select>
          <button className="x2b" aria-pressed={!!F.x2} onClick={() => setF(f => ({ ...f, x2: f.x2 ? 0 : 1 }))}>×2 type advantage</button></div>
        <div className="vmid"><div className="vsb">VS</div>{win != null && <><div className="vpct">{win}%</div><div className="muted">to win</div></>}</div>
        <div className="vside" style={{ '--c': '#8d97ab' }}><div className="vtag">{op?.who || 'Opponent'}</div>
          <select id="fopp" aria-label="Opponent" value={F.oppK} onChange={ev => { const v = ev.target.value; if (v === 'c') setF(f => ({ ...f, oppK: 'c' })); else setOppKey(v); }}>
            <option value="c">{F.oppName ? 'Wild ' + F.oppName : 'Custom BP'}</option>
            {gs.map(gn => <optgroup key={gn} label={gn}>{ol.filter(o => o.g === gn).map(o => <option key={o.k} value={o.k}>{o.l} (BP {fmtBP(o.bp)})</option>)}</optgroup>)}
          </select>
          {F.oppK === 'c' && <label className="vbpin">BP <input id="fbp" type="number" min="0" max="15" step="0.5" defaultValue={F.opp ?? ''} key={F.oppName + ':' + F.opp} placeholder="Type BP"
            onChange={ev => { const v = parseFloat(ev.target.value); setF(f => ({ ...f, opp: isNaN(v) ? null : Math.max(0, Math.min(15, Math.round(v * 2) / 2)), oppK: 'c' })); }} /></label>}
          <button className="x2b" aria-pressed={!!F.ox2} onClick={() => setF(f => ({ ...f, ox2: f.ox2 ? 0 : 1 }))}>×2 type advantage</button></div>
      </div>
      {win == null && <div className="muted" style={{ textAlign: 'center', fontSize: 14 }}>Pick your Pokémon and an opponent. Each side gets a slice the size of its BP.</div>}
    </div>
  );
}

function Wheel({ its, rot, quick }) {
  const { curW } = useGame();
  const { me } = useFight();
  const n = its.length;
  if (!n) return (
    <g id="wheel"><circle r="100" fill="var(--panel)" stroke="#1b1d33" strokeWidth="4" /><text textAnchor="middle" y="4" fontSize="10" fill="var(--mute)">{curW === 'fight' ? (me ? 'Enter the opponent BP' : 'Pick your Pokémon') : 'No entries yet'}</text></g>
  );
  if (curW === 'fight') { let acc = 0; const tot = its[0].ew + its[1].ew; its.forEach(o => { o.a0 = acc; o.sp = o.ew / tot * 360; acc += o.sp; }); }
  const fs = n <= 8 ? 9 : n <= 14 ? 7.5 : 6.5, pt = a => [Math.sin(a * Math.PI / 180) * 100, -Math.cos(a * Math.PI / 180) * 100];
  return (
    <g id="wheel" style={{ transform: `rotate(${rot}deg)`, transitionDuration: quick ? '1.3s' : undefined }}>
      {its.map((o, i) => {
        const [x0, y0] = pt(o.a0), [x1, y1] = pt(o.a0 + o.sp), mid = o.a0 + o.sp / 2, dx = DEXN[o.n.toLowerCase()], it = ITN[o.n.toLowerCase()];
        const ic = o.ic || (dx ? spr(dx.id) : it ? ico(it.s) : ''), big = o.sp >= 17, L0 = o.lab || o.n, lab = L0.length > 16 ? L0.slice(0, 15) + '…' : L0;
        let fz = o.sp < 12 ? 5.5 : n === 2 ? 11 : fs; const sic = ic && big;
        if (sic) { const mx = 44 / (lab.length * 0.56); if (fz > mx) fz = Math.max(5.6, mx); }
        const LH = mid > 180;
        return (
          <g key={i}>
            {n === 1 ? <circle r="100" fill={o.col} /> : <path d={`M0 0L${x0} ${y0}A100 100 0 ${o.sp > 180 ? 1 : 0} 1 ${x1} ${y1}Z`} fill={o.col} stroke="#fff" strokeWidth={o.sp < 3 ? 0.4 : 1.5} />}
            {o.sp >= 8 && <g transform={`rotate(${mid})`}>
              {sic && <image href={ic} className={dx?.red ? 'redmon' : undefined} x="-11" y={n === 2 ? -64 : -46} width="22" height="22" />}
              <text transform={`translate(0 -92) rotate(${LH ? 90 : -90})`} textAnchor={LH ? 'start' : 'end'} dominantBaseline="middle" fontSize={fz} className="wl">{lab}</text>
            </g>}
          </g>);
      })}
      <circle r="100" fill="none" stroke="#1b1d33" strokeWidth="4" /><circle r="13" fill="#1b1d33" /><circle r="5" fill="#fff" />
    </g>
  );
}

const fateOpts = (its, skip) => its.map((o, i) => ({ o, i })).filter(({ o }, j, a) => !(skip && /choose your fate/i.test(o.n)) && a.findIndex(z => z.o.n === o.n) === j);

function Card({ pic, tint, title, meta, children }) {
  return <div className="rcard" style={{ '--t': tint }}><div className="rpic">{pic}</div><div className="rbody"><div className="rname">{title}</div>{meta && <div className="rmeta">{meta}</div>}</div>{children && <div className="racts">{children}</div>}</div>;
}

function Result({ spin }) {
  const g = useGame();
  const { S, res, setRes, curW, col, loc, sel, F, placeEnt, showPlace, walkTo, addItem, put, tcopy, toast, hatch, fightWith, crown } = g;
  const { me } = useFight();
  const [used, setUsed] = useState({});
  useEffect(() => setUsed({}), [res]);
  if (!res) return null;
  if (res === 'spinning') return <span className="muted">Spinning…</span>;
  const o = res.o, ts = S.trainers;
  const btn = (t, i, extra) => ({ className: 'sm', style: { background: col(t, i), borderColor: col(t, i) }, ...extra });

  // Event entities (egg, beasts, Silver, Team Rocket…)
  if (res.w === 'event' && entKeys(o.n)) {
    const ks = entKeys(o.n), sp0 = res.spawn || [], ic = entIc({ k: ks[0], it: sp0[0]?.it });
    if (ks.includes('sudo') && !sp0.some(x => x.k === 'sudo')) {
      return <SudoPick o={o} ic={ic} onPlace={at => { const a = placeEnt('sudo', at); toast('Sudowoodo appeared at ' + PI[a[0].at].n); setRes({ ...res, spawn: a }); }} defaultAt={sel} />;
    }
    const sp = sp0.length ? sp0 : ents(S).filter(x => ks.includes(x.k));
    return (
      <Card pic={<img src={ic} alt="" className={ks[0] === 'egg' ? 'pix' : undefined} />} tint={ENT[ks[0]].c} title={o.n}
        meta={sp.length ? <><span className="muted">On the map: </span>{sp.map((x, i) => <span key={x.id}>{i ? ' · ' : ''}<b>{entName(x)}</b> at {PI[x.at]?.n || ''}</span>)}</> : <span className="muted">Nothing on the map right now.</span>}>
        <div className="rgive">{sp.map(x => <button key={x.id} className="sm showP" onClick={() => showPlace(x.at)}>📍 {PI[x.at]?.n || ''}</button>)}</div>
      </Card>
    );
  }
  if (res.w === 'event' && /choose your fate/i.test(o.n)) return <FatePick spin={spin} />;
  if (o.side) {
    const mine = o.side === 'me', champ = mine && F.oppK === 'E:' + (ELITE.length - 1) && me;
    return (
      <Card pic={o.ic ? <img src={o.ic} alt="" /> : null} tint={mine ? '#e2a613' : '#8d97ab'} title={`${mine ? o.n : o.lab || o.n} wins!`} meta={<span className="muted">{mine ? 'Your Pokémon takes this round.' : 'The opponent takes this round.'}</span>}>
        {champ && <button className="sm crownB" disabled={used.crown} onClick={() => { setUsed({ crown: 1 }); crown(me.t.id); }}>👑 Crown {pn(me.t)} Champion</button>}
      </Card>
    );
  }
  const x = o.n, dx = DEXN[x.toLowerCase()], it = ITN[x.toLowerCase()], wild = res.w.startsWith('enc-') && o.bp != null, tr = tierOf(o), leg = dx && LEGS.has(dx.id);
  const pl = res.w === 'loc' && P.find(p => p.n === x);
  const kindN = { gym: 'Gym town', town: 'Town', elite: 'Pokémon League', route: 'Route', mark: 'Landmark' };
  const pic = pl ? <span className="rq">📍</span> : dx ? <img src={spr(dx.id)} alt="" className={dx.red ? 'redmon' : undefined} /> : it ? <img src={ico(it.s)} alt="" className="pix" /> : <span className="rq">!</span>;
  const meta = pl ? <span className="chip" style={{ background: ({ gym: '#ef5a5f', town: '#3f8fe0', elite: '#4fae5a', route: '#d9a21c', mark: '#8a5cd6' })[pl.k] || '#5d6078' }}>{kindN[pl.k] || 'Place'}</span>
    : <>{o.bp != null && <span className="lbp">BP {fmtBP(o.bp)}</span>}{tr && <span className="chip" style={{ background: tr.c[0], color: leg ? '#1b1d33' : undefined }}>{tr.n}</span>}{it && <span className="chip" style={{ background: '#5d6078' }}>Item</span>}</>;
  let acts = null;
  if (pl && ts.length) acts = (
    <div className="rgive"><span className="muted">Send</span>
      {ts.map((t, i) => <button key={t.id} {...btn(t, i)} disabled={loc(t) === pl.id || used[t.id]} title={loc(t) === pl.id ? 'Already here' : undefined} onClick={() => { walkTo(t, pl.id); setUsed(u => ({ ...u, [t.id]: 1 })); toast(`${pn(t)} moved to ${pl.n}`); }}>{pn(t)}</button>)}
      {ts.length > 1 && <button className="ghost sm" disabled={used.all} onClick={() => { ts.forEach(t => { if (loc(t) !== pl.id) walkTo(t, pl.id); }); setUsed({ all: 1, ...Object.fromEntries(ts.map(t => [t.id, 1])) }); toast(`Everyone moved to ${pl.n}`); }}>Everyone</button>}
    </div>);
  else if (res.w === 'egg' && dx && ts.length) acts = (
    <div className="rgive"><span className="muted">Hatch for</span>
      {ts.map((t, i) => { const no = readyEgg(t) < 0 ? 'No egg ready to hatch' : (t.team || []).length >= 3 ? 'Party is full (3 Pokémon)' : ''; return (
        <button key={t.id} {...btn(t, i)} disabled={!!no || used.done} title={no || undefined} onClick={() => { if (hatch(t.id, dx, o.bp)) setUsed({ done: 1 }); }}>{pn(t)}</button>); })}
    </div>);
  else if (wild && dx) acts = <>
    <button className="sm" onClick={() => fightWith(x, o.bp)}>⚔ Fight it</button>
    {ts.length > 0 && <div className="rgive"><span className="muted">Give to</span>{ts.map((t, i) => { const full = (t.team || []).length >= 3; return (
      <button key={t.id} {...btn(t, i)} disabled={full || used.done} title={full ? 'Party is full (3 Pokémon)' : undefined}
        onClick={() => { const t2 = tcopy(t.id); t2.team = (t2.team || []).slice(0, 3); const m = { id: dx.id, sp: dx.n, bp: o.bp }; if (!t2.team.length) m.lead = 1; t2.team.push(m); put('trainers', t2); setUsed({ done: 1 }); toast(`${dx.n} joined ${pn(t)}'s party`); }}>{pn(t)}</button>); })}</div>}
  </>;
  else if (it && ts.length) acts = (
    <div className="rgive"><span className="muted">Give to</span>{ts.map((t, i) => { const full = (t.bag || []).length >= 6; return (
      <button key={t.id} {...btn(t, i)} disabled={full || used[t.id]} title={full ? 'Bag is full' : undefined} onClick={() => { if (addItem(t.id, it.s)) { setUsed(u => ({ ...u, [t.id]: 1 })); toast(`${it.n} added to ${pn(t)}'s bag`); } }}>{pn(t)}</button>); })}</div>);
  return <Card pic={pic} tint={tr ? tr.c[0] : (o.col || 'var(--ind)')} title={x} meta={meta}>{acts}</Card>;
}

function SudoPick({ o, ic, onPlace, defaultAt }) {
  const [at, setAt] = useState(defaultAt);
  return (
    <Card pic={<img src={ic} alt="" />} tint="#a0743c" title={o.n} meta={<span className="muted">Sudowoodo is blocking a path. Choose where it appears.</span>}>
      <div className="rgive"><select aria-label="Place for Sudowoodo" value={at} onChange={ev => setAt(ev.target.value)}>{P.map(p => <option key={p.id} value={p.id}>{p.n}</option>)}</select><button className="sm" onClick={() => onPlace(at)}>Place Sudowoodo</button></div>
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
        {its.map((o, i) => { const dx = DEXN[o.n.toLowerCase()], it = ITN[o.n.toLowerCase()], ic = dx ? spr(dx.id) : it ? ico(it.s) : '', tr = tierOf(o); return (
          <div key={i} className={'wo' + (dx && LEGS.has(dx.id) ? ' leg' : '')}><i style={{ background: o.col }}></i>{ic && <img src={ic} alt="" className={it ? 'pix' : dx?.red ? 'redmon' : undefined} />}
            <span className="won">{o.n}{o.bp != null && <small>BP {fmtBP(o.bp)}{tr ? ' · ' + tr.n : ''}</small>}</span><b className="p">{pct(its, o)}</b></div>); })}
      </div></details>
      <details><summary>Entries</summary>
        <p className="muted" id="wnote" style={{ margin: '8px 0' }}>{its.length ? 'Format: Name | BP 4 | 10. The last number is the weight: a bigger number means a bigger slice.' : 'No entries on this wheel yet. Add them below, one per line.'}</p>
        <label>Entries, one per line (up to 30). Pokémon and item names show their picture.<textarea id="wtxt" style={{ minHeight: 180 }} value={txt} onChange={ev => setTxt(ev.target.value)} /></label>
        <div className="row" style={{ marginTop: 8 }}>
          <button id="wsave" onClick={() => { put('wheels', { id: curW, entries: txt.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean).slice(0, 30) }); toast('Wheel saved'); }}>Save wheel</button>
          <button className="ghost" id="wreset" onClick={() => { drop('wheels', curW); toast(WPRE[curW] ? 'Wheel reset to the preset' : 'Wheel cleared'); }}>Reset</button>
        </div>
      </details>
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
      setRes({ o, w, spawn, k: Date.now() });
    }, reduceM() ? 60 : (force != null ? 1400 : 4300));
  }

  const pick = w => { setCurW(w); setRes(null); };
  return (
    <section id="v-wheels">
      <TurnStrip />
      <div className="dice">
        <div className="card wcard">
          <h2>Battle wheel</h2>
          <div className="wpick" role="group" aria-label="Choose a wheel">
            {CHIPS.map(([w, n]) => <button key={w} className="wchip" aria-pressed={curW === w} onClick={() => pick(w)}>{n}</button>)}
            <select id="encsel" className="wchip" aria-label="Wild encounter wheel" aria-pressed={curW.startsWith('enc-')} value={curW.startsWith('enc-') ? curW : ''} onChange={ev => ev.target.value && pick(ev.target.value)}>
              <option value="">Wild encounters…</option>{DIA.map(p => <option key={p.id} value={'enc-' + p.id}>{p.n}</option>)}
            </select>
          </div>
          {curW === 'fight' && <FightSetup its={its} />}
          <div className="wwrap"><div className="wptr" aria-hidden="true"></div>
            <svg viewBox="-104 -104 208 208" className="wsvg" role="img" aria-label="Spinner wheel"><Wheel its={its} rot={rot} quick={quick} /></svg>
          </div>
          <button className="red" id="spin" style={{ fontSize: 20 }} disabled={spinning} onClick={() => spin()}>Spin</button>
          {curW === 'event' && its.length > 0 && <div className="wman" id="wman"><span className="muted">or pick an event</span>
            <select id="wmanS" aria-label="Pick an event by hand" value={manV} onChange={ev => setMan(ev.target.value)}>{opts.map(({ o, i }) => <option key={i} value={i}>{o.n}</option>)}</select>
            <button className="sm" id="wmanGo" disabled={spinning} onClick={() => spin(+manV)}>Use it</button></div>}
        </div>
        <div className="dside">
          <div className="card rescard"><h3>Result</h3><div className="wres" id="wres" aria-live="polite"><Result spin={spin} /></div></div>
          {curW !== 'fight' && <EditWheel its={its} />}
        </div>
      </div>
    </section>
  );
}
