'use client';
// The "Place details" drawer: who is here, map entities, gym leader / Elite Four, wheel link and notes.
import { useEffect, useState } from 'react';
import { ENT, ELITE, LEAD, TYPES, BADGES } from '@/lib/data';
import { PI, ADJ, DEXI, spr, trImg, bimg, tyAb, fmtBP, pn, ents, entName, entIc, EGGN, kindLabel } from '@/lib/game';
import { useGame } from './GameProvider';

export const Tags = ({ d }) => d.t.map(x => <span key={x} className="tag" style={{ background: TYPES[x] }} title={x}>{tyAb(x)}</span>);

function EliteCard() {
  const { setDlg } = useGame();
  return (
    <div className="leader">
      <div className="row" style={{ justifyContent: 'space-between' }}><div className="muted" style={{ fontWeight: 700 }}>Elite Four and Champion</div><button className="sm crownB" onClick={() => setDlg('champ')}>👑 Hall of Fame</button></div>
      <div className="elist">{ELITE.map((x, i) => { const d = DEXI[x.id]; return (
        <div key={x.s} className={'erow' + (x.r === 'Champion' ? ' champ' : '')}>
          <img className="etr" src={trImg(x.s)} alt="" />
          <div className="eme"><span className="muted">{x.r === 'Champion' ? 'Champion' : 'Elite Four ' + (i + 1)}</span><b>{x.n}</b></div>
          <div className="emline"><img className="emon" src={spr(d.id)} alt="" /><b>{d.n}</b><div className="mty" style={{ justifyContent: 'start' }}><Tags d={d} /></div></div>
          <span className="lbp">BP {fmtBP(x.bp)}</span>
        </div>); })}</div>
    </div>
  );
}

function LeaderCard({ p }) {
  const L = LEAD[p.id];
  return (
    <div className="leader">
      <div className="lhead">{L && <img src={trImg(L.s)} alt={p.g[0]} />}<div><div className="muted">Gym Leader</div><b className="lname">{p.g[0]}</b>
        <div className="lchips"><span className="chip" style={{ background: TYPES[p.g[1]] }} title={p.g[1]}>{tyAb(p.g[1])}</span><span className="chip bchip"><img src={bimg(p.g[2])} alt="" />{BADGES[p.g[2]]} Badge</span></div></div></div>
      {L && <div className="lmons">{L.m.map(m => { const d = DEXI[m.id]; return (
        <div key={m.id} className="lmon"><img src={spr(d.id)} alt="" /><div><b>{d.n}</b><div className="mty" style={{ justifyContent: 'start', marginTop: 2 }}><Tags d={d} /></div></div><span className="lbp">BP {fmtBP(m.bp)}</span></div>); })}</div>}
    </div>
  );
}

function EntBlock({ id }) {
  const { S, col, fightEnt, dropEnt, moveEnt, pickEgg, addItem, toast } = useGame();
  const here = ents(S).filter(x => x.at === id);
  if (!here.length) return null;
  return (
    <div className="entb"><div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>On this spot</div>
      {here.map(x => { const d = ENT[x.k] || {}, mv = x.k === 'rocket';
        const sub = mv ? 'Stays and moves until removed' : x.k === 'item' ? 'Give it to a player' : x.k === 'egg' ? 'Pick it up: hatches after ' + EGGN + ' steps' : d.bp != null ? 'BP ' + fmtBP(d.bp) + ' · gone next turn' : 'Gone next turn';
        return (
          <div key={x.id} className="entr">
            <span className="eic" style={{ '--c': d.c }}><img src={entIc(x)} alt="" /></span>
            <div className="enm"><b>{entName(x)}</b><span className="muted">{sub}</span></div>
            <div className="enta">
              {d.bp != null && <button className="sm entA" onClick={() => fightEnt(x)}>⚔ Fight</button>}
              {(x.k === 'item' || x.k === 'egg') && S.trainers.map((t, i) => (
                <button key={t.id} className="sm entA" style={{ background: col(t, i), borderColor: col(t, i) }}
                  disabled={x.k === 'item' && (t.bag || []).length >= 6} title={x.k === 'item' && (t.bag || []).length >= 6 ? 'Bag is full' : undefined}
                  onClick={() => { if (x.k === 'egg') pickEgg(x, t.id); else if (addItem(t.id, x.it)) { dropEnt(x.id); toast(entName(x) + ' added to ' + pn(t) + "'s bag"); } }}>{pn(t)}</button>))}
              {mv && <select className="entMv" aria-label="Move Team Rocket" value="" onChange={ev => { if (!ev.target.value) return; moveEnt(x.id, ev.target.value); toast('Team Rocket moved to ' + PI[ev.target.value].n); }}>
                <option value="">Move along a road…</option>{(ADJ[x.at] || []).map(a => <option key={a.to} value={a.to}>→ {PI[a.to].n}</option>)}</select>}
              <button className="ghost sm entA" aria-label={'Remove ' + entName(x)} onClick={() => { dropEnt(x.id); toast(entName(x) + ' removed'); }}>✕</button>
            </div>
          </div>);
      })}
    </div>
  );
}

