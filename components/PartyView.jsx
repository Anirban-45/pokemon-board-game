'use client';
// Party page: one card per player with Pokémon (eggs sit in Pokémon slots), bag and badges.
import { BADGES, TYPES } from '@/lib/data';
import TypeIcon from './TypeIcon';
import FitName from './FitName';
import { PI, pn, monOf, itemOf, clampBP, fmtBP, tyAb, spr, ico, bimg, eggImg, EGGN, BCOL, GIFT, evosOf, slotsUsed, STARTERS, DEXN } from '@/lib/game';

// Bag items that can be dragged onto a Pokémon.
const IT = 'application/x-pbg-item', USABLE = { 'rare-candy': 'Drag onto one of your Pokémon: +1 BP', 'evolution-stone': 'Drag onto one of your Pokémon to evolve it', 'snag-machine': "Drag onto another player's Pokémon you beat to take it" };
import { useGame } from './GameProvider';
import { useEffect, useRef, useState } from 'react';

// Hide the 'At …' location when, at this card size, it would run into the avatar.
function useFitMeta(dep) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current; if (!box) return;
    const fit = () => {
      const m = box.querySelector('.pmeta'), a = box.querySelector('.av'); if (!m || !a) return;
      m.style.visibility = '';
      const mr = m.getBoundingClientRect(), ar = a.getBoundingClientRect();
      const clash = mr.left + m.scrollWidth > ar.left - 6 && mr.bottom > ar.top;
      m.style.visibility = clash ? 'hidden' : '';
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(box);
    return () => ro.disconnect();
  }, [dep]);
  return ref;
}

const Pack = () => <img className="packimg" src={(process.env.NEXT_PUBLIC_BASE_PATH || '') + '/backpack.png'} alt="" aria-hidden="true" />;

