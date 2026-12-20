'use client';
// The Elite Four page. During a challenge: beat two of the Elite Four → Champion Lance → the Hall of Fame pop-up.
// Otherwise it shows who is waiting and how it works.
// Challenges start from the badge gate in the Victory Road sidebar (PlaceDetails).
// The run itself lives in the saved game (S.state.league, see lib/game.js), so a reload picks up where it stopped.
import { useEffect, useRef, useState } from 'react';
import { ELITE } from '@/lib/data';
import { DEXI, LANCE, E4_NEED, leagueOf, REVIVE, SASH, bagCount, monOf, spr, ico, trImg, pn, fmtBP, reduceM, onSpace } from '@/lib/game';
import { useGame } from './GameProvider';
import { Tags } from './PlaceDetails';

const nameOf = m => monOf(m)?.n || m.sp || 'Pokémon';
const Mon = ({ id, m, ...p }) => { const d = m ? monOf(m) : DEXI[id]; return d ? <img src={spr(d.id)} alt="" className={d.red ? 'redmon' : undefined} {...p} /> : null; };

/** Where the run is: two fights, Lance, Hall of Fame. */
function Steps({ at, lost }) {
  const l = [...Array.from({ length: E4_NEED }, (_, i) => 'Elite Four ' + (i + 1) + ' of ' + E4_NEED), 'Champion Lance', 'Hall of Fame'];
  return <ol className="e4steps">{l.map((n, i) => <li key={n} className={i < at ? 'ok' : i === at ? (lost ? 'bad' : 'on') : ''} aria-current={i === at ? 'step' : undefined}><i>{i < at ? '✓' : lost && i === at ? '✕' : i + 1}</i><span>{n}</span></li>)}</ol>;
}

/** The player's Pokémon. With onPick they are buttons for choosing who fights. */
function Team({ t, sel, onPick, off, onRevive }) {
  const team = t.team || [], rev = onRevive ? bagCount(t, REVIVE) : 0;
  return <div className="e4team">{team.map((m, i) => { const d = monOf(m), out = !!m.fnt; return (
    <div key={i} className="e4row"><button className={'e4mon' + (out ? ' ko' : '')} aria-pressed={onPick ? sel === i : undefined} disabled={!onPick || off || out} onClick={() => onPick?.(i)}>
      <Mon m={m} /><span><b>{nameOf(m)}</b><small>{out ? 'Fainted' : 'BP ' + fmtBP(+m.bp)}</small></span>{d && <span className="mty"><Tags d={d} /></span>}
    </button>{out && rev > 0 && <button className="sm e4rev" aria-label={'Use a Revive on ' + nameOf(m)} onClick={() => onRevive(i)}><img src={ico(REVIVE)} alt="" />Revive</button>}</div>); })}</div>;
}

/** Items in the bag that work here. */
function BagNote({ t }) {
  const l = [[REVIVE, 'Revive'], [SASH, 'Focus Sash']].map(([s, n]) => [s, n, bagCount(t, s)]).filter(x => x[2]);
  return l.length ? <div className="e4bag">{l.map(([s, n, c]) => <span key={s}><img src={ico(s)} alt="" />{n} ×{c}</span>)}</div> : null;
}

function How() {
  return (
    <div className="card e4box"><h3>How it works</h3>
      <ol className="e4rules"><li>Pick any {E4_NEED} of the Elite Four and beat them one at a time.</li><li>Then face Champion Lance.</li><li>A Pokémon that loses a fight faints. Send the next one against the same opponent.</li><li>A Revive or Focus Sash in the bag can be used during the challenge.</li><li>It’s one way: no moving on the map until it ends. If every Pokémon faints, the attempt fails.</li></ol></div>);
}

const Foe = ({ x }) => { const d = DEXI[x.id]; return <><span className="e4pics"><img src={trImg(x.s)} alt="" /><Mon id={x.id} /></span><b>{x.n}</b><small>{d.n}</small><span className="mty"><Tags d={d} /></span></>; };

