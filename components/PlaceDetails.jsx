'use client';
// The "Place details" drawer: who is here, map entities, gym leader / Elite Four, wheel link and notes.
import { useEffect, useState } from 'react';
import { ENT, ELITE, LEAD, TYPES, BADGES } from '@/lib/data';
import TypeIcon from './TypeIcon';
import { PI, ADJ, DEXI, spr, trImg, bimg, tyAb, fmtBP, pn, ents, entName, entIc, EGGN, kindLabel, slotsUsed, RADIO_W, isRadio, isAllOut, ALLOUT_BP, evosOf, FRONTIER_UP, E4_NEED, leagueOf, gateOf } from '@/lib/game';
import { useGame } from './GameProvider';

export const Tags = ({ d }) => d.t.map(x => <span key={x} className="tag tylab" style={{ background: TYPES[x] }} title={x}><TypeIcon t={x} />{tyAb(x)}</span>);

function EliteCard() {
  const { setDlg } = useGame();
  return (
    <details className="leader eacc">
      <summary className="eacc-s"><div className="muted" style={{ fontWeight: 700 }}>Elite Four and Champion</div><i className="eacc-chev" aria-hidden="true" /><div className="eacc-hof"><button className="sm crownB" onClick={() => setDlg('champ')}><svg className="tro" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9.5 17h5" /></g></svg>Hall of Fame</button></div></summary>
      <div className="elist">{ELITE.map((x, i) => { const d = DEXI[x.id]; return (
        <div key={x.s} className={'erow' + (x.r === 'Champion' ? ' champ' : '')}>
          <img className="etr" src={trImg(x.s)} alt="" />
          <img className="emon" src={spr(d.id)} alt="" />
          <div className="eme"><div><b>{x.n}</b><span className="muted">{x.r === 'Champion' ? 'Champion' : 'Elite Four ' + (i + 1)}</span></div><span>{d.n}</span></div>
          <span className="lbp">BP {fmtBP(x.bp)}</span>
        </div>); })}</div>
    </details>
  );
}

/** The badge gate: checks the players standing at Victory Road and starts the challenge. */
function LeagueGate() {
  const { S, loc, col, mover, go, leagueStart } = useGame(), L = leagueOf(S);
  const [who, setWho] = useState('');
  const here = S.trainers.filter(x => loc(x) === 'victory');
  const t = here.find(x => x.id === who) || here.find(x => gateOf(S, x).ok) || here.find(x => x.id === mover) || here[0];
  if (L && !L.run.done) return (
    <div className="enc e4enc"><div><b>Fight the Elite Four</b><div className="encNote">{pn(L.t)} is in the challenge</div></div>
      <button className="sm encGo" onClick={() => go('/elite-four/')}>Continue the challenge</button></div>);
  const g = t && gateOf(S, t), miss = t ? BADGES.filter((_, i) => !t.badges?.[i]) : [];
  return (
    <div className="enc e4enc"><div><b>Fight the Elite Four</b><div className="encNote">Beat {E4_NEED} of the 4, then Champion Lance</div></div>
      {!t ? <p className="e4why">Move a player here to check their badges. All 8 are needed to enter.</p> : <>
        {here.length > 1 && <div className="row" role="group" aria-label="Who is challenging the Elite Four">{here.map(x => { const c = col(x, S.trainers.indexOf(x)), on = x === t; return <button key={x.id} className="sm" aria-pressed={on} style={{ background: on ? c : 'transparent', borderColor: c, color: on ? '#fff' : 'var(--ink)' }} onClick={() => setWho(x.id)}>{pn(x)}</button>; })}</div>}
        <div className="e4badges">{BADGES.map((b, i) => <img key={b} className={t.badges?.[i] ? 'on' : ''} src={bimg(i)} alt={b + (t.badges?.[i] ? ' Badge earned' : ' Badge missing')} title={b + ' Badge'} />)}</div>
        <p className={'e4why' + (g.ok ? '' : ' no')}>{g.badges < 8 ? <><b>{pn(t)} has {g.badges} of 8 badges.</b> {miss.length > 3 ? miss.length + ' still missing.' : 'Missing: ' + miss.join(', ') + '.'}</>
          : !g.alive ? <><b>{pn(t)} has no Pokémon that can battle.</b> Revive one first.</>
          : <><b>{pn(t)} has all 8 badges.</b> It’s one way: no moving on the map until the challenge ends.</>}</p>
        <button className={'sm encGo' + (g.ok ? ' red' : '')} disabled={!g.ok} onClick={() => leagueStart(t.id)}>{g.ok ? 'Start the challenge' : 'Gate closed'}</button></>}
    </div>);
}