function PlayerCard({ t, ti }) {
  const g = useGame();
  const avpRef = useFitMeta(g.loc(t) + "|" + (t.av ? 1 : 0));
  const { col, loc, put, drop, toast, tcopy, setEdit, setItemFor, setMonFor, setSel, setDrawer, openWheel, go, tradeMon, room, setRoom, releaseFor, setAsk, needRoom, S } = g;
  // Full party: this card waits for a Pokémon to be released for the new arrival.
  const making = room?.tid === t.id, cardRef = useRef(null), [bye, setBye] = useState(-1), [arrive, setArrive] = useState(-1);
  useEffect(() => { if (making) cardRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [making, room?.id]);
  const release = i => { if (bye >= 0) return; const egg = /egg/.test(room.label), at = egg ? 2 : (t.team || []).length - 1; setBye(i);
    setTimeout(() => { releaseFor(i); setBye(-1); setArrive(at); setTimeout(() => setArrive(-1), 700); }, 600); };
  // Drag and drop for trades: a Pokémon card carries {tid, i}; empty slots and other Pokémon accept it.
  const DT = 'application/x-pbg-mon';
  // Using an item on a Pokémon: src = { tid, k (bag index), s (item slug) }, the target is this card's slot i.
  const applyItem = (src, i) => {
    const m = (t.team || [])[i], nm = m && (monOf(m)?.n || m.sp), it = itemOf(src.s), own = src.tid === t.id;
    const spend = x => { const k = x.bag.indexOf(src.s); if (k >= 0) x.bag.splice(k, 1); };
    if (!m) { toast('Drop ' + it.n + ' on a Pokémon'); return; }
    if (src.s === 'rare-candy') {
      if (!own) { toast('Rare Candy only works on your own Pokémon'); return; }
      if (clampBP(m.bp) >= 10) { toast(nm + ' is already at BP 10'); return; }
      const o = tcopy(t.id), x = tcopy(t.id); x.team[i].bp = clampBP((+x.team[i].bp || 5) + 1); spend(x); put('trainers', x);
      toast(nm + ' is now BP ' + fmtBP(x.team[i].bp), ['trainers', o]); return;
    }
    if (src.s === 'evolution-stone') {
      if (!own) { toast('The Evolution Stone only works on your own Pokémon'); return; }
      const ev = evosOf(m.id); if (!ev.length) { toast(nm + " can't evolve"); return; }
      const into = d => { const o = tcopy(t.id), x = tcopy(t.id); x.team[i] = { ...x.team[i], id: d.id, sp: d.n }; spend(x); put('trainers', x); toast(nm + ' evolved into ' + d.n + '!', ['trainers', o]); };
      if (ev.length === 1) into(ev[0]);
      else setAsk({ title: 'Evolve ' + nm + ' into…', body: 'Pick the evolution. The Evolution Stone is used up.', choices: ev.map(d => ({ label: d.n, img: spr(d.id), onPick: () => into(d) })) });
      return;
    }
    if (src.s === 'snag-machine') {
      if (own) { toast("Drop the Snag Machine on another player's Pokémon"); return; }
      const me = S.trainers.find(z => z.id === src.tid); if (!me) return;
      setAsk({ title: 'Snag ' + nm + '?', body: pn(me) + ' beat ' + pn(t) + " in a battle and takes the Pokémon they used. The Snag Machine is used up.", yes: 'Snag it', onYes: () => {
        const v0 = tcopy(t.id), me0 = tcopy(me.id), v = tcopy(t.id), got = v.team.splice(i, 1)[0]; if (got.lead && v.team.length) v.team[0].lead = 1; delete got.lead; delete got.fnt;
        const x = tcopy(me.id); spend(x); put('trainers', v);
        if (slotsUsed(x) >= 3) { put('trainers', x); needRoom({ tid: me.id, label: nm, img: spr(got.id), add: y => { y.team = (y.team || []).concat(got); }, cancel: () => { put('trainers', v0); put('trainers', me0); toast(nm + ' went back to ' + pn(t)); } }); return; }
        if (!(x.team || []).length) got.lead = 1; x.team = (x.team || []).concat(got); put('trainers', x); toast(pn(me) + ' snagged ' + nm + ' from ' + pn(t));
      } });
    }
  };
  const dropProps = i => ({
    onDragOver: ev => { if (ev.dataTransfer.types.includes(IT)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; ev.currentTarget.classList.add('dropok'); return; } if (ev.dataTransfer.types.includes(DT)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; ev.currentTarget.classList.add('dropok'); } },
    onDragLeave: ev => ev.currentTarget.classList.remove('dropok'),
    onDrop: ev => { ev.currentTarget.classList.remove('dropok'); const ir = ev.dataTransfer.getData(IT); if (ir) { ev.preventDefault(); applyItem(JSON.parse(ir), i); return; } const raw = ev.dataTransfer.getData(DT); if (!raw) return; ev.preventDefault(); tradeMon(JSON.parse(raw), { tid: t.id, i }); },
  });
  const c = col(t, ti), team = (t.team || []).slice(0, 3), bag = (t.bag || []).slice(0, 6), nb = (t.badges || []).filter(Boolean).length;
  const upd = fn => { const x = tcopy(t.id); fn(x); put('trainers', x); };
  const grantStarter = () => {
    const st = STARTERS[Math.floor(Math.random() * STARTERS.length)], dx = DEXN[st.n.toLowerCase()], m = { id: dx.id, sp: dx.n, bp: st.bp };
    const spend = y => { const j = (y.bag || []).indexOf('starter'); if (j >= 0) y.bag.splice(j, 1); };
    if (slotsUsed(t) >= 3) { needRoom({ tid: t.id, label: dx.n, img: spr(dx.id), add: y => { y.team = (y.team || []).concat(m); spend(y); } }); return; }
    const o = tcopy(t.id);
    upd(y => { spend(y); y.team = (y.team || []).concat(m); if (!y.team.some(z => z.lead)) y.team[0].lead = 1; });
    toast(`${dx.n} joined ${pn(t)}'s party!`, ['trainers', o]);
  };

  return (
    <article ref={cardRef} className="pc" style={{ '--pc': c }}>
      <div className="pch"><h3>{pn(t)}</h3>
        <div className="row" style={{ gap: 6 }}><button className="ghost sm" onClick={() => setEdit(tcopy(t.id))}>Edit</button><button className="ghost sm" onClick={() => { drop('trainers', t.id); toast(`Deleted ${pn(t)}`, ['trainers', t]); }}>Delete</button></div>
      </div>
      <div className="avp" ref={avpRef}>
        <div className="pmeta">At <button className="link" onClick={() => { setSel(loc(t)); setDrawer(true); go('/'); }}>{PI[loc(t)].n}</button></div>
        <label className="av avup" title={t.av ? 'Change the avatar picture' : 'Upload an avatar picture'}>
          {t.av ? <img src={t.av} alt="" /> : pn(t).slice(0, 1).toUpperCase()}
          <span className="avcam" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="13.2" r="3.4" fill="none" stroke="#fff" strokeWidth="2" /></svg></span>
          <input type="file" accept="image/*" aria-label={`Upload an avatar for ${pn(t)}`} onChange={async ev => { const f = ev.target.files?.[0]; ev.target.value = ''; if (!f) return; try { const av = await avatarOf(f); upd(x => { x.av = av; }); toast('New avatar for ' + pn(t)); } catch { toast("Couldn't read that picture"); } }} />
        </label>
        {t.av && <button className="avrm" aria-label={'Remove ' + pn(t) + "'s avatar picture"} title="Remove picture" onClick={() => { upd(x => { delete x.av; }); toast('Removed ' + pn(t) + "'s avatar"); }}>✕</button>}
      </div>
      <div className="mons"><RoomToast t={t} />{[0, 1, 2].map(i => {
        const m = team[i], ek = i - team.length, eg = !m && (t.eggs || [])[ek];
        if (eg) { const st = Math.min(EGGN, eg.st || 0), ok = st >= EGGN, left = EGGN - st; return (
          // Eggs sit in a Pokémon slot; the BP bar becomes a hatch counter.
          <div key={i} className={'slot' + (arrive === i ? ' arrive' : '')}>
            <div className="bp eggc"><span>{ok ? 'Ready!' : left + (left === 1 ? ' step' : ' steps')}</span>{!ok && <button aria-label="Add one step" title="Add a step by hand" onClick={() => { const n = Math.min(EGGN, st + 1); upd(x => { x.eggs[ek].st = n; }); if (n >= EGGN) toast(pn(t) + "'s egg is ready to hatch!"); }}>+</button>}</div>
            <button className="fnt" aria-label="Drop this egg" title="Drop this egg" onClick={() => { upd(x => x.eggs.splice(ek, 1)); toast('Egg dropped'); }}>✕</button>
            <button className={'mc eggmc' + (ok ? ' ready' : '')} title={ok ? 'Spin the Egg wheel to hatch it' : `Hatches in ${left} more ${left === 1 ? 'step' : 'steps'}`} aria-label={ok ? 'Egg ready: hatch it' : `Egg: ${st} of ${EGGN} steps`} onClick={() => { if (ok) openWheel('egg'); else toast(`This egg hatches in ${left} more ${left === 1 ? 'step' : 'steps'}`); }}>
              <div className="mtop"></div><div className="mbot"><b>{ok ? 'Hatch!' : 'Egg'}</b></div><img src={eggImg} alt="" />
              <div className="eggbar" role="progressbar" aria-valuemin="0" aria-valuemax={EGGN} aria-valuenow={st} aria-label="Egg steps"><i style={{ width: st / EGGN * 100 + '%' }}></i></div>
            </button>
          </div>); }
        if (!m) return <div key={i} className="slot" {...dropProps(-1)}><div className="bp"><span style={{ margin: 'auto' }}>BP –</span></div><button className="mc add" onClick={() => setMonFor({ tid: t.id, i: -1 })}>+ Add Pokémon</button></div>;
        const d = monOf(m), bp = clampBP(m.bp), nm = d?.n || m.sp || '?', t1 = d ? d.t[0] : (TYPES[m.ty] ? m.ty : ''), t2 = d ? (d.t[1] || '') : '';
        return (
          <div key={i} className={'slot' + (bye === i ? ' bye' : '') + (arrive === i ? ' arrive' : '')} {...dropProps(i)}>
            <div className="bp"><button aria-label={`Lower BP of ${nm}`} onClick={() => upd(x => { x.team[i].bp = clampBP((+x.team[i].bp || 5) - 0.5); })}>−</button><span>BP {fmtBP(bp)}</span><button aria-label={`Raise BP of ${nm}`} onClick={() => upd(x => { x.team[i].bp = clampBP((+x.team[i].bp || 5) + 0.5); })}>+</button></div>
            <button className="fnt" aria-pressed={!!m.fnt} aria-label={`${nm}: ${m.fnt ? 'fainted, tap to revive' : 'mark as fainted'}`} title={m.fnt ? 'Fainted. Tap to revive' : 'Mark as fainted'}
              onClick={() => { upd(x => { x.team[i].fnt = x.team[i].fnt ? 0 : 1; }); toast(`${nm} ${m.fnt ? 'is back on its feet' : 'fainted'}`); }}>{m.fnt ? 'KO' : 'OK'}</button>
            <button className={'mc' + (m.fnt ? ' ko' : '')} draggable onDragStart={ev => { ev.dataTransfer.setData(DT, JSON.stringify({ tid: t.id, i })); ev.dataTransfer.effectAllowed = 'move'; }} title={`Change or remove ${nm}. Drag onto another player's slot to trade`} aria-label={making ? `Release ${nm}` : `${nm}: change or remove`} style={{ '--t': TYPES[t1] || '#888', '--t2': TYPES[t2] || TYPES[t1] || '#888' }} onClick={() => making ? release(i) : setMonFor({ tid: t.id, i })}>
              <div className="mtop"></div><div className="mbot"><FitName n={nm} /></div>{d && <img src={spr(d.id)} alt={nm} loading="lazy" className={d.red ? 'redmon' : undefined} />}
              <div className="tys">{[t1, t2].filter(Boolean).map(x => <span key={x} className="tyc tylab" style={{ background: TYPES[x] }} title={x}><TypeIcon t={x} />{tyAb(x)}</span>)}</div>
            </button>
            <button className={'ball' + (m.lead ? ' on' : '')} aria-pressed={!!m.lead} aria-label={`Make ${nm} the lead`} title="Lead Pokémon" onClick={() => upd(x => x.team.forEach((y, j) => { y.lead = (j === i && !y.lead) ? 1 : 0; }))}></button>
          </div>);
      })}</div>
      <div className="bag"><Pack /><div className="bgrid">{[0, 1, 2, 3, 4, 5].map(k => {
        const x = bag[k];
        // Unopened gift boxes sit right after the items and lead to the Item wheel.
        if (x == null && k < bag.length + (t.gifts || 0)) return <button key={k} className="bc gift" title="Spin the Item wheel to see what is inside" aria-label={`Open ${pn(t)}'s gift box on the Item wheel`} onClick={() => openWheel('item')}><img src={GIFT} alt="" /><span>Open gift</span></button>;
        if (x == null) return <button key={k} className="bc empty" aria-label={`Add an item to ${pn(t)}'s bag`} onClick={() => setItemFor(t.id)}>+</button>;
        const it = itemOf(x), nm = it?.n || x;
        const drag = USABLE[x];
        // Starter Pokémon: tap to get a random Johto starter (asks to make room if the party is full).
        if (x === 'starter') return <button key={k} className="bc usable" title="Tap to get a random starter Pokémon" aria-label={`Use Starter Pokémon: a random starter joins ${pn(t)}'s party`} onClick={() => grantStarter()}>{it && <img src={ico(it.s)} alt="" />}<span>{nm}</span></button>;
        return <button key={k} className={'bc' + (drag ? ' usable' : '')} draggable={!!drag} onDragStart={drag ? ev => { ev.dataTransfer.setData(IT, JSON.stringify({ tid: t.id, k, s: x })); ev.dataTransfer.effectAllowed = 'copy'; } : undefined} title={drag ? drag + '. Tap to use it up' : `Use up ${nm}`} aria-label={`Use up ${nm}`} onClick={() => { const o = tcopy(t.id); upd(y => y.bag.splice(k, 1)); toast('Used up ' + nm, ['trainers', o]); }}>{it && <img src={ico(it.s)} alt="" />}<span>{nm}</span></button>;
      })}</div></div>
      <div className="bdg"><div className="bdgh"><span>League badges</span><span>{nb}/8</span></div>
        <div className="badges">{BADGES.map((b, i) => <button key={b} className={'bd ' + (t.badges?.[i] ? 'on' : '')} style={{ '--b': BCOL[i] }} title={`${b} Badge`} aria-label={`${b} Badge`} aria-pressed={!!t.badges?.[i]}
          onClick={() => upd(x => { x.badges = x.badges || [0, 0, 0, 0, 0, 0, 0, 0]; x.badges[i] = x.badges[i] ? 0 : 1; })}><img src={bimg(i)} alt="" /></button>)}</div></div>
    </article>
  );
}

/** Shown when nobody has joined yet: a starter trio, a short pitch and two ways in. */
function EmptyParty({ onAdd, onSample }) {
  const steps = [['Add players', 'One card for each person at the table.'], ['Pick Pokémon', 'Up to three each, with a lead and BP.'], ['Head out', 'Move everyone around the Johto map.']];
  return (
    <div className="pempty">
      <div className="pe-art" aria-hidden="true">
        {[152, 155, 158].map((id, i) => <span key={id} className="pe-mon" style={{ '--d': i * 0.35 + 's' }}><img src={spr(id)} alt="" /></span>)}
      </div>
      <h3>Your party is empty</h3>
      <p className="muted">Add a player for each person at the table. Everyone gets a trainer card with up to three Pokémon, a bag for items and their Gym badges.</p>
      <div className="row pe-acts"><button className="red" onClick={onAdd}>Add the first player</button><button className="ghost" onClick={onSample}>Try sample players</button></div>
      <ol className="pe-steps">{steps.map(([h, b], i) => <li key={h}><b><span>{i + 1}</span>{h}</b><small>{b}</small></li>)}</ol>
    </div>
  );
}

/** Shrinks an uploaded picture to a 160px square (centre crop) so it stays small in local storage. */
function avatarOf(file) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const N = 160, s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas'); c.width = c.height = N;
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, N, N);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); bad(new Error('bad image')); };
    img.src = url;
  });
}