/** No challenge running: who is waiting, and the way to Victory Road. */
function Idle() {
  const { showPlace } = useGame();
  return (
    <div className="e4two">
      <div className="card e4box"><h2>Who is waiting</h2>
        <div className="e4foes">{ELITE.map((x, i) => <div key={x.s} className={'e4foe' + (i === LANCE ? ' e4lance' : '')}><span className="lbp">BP {fmtBP(x.bp)}</span><Foe x={x} /></div>)}</div></div>
      <div className="dside"><How />
        <div className="card e4box"><h3>Ready to challenge them?</h3><p className="muted">The badge check is at Victory Road. A player needs all 8 badges to enter.</p><button className="red" onClick={() => showPlace('victory')}>Go to Victory Road</button></div></div>
    </div>
  );
}

function Pick({ t, run }) {
  const { leaguePick, leagueItem } = useGame(), left = [0, 1, 2, 3].filter(i => !run.beat.includes(i));
  return (<div className="e4two">
    <div className="card e4box">
      <div className="e4head"><h2>{run.beat.length ? 'Choose your next opponent' : 'Choose your first opponent'}</h2><button className="ghost sm" onClick={() => leaguePick(left[Math.floor(Math.random() * left.length)])}>🎲 Pick at random</button></div>
      <div className="e4foes">{ELITE.slice(0, LANCE).map((x, i) => { const done = run.beat.includes(i); return (
        <button key={x.s} className={'e4foe' + (done ? ' done' : '')} disabled={done} onClick={() => leaguePick(i)}>
          <span className="lbp">{done ? 'Beaten' : 'BP ' + fmtBP(x.bp)}</span>
          <Foe x={x} />
        </button>); })}</div>
    </div>
    <div className="dside"><div className="card e4box"><h3>{pn(t)}’s team</h3><Team t={t} onRevive={i => leagueItem(REVIVE, i)} /><BagNote t={t} /></div><How /></div>
  </div>);
}