function LeaderCard({ p }) {
  const { S } = useGame(), ao = isAllOut(S);
  const L = LEAD[p.id];
  return (
    <div className="leader">
      <div className="lhead">{L && <img src={trImg(L.s)} alt={p.g[0]} />}<div><div className="muted">Gym Leader</div><b className="lname">{p.g[0]}</b>
        <div className="lchips"><span className="tag tylab" style={{ background: TYPES[p.g[1]] }} title={p.g[1]}><TypeIcon t={p.g[1]} />{tyAb(p.g[1])}</span><span className="lbadge"><img src={bimg(p.g[2])} alt="" />{BADGES[p.g[2]]} Badge</span></div></div></div>
      {L && <div className="lmons">{L.m.map(m => { const d = DEXI[m.id]; return (
        <div key={m.id} className="lmon"><img src={spr(d.id)} alt="" /><div><b>{d.n}</b><div className="mty" style={{ justifyContent: 'start', marginTop: 2 }}><Tags d={d} /></div></div><span className="lbp" title={ao ? 'ALL OUT!: gym leaders fight at their best' : undefined}>BP {fmtBP(ao ? ALLOUT_BP : m.bp)}{ao ? ' 🔥' : ''}</span></div>); })}</div>}
      {L && ao && <div className="encNote">🔥 ALL OUT!: every gym leader's Pokémon is BP {ALLOUT_BP} this turn</div>}
    </div>
  );
}

function EntBlock({ id }) {
  const { S, col, loc, fightEnt, dropEnt, pickEgg, pickGift, rocketSteal, toast, mover, setMover, setSteps } = useGame();
  const here = ents(S).filter(x => x.at === id), onSpot = S.trainers.map((t, i) => [t, i]).filter(([t]) => loc(t) === id);
  if (!here.length) return null;
  return (
    <div className="entb"><div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>On this spot</div>
      {here.map(x => { const d = ENT[x.k] || {}, mv = x.k === 'rocket';
        const beast = ['entei', 'raikou', 'suicune'].includes(x.k) || x.k === 'silver', canFight = beast;
        const sub = mv ? 'Steals the active Pokémon of players here · a Poké Doll scares it off' : x.k === 'item' ? 'Every player can take one this turn. Open it from the bag' : x.k === 'fire' ? 'Blocks this space unless you have a Water Pokémon · gone next turn' : x.k === 'sudo' ? "Blocks this space. Can't be fought · gone next turn" : x.k === 'egg' ? 'Every player can take one this turn. Hatches after ' + EGGN + ' steps' : x.k === 'silver' ? 'Crobat, BP ' + fmtBP(d.bp) + " · players who run into him can't leave until they beat him · gone next turn" : beast ? 'BP ' + fmtBP(d.bp) + ' · only a player on this spot can fight it · gone next turn' : d.bp != null ? 'BP ' + fmtBP(d.bp) + ' · gone next turn' : 'Gone next turn';
        return (
          <div key={x.id} className="entr">
            <span className="eic" style={{ '--c': d.c }}><img src={entIc(x)} alt="" /></span>
            <div className="enm"><b>{entName(x)}</b><span className="muted">{sub}</span></div>
            <div className="enta">
              {canFight && <button className="sm entA" disabled={beast && !onSpot.length} title={beast && !onSpot.length ? 'A player has to be on this spot to fight it' : undefined} onClick={() => fightEnt(x)}>⚔ Fight</button>}
              {beast && !onSpot.length && <span className="muted entNote">No player here yet</span>}
              {mv && onSpot.map(([t, i]) => { const done = (x.stole || []).includes(t.id), doll = (t.bag || []).includes('poke-doll'); return (
                <button key={t.id} className="sm entA" style={{ background: col(t, i), borderColor: col(t, i) }} disabled={done || (!doll && !(t.team || []).length)}
                  title={done ? 'Already robbed on this spot' : doll ? pn(t) + ' has a Poké Doll: Team Rocket will take it and leave' : (t.team || []).length ? "Steal " + pn(t) + "'s active Pokémon" : pn(t) + ' has no Pokémon'}
                  onClick={() => rocketSteal(x.id, t.id)}>🚀 Steal from {pn(t)}{done ? ' ✓' : doll ? ' 🎎' : ''}</button>); })}
              {(x.k === 'item' || x.k === 'egg') && S.trainers.map((t, i) => (
                <button key={t.id} className="sm entA" style={{ background: col(t, i), borderColor: col(t, i) }}
                  disabled={(x.by || []).includes(t.id) || (x.k !== 'egg' && (t.bag || []).length + (t.gifts || 0) >= 6)}
                  title={(x.by || []).includes(t.id) ? pn(t) + ' already took one' : x.k === 'egg' ? (slotsUsed(t) >= 3 ? 'Party is full: release a Pokémon to take the egg' : 'Take an egg for ' + pn(t)) : ((t.bag || []).length + (t.gifts || 0) >= 6 ? 'Bag is full' : 'Take a gift box for ' + pn(t))}
                  onClick={() => { if (x.k === 'egg') pickEgg(x, t.id, true); else pickGift(x, t.id); }}>{pn(t)}{(x.by || []).includes(t.id) ? ' ✓' : ''}</button>))}
              {mv && <button className="sm entA" style={{ background: '#c0303a', borderColor: '#c0303a' }} disabled={mover === 'ent:' + x.id} onClick={() => { setMover('ent:' + x.id); setSteps(0); toast('Arrow keys now move Team Rocket'); }}>{mover === 'ent:' + x.id ? 'Moving with arrow keys' : 'Move with arrow keys'}</button>}
              <button className="ghost sm entA" aria-label={'Remove ' + entName(x)} onClick={() => { dropEnt(x.id); toast(entName(x) + ' removed'); }}>✕</button>
            </div>
          </div>);
      })}
    </div>
  );
}

/** Battle Frontier: players here can fight the evolution of one of their Pokémon (+2 BP); a win evolves it. */
function FrontierCard({ id }) {
  const { S, loc, frontierFight } = useGame();
  const here = S.trainers.filter(t => loc(t) === id);
  return (
    <div className="card frc">
      <h3>🏟️ Evolution challenge</h3>
      <p className="muted">Fight your Pokémon's evolution at +{FRONTIER_UP} BP. Win and your Pokémon evolves.</p>
      {!here.length && <div className="entNote">No player here yet</div>}
      {here.map(t => { const ms = (t.team || []).map((m, i) => ({ m, k: t.id + ':' + i })).filter(x => x.m?.id && !x.m.fnt && evosOf(x.m.id).length); return (
        <div key={t.id} className="frp"><b>{pn(t)}</b>
          {ms.length ? ms.map(x => evosOf(x.m.id).map(e => (
            <button key={x.k + e.id} className="ghost frb" onClick={() => frontierFight(x.k, x.m, e)}>
              <img src={spr(x.m.id)} alt="" /><span>{DEXI[x.m.id]?.n} <i>→</i> {e.n}</span><small>BP {fmtBP(Math.min(15, +x.m.bp + FRONTIER_UP))}</small><img src={spr(e.id)} alt="" />
            </button>))) : <span className="muted">No Pokémon that can evolve</span>}
        </div>); })}
    </div>
  );
}

function WheelCard({ w, title, opp, off, note }) {
  const { openWheel } = useGame();
  return (
    <div className={'enc' + (off ? ' off' : '')}><div><b>{title}</b>{off ? <div className="encOff">{off}</div> : note && <div className="encNote">{note}</div>}</div>
      <button className="sm encGo" disabled={!!off} title={off || undefined} onClick={() => openWheel(w, opp)}>Open wheel</button></div>);
}

export default function PlaceDetails() {
  const { S, sel, col, loc, walkTo, setState, put, toast } = useGame();
  const p = PI[sel];
  const [notes, setNotes] = useState(S.places[sel]?.notes || '');
  useEffect(() => { setNotes(S.places[sel]?.notes || ''); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  if (!p) return null;
  // Some events close parts of the map for the turn.
  const ev = String(S.state.ev || '').toLowerCase();
  const noCatch = /ball shortage/.test(ev) ? '🚫 Ball Shortage: no catching Pokémon this turn' : '';
  const noGym = /stat holiday/.test(ev) ? '🚫 Stat Holiday: gyms are closed this turn' : '';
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
            {S.trainers.length > 1 && <button className="ghost sm" id="allHere" onClick={() => { const ok = S.trainers.filter(t => loc(t) !== sel).map(t => walkTo(t, sel)).every(Boolean); if (ok) toast('Everyone moved to ' + p.n); }}>Move everyone here</button>}
          </div>
        </> : <button id="here" onClick={() => setState({ loc: sel })}>Move party here</button>}
      </div>
      <EntBlock id={sel} />
      {sel === 'frontier' && <FrontierCard id={sel} />}
      {p.g && <LeaderCard p={p} />}
      {p.k === 'elite' && <><LeagueGate /><EliteCard /></>}
      {p.k === 'gym' ? <WheelCard w="fight" title={'Fight ' + p.g[0]} opp={'L:' + p.id} off={noGym} />
        : p.k === 'elite' ? null
        : p.k === 'town' ? (p.id === 'newbark' ? <WheelCard w="item-newbark" title="Item wheel" note="Can also give a starter Pokémon" /> : <WheelCard w="item" title="Item wheel" />)
        : (isRadio(S) ? <WheelCard w={RADIO_W} title="Radio Broadcast wheel" note="Every wild Pokémon can appear this turn" off={noCatch} />
          : <WheelCard w={'enc-' + p.id} title="Encounter wheel" off={noCatch} />)}
      <label>GM notes (shared)<textarea id="pnotes" placeholder="Encounters, NPCs, secrets…" value={notes} onChange={ev => setNotes(ev.target.value)} /></label>
      <div className="row" style={{ marginTop: 8 }}><button className="ghost sm" id="pn" onClick={() => { put('places', { id: sel, notes }); toast('Notes saved'); }}>Save notes</button></div>
    </>
  );
}