function WheelCard({ w, title, opp }) {
  const { openWheel } = useGame();
  return <div className="enc"><b>{title}</b><button className="sm encGo" onClick={() => openWheel(w, opp)}>Open wheel</button></div>;
}

export default function PlaceDetails() {
  const { S, sel, col, loc, walkTo, setState, put, toast } = useGame();
  const p = PI[sel];
  const [notes, setNotes] = useState(S.places[sel]?.notes || '');
  useEffect(() => { setNotes(S.places[sel]?.notes || ''); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  if (!p) return null;
  const chipBg = p.k === 'gym' ? 'var(--red)' : p.k === 'town' ? '#2f74c8' : p.k === 'elite' ? '#2f9a46' : '#2f7be0';
  return (
    <>
      <span className="chip" style={{ background: chipBg }}>{kindLabel(p)}</span>
      <h2>{p.n}</h2><p style={{ margin: '0 0 10px' }}>{p.b}</p>
      <div style={{ marginBottom: 14 }}>
        {S.trainers.length ? <>
          <div className="muted" style={{ marginBottom: 6, fontSize: 13, fontWeight: 700 }}>Present players</div>
          <div className="row">
            {S.trainers.map((t, i) => { const on = loc(t) === sel, c = col(t, i); return (
              <button key={t.id} className="sm mv" aria-pressed={on} style={{ background: on ? c : 'transparent', borderColor: c, color: on ? '#fff' : 'var(--ink)' }}
                onClick={() => { if (!on) walkTo(t, sel); }}>{pn(t)}{on ? ' is here' : ''}</button>); })}
            {S.trainers.length > 1 && <button className="ghost sm" id="allHere" onClick={() => { S.trainers.filter(t => loc(t) !== sel).forEach(t => walkTo(t, sel)); toast('Everyone moved to ' + p.n); }}>Move everyone here</button>}
          </div>
        </> : <button id="here" onClick={() => setState({ loc: sel })}>Move party here</button>}
      </div>
      <EntBlock id={sel} />
      {p.g && <LeaderCard p={p} />}
      {p.k === 'elite' && <EliteCard />}
      {p.k === 'gym' ? <WheelCard w="fight" title={'Fight ' + p.g[0]} opp={'L:' + p.id} />
        : p.k === 'elite' ? <WheelCard w="fight" title="Fight the Elite Four" opp="E:0" />
        : p.k === 'town' ? <WheelCard w="item" title="Item wheel" />
        : <WheelCard w={'enc-' + p.id} title="Encounter wheel" />}
      <label>GM notes (shared)<textarea id="pnotes" placeholder="Encounters, NPCs, secrets…" value={notes} onChange={ev => setNotes(ev.target.value)} /></label>
      <div className="row" style={{ marginTop: 8 }}><button className="ghost sm" id="pn" onClick={() => { put('places', { id: sel, notes }); toast('Notes saved'); }}>Save notes</button></div>
    </>
  );
}