function Fight({ t, run, foe, onDone }) {
  const x = ELITE[foe], d = DEXI[x.id], team = t.team || [];
  const { leagueResult, leagueNext, leagueItem, celebrate } = useGame();
  const [mi, setMi] = useState(-1), [x2, setX2] = useState([0, 0]), [rot, setRot] = useState(0), [spin, setSpin] = useState(false), [end, setEnd] = useState(null);
  // A lost fight waits for a decision (also after a reload): Focus Sash, Revive, or send the next one.
  const fell = end ? (end.win ? -1 : end.i) : run.last ?? -1, alive = team.filter(y => !y.fnt).length;
  const sash = fell >= 0 && !run.done && bagCount(t, SASH) > 0, rev = !run.done && bagCount(t, REVIVE) > 0;
  const can = i => team[i] && !team[i].fnt, ld = team.findIndex(m => m.lead && !m.fnt);
  const cur = end ? end.i : fell >= 0 ? fell : can(mi) ? mi : ld >= 0 ? ld : team.findIndex(m => !m.fnt), m = team[cur];
  const tm = useRef(), pend = useRef(null);
  // Leaving the page mid-spin doesn't dodge the result.
  useEffect(() => () => { clearTimeout(tm.current); const p = pend.current; if (p) { pend.current = null; leagueResult(p); if (p.win && p.foe === LANCE) celebrate(); } }, [leagueResult, celebrate]);
  // On a phone the result sits below the wheel, so bring it into view.
  const out = useRef(null);
  useEffect(() => { if (end) out.current?.scrollIntoView({ block: 'nearest', behavior: reduceM() ? 'auto' : 'smooth' }); }, [end]);
  const a = (+m?.bp || 0) * (x2[0] ? 2 : 1), b = x.bp * (x2[1] ? 2 : 1), p = a / (a + b), deg = p * 360;
  const go = () => {
    if (spin || end || fell >= 0 || !m) return;
    const win = Math.random() < p, c = win ? deg / 2 + (Math.random() - 0.5) * deg * 0.6 : deg + (360 - deg) / 2 + (Math.random() - 0.5) * (360 - deg) * 0.6;
    const res = { win, i: cur, foe }; pend.current = res; setSpin(true);
    setRot(r => r + 360 * 5 + ((360 - c - r % 360) % 360 + 360) % 360);
    tm.current = setTimeout(() => { pend.current = null; setSpin(false); setEnd(res); leagueResult(res); }, reduceM() ? 60 : 4300);
  };
  const next = () => { if (end?.win || run.done) { onDone(); return; } setEnd(null); setMi(-1); leagueNext(); if (!alive) onDone(true); };
  const use = (slug, i) => { if (leagueItem(slug, i) && i === fell) { setEnd(null); setMi(i); } };
  const key = useRef(); key.current = () => end?.win || fell >= 0 ? (end?.win || !(sash || (!alive && rev)) ? next() : null) : go();
  useEffect(() => onSpace(() => key.current()), []);
  const at = g => [Math.sin(g * Math.PI / 180) * 100, -Math.cos(g * Math.PI / 180) * 100], [ex, ey] = at(deg);
  const slice = (g0, sw, col, lab, pic) => { const [q0, r0] = at(g0), [q1, r1] = at(g0 + sw), mid = g0 + sw / 2, L = mid > 180; return (
    <g><path d={`M0 0L${q0} ${r0}A100 100 0 ${sw > 180 ? 1 : 0} 1 ${q1} ${r1}Z`} fill={col} stroke="#fff" strokeWidth="1.5" />
      <g transform={`rotate(${mid})`}><image href={pic} x="-15" y="-62" width="30" height="30" /><text transform={`translate(0 -92) rotate(${L ? 90 : -90})`} textAnchor={L ? 'start' : 'end'} dominantBaseline="middle" fontSize="10" className="wl">{lab.slice(0, 9)}</text></g></g>); };
  const champ = foe === LANCE, busy = spin || !!end || fell >= 0;
  return (
    <div className="e4two">
      <div className={'card e4box' + (champ ? ' e4champ' : '')}>
        <h2>{champ ? 'Champion Lance' : 'Elite Four ' + x.n}</h2>
        <div className="vs">
          <div className="vside" style={{ '--c': '#e2a613' }}><div className="vtag">{pn(t)}</div>{m && <><Mon m={m} className="e4big" /><b>{nameOf(m)}</b><span className="lbp">BP {fmtBP(+m.bp)}</span></>}
            <button className="x2b" aria-pressed={!!x2[0]} disabled={busy} onClick={() => setX2([x2[0] ? 0 : 1, x2[1]])}>×2 type advantage</button></div>
          <div className="vmid"><div className="vsb">VS</div><div className="vpct">{Math.round(p * 100)}%</div><div className="muted">to win</div></div>
          <div className="vside" style={{ '--c': '#8d97ab' }}><div className="vtag">{x.n}</div><Mon id={x.id} className="e4big" /><b>{d.n}</b><span className="lbp">BP {fmtBP(x.bp)}</span>
            <button className="x2b" aria-pressed={!!x2[1]} disabled={busy} onClick={() => setX2([x2[0], x2[1] ? 0 : 1])}>×2 type advantage</button></div>
        </div>
        <div className="wwrap e4wheel"><div className="wptr" aria-hidden="true"></div>
          <svg viewBox="-104 -104 208 208" className="wsvg" role="img" aria-label={`Fight wheel: ${Math.round(p * 100)}% for ${pn(t)}`}>
            <g id="wheel" style={{ transform: `rotate(${rot}deg)`, transitionDuration: spin ? undefined : '0s' }}>{m && slice(0, deg, '#e2a613', pn(t), spr(monOf(m)?.id))}{slice(deg, 360 - deg, '#8d97ab', x.n, spr(d.id))}<circle r="100" fill="none" stroke="var(--ink)" strokeWidth="4" /></g></svg>
          <button className="wspin" id="spin" disabled={busy || !m} onClick={go}>Spin</button></div>
      </div>
      <div className="dside">
        <div className="card e4box" aria-live="polite" ref={out}>{end?.win ? <><h3>{champ ? 'Lance is beaten!' : x.n + ' is beaten!'}</h3><p className="muted">{champ ? pn(t) + ' is the new Champion.' : nameOf(team[end.i]) + ' takes the win.'}</p><button className="red" onClick={next}>{champ ? 'Enter the Hall of Fame' : 'Continue'}</button></>
          : fell >= 0 ? <><h3>{nameOf(team[fell])} fainted</h3>
            <p className="muted">{alive ? alive + ' Pokémon left. Send the next one against ' + x.n + '.' : run.done ? pn(t) + ' has no Pokémon left to battle.' : 'Nobody is left standing. ' + (sash ? 'Use the Focus Sash' + (rev ? ' or a Revive' : '') : 'Use a Revive') + ' to keep going.'}</p>
            <div className="row">{sash && <button className="crownB e4use" onClick={() => use(SASH, fell)}><img src={ico(SASH)} alt="" />Use Focus Sash and spin again</button>}
              <button className={sash || (!alive && rev) ? 'ghost' : 'red'} onClick={next}>{alive ? 'Send the next Pokémon' : run.done ? 'See how it ended' : 'End the attempt'}</button></div></>
          : <><h3>Result</h3><p className="muted">{spin ? 'Spinning…' : !m ? (rev ? 'No Pokémon can battle. Use a Revive, or give up.' : 'No Pokémon can battle. Revive one on the Party page, or give up.') : 'Choose who fights, then spin. If your Pokémon loses, it faints.'}</p></>}</div>
        <div className="card e4box"><h3>{pn(t)}’s team</h3><Team t={t} sel={cur} onPick={setMi} off={busy} onRevive={spin || end?.win ? null : i => use(REVIVE, i)} /><BagNote t={t} /></div>
        <How />
      </div>
    </div>
  );
}