/** Full party: a toast over the party until a Pokémon is released or the player cancels. */
function RoomToast({ t }) {
  const { room, setRoom, toast } = useGame(); if (!room || room.tid !== t.id) return null;
  return (
    <div className="roomt" role="status"><img src={room.img} alt="" />
      <span><b>Party full.</b> Tap a Pokémon to release it for {room.label}.</span>
      <button className="ghost sm" onClick={() => { setRoom(null); if (room.cancel) room.cancel(); else toast(pn(t) + ' kept their party'); }}>Cancel</button>
    </div>);
}

export default function PartyView() {
  const { S, setEdit, setDlg, addSample } = useGame();
  if (!S.trainers.length) return (
    <section id="v-party">
      <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ fontSize: 34 }}>The party</h2></div>
      <EmptyParty onAdd={() => setEdit('new')} onSample={addSample} />
    </section>
  );
  return (
    <section id="v-party">
      <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ fontSize: 34 }}>The party</h2><div className="row"><button className="ghost" onClick={() => setDlg('partyhelp')}>How it works</button><button className="red" id="addT" onClick={() => setEdit('new')}>Add player</button></div></div>
      <div className="trainers" id="trainers">
        {S.trainers.map((t, ti) => <PlayerCard key={t.id} t={t} ti={ti} />)}
      </div>
    </section>
  );
}