function Failed({ t, run }) {
  const { leagueClear, showPlace } = useGame(), f = ELITE[run.foe];
  return (
    <div className="card e4box e4mid">
      <h2>Challenge failed</h2>
      {f && <div className="e4last"><img src={trImg(f.s)} alt="" /><Mon id={f.id} /></div>}
      <p>{run.quit ? `${pn(t)} gave up the challenge${run.beat.length ? ' after beating ' + run.beat.map(i => ELITE[i].n).join(' and ') : ''}.`
        : `${f ? f.n + ' knocked out ' : 'That was '}${pn(t)}’s last Pokémon${run.beat.length ? ', after ' + run.beat.map(i => ELITE[i].n).join(' and ') + ' had been beaten' : ''}.`}</p>
      <p className="muted">The next attempt starts over, with every opponent back. Fainted Pokémon stay fainted until they are revived.</p>
      <button className="red" onClick={() => { leagueClear(); showPlace('victory'); }}>Back to Victory Road</button>
    </div>
  );
}

export default function LeagueView() {
  const { S, leagueQuit, leagueClear, celebrate, setDlg, go, setAsk } = useGame();
  const L = leagueOf(S), run = L?.run, t = L?.t;
  // The finished fight stays on screen until the player presses Continue, even though the run has already moved on.
  const [hold, setHold] = useState(null);
  const foe = hold ?? (run && !run.done ? run.foe : null);
  useEffect(() => { if (run && !run.done && run.foe != null) setHold(h => h ?? run.foe); }, [run]);
  useEffect(() => { if (!run) setHold(null); }, [run]);
  const idle = !run || (run.done === 'won' && hold == null);
  const at = !run ? 0 : hold === LANCE ? E4_NEED : hold != null ? run.beat.filter(i => i !== hold).length : run.beat.length;
  // After Lance: back to the region map first, then the Hall of Fame opens there with confetti (once this page is gone).
  const won = useRef(false);
  useEffect(() => () => { if (won.current) { won.current = false; leagueClear(); celebrate(); } }, [leagueClear, celebrate]);
  const onDone = over => { if (run.done === 'won') { won.current = true; go('/'); return; } setHold(over || run.done || run.foe == null ? null : run.foe); };
  return (
    <section id="v-league">
      <div className="e4top"><div><small>Indigo Plateau</small><h1>Elite Four challenge</h1></div>
        <div className="row"><button className="sm crownB" onClick={() => setDlg('champ')}><svg className="tro" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9.5 17h5" /></g></svg>Hall of Fame</button>{run && !run.done && <button className="ghost sm" onClick={() => setAsk({ title: `Give up ${pn(t)}'s challenge?`, body: 'This counts as a failed attempt.', yes: 'Give up', onYes: () => { setHold(null); leagueQuit(); } })}>Give up</button>}</div></div>
      {idle ? <Idle /> : <><Steps at={at} lost={run.done === 'lost' && hold == null} />
        {foe != null ? <Fight key={foe} t={t} run={run} foe={foe} onDone={onDone} /> : run.done ? <Failed t={t} run={run} /> : <Pick t={t} run={run} />}</>}
    </section>
  );
}
