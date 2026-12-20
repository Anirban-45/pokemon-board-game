'use client';
// Holds the whole game (players, places, wheels, turn) plus UI state shared between pages.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ENT } from '@/lib/data';
import { BLOCKERS, hasWater, RULES_SAMPLE, RULES_OLD, RADIO_W, isRadio, SAMPLE, START, PI, ADJ, DEXI, spr, ico, pn, colOf, locOf, walk, ents, entKeys, entName, makeEnts, itemOf, EGGN, readyEgg, slotsUsed, uid, FRONTIER, FRONTIER_UP, LANCE, E4_NEED, leagueOf, gateOf, REVIVE, SASH, bagCount, eggImg } from '@/lib/game';

const KEY = 'johto.v1';
const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

function load() {
  let S = JSON.parse(JSON.stringify(START));
  try { const j = localStorage.getItem(KEY); if (j) S = Object.assign(S, JSON.parse(j)); } catch {}
  if (S.state?.rules === RULES_OLD) S.state = { ...S.state, rules: RULES_SAMPLE };
  S.wheels = S.wheels || {}; S.places = S.places || {};
  S.state = { ...START.state, ...S.state, hof: Array.isArray(S.state?.hof) ? S.state.hof : [], ents: Array.isArray(S.state?.ents) ? S.state.ents : [] };
  return S;
}

export default function GameProvider({ children }) {
  const router = useRouter();
  const [S, setS] = useState(null);
  const ref = useRef(null);
  const [toastMsg, setToast] = useState(null);
  const tt = useRef();
  const lastSpawn = useRef([]);

  // UI state that several pages read or change
  const [sel, setSel] = useState('newbark');
  const [drawer, setDrawer] = useState(false);
  const [curW, setCurW] = useState('event'), [noRoutes, setNoRoutes] = useState(false);
  const [res, setRes] = useState(null);          // last wheel result
  const [mover, setMover] = useState(null);      // player moved with the arrow keys
  const [steps, setSteps] = useState(0);
  const [F, setF] = useState({ my: '', opp: null, oppK: 'c', x2: 0, ox2: 0, oppName: '', oppWho: '' }); // fight wheel
  const [ask, setAsk] = useState(null);          // in-app confirm: { title, body, yes, onYes }
  const [room, setRoom] = useState(null);        // full party: { tid, label, img, add(t), after() } waiting for a Pokémon to be released
  const roomRef = useRef(null); roomRef.current = room;
  const [dlg, setDlg] = useState(null);          // 'welcome' | 'credits' | 'champ' | 'share'
  const [edit, setEdit] = useState(null);        // trainer being edited (or new)
  const [itemFor, setItemFor] = useState(null);  // trainer id choosing an item
  const [monFor, setMonFor] = useState(null);    // { tid, i } choosing a Pokémon
  const [party, setParty] = useState(0);         // when the last celebration started (confetti)
  const [fx, setFx] = useState(null);            // map animation: { k: 'meteor', at } | { k: 'abduct', tid, from, to }
  const view = useRef(null);                     // map pan/zoom, kept across pages

  useEffect(() => { const s = load(); ref.current = s; setS(s); setSel(locOf(s, s.trainers[0] || {})); }, []);

  const toast = useCallback((m, undo) => {
    setToast({ m, undo: undo || null, k: Date.now() });
    clearTimeout(tt.current); tt.current = setTimeout(() => setToast(null), 6000);
  }, []);

  // Every change goes through commit so several updates in one click stack correctly.
  const commit = useCallback(fn => {
    const n = fn(ref.current); ref.current = n; setS(n);
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  }, []);
  const put = useCallback((c, o) => commit(S0 => {
    const S1 = { ...S0 };
    if (c === 'state') S1.state = o;
    else if (c === 'places' || c === 'wheels') S1[c] = { ...S0[c], [o.id]: o };
    else { const a = [...S0[c]], i = a.findIndex(x => x.id === o.id); i < 0 ? a.push(o) : (a[i] = o); S1[c] = a; }
    return S1;
  }), [commit]);
  const drop = useCallback((c, id) => commit(S0 => {
    if (c === 'wheels') { const w = { ...S0.wheels }; delete w[id]; return { ...S0, wheels: w }; }
    return { ...S0, [c]: S0[c].filter(x => x.id !== id) };
  }), [commit]);
  const setState = useCallback(patch => commit(S0 => ({ ...S0, state: { ...S0.state, ...patch } })), [commit]);
  const cur = () => ref.current;
  const tcopy = id => JSON.parse(JSON.stringify(cur().trainers.find(x => x.id === id)));

  const go = useCallback(path => router.push(path), [router]);

  const actions = useMemo(() => ({
    put, drop, toast, setState, tcopy, go,
    /** Move a player. Fire and the strange tree block their space; returns false when blocked. */
    walkTo(t, to, n) {
      const lg = leagueOf(cur());
      if (lg && !lg.run.done && lg.t.id === t.id && to !== locOf(cur(), t)) { toast(pn(t) + " is in the Elite Four challenge and can't leave until it ends"); return false; }
      // Silver is a blockade: a player on his spot can't leave until he goes (next turn) or they beat him.
      const from0 = locOf(cur(), t), sv = ents(cur()).find(x => x.k === 'silver' && x.at === from0 && from0 !== to);
      if (sv) { toast('⚔ Silver blocks ' + pn(t) + ' at ' + PI[from0].n + '. Beat him or wait for the next turn'); return false; }
      const bl = ents(cur()).find(x => BLOCKERS.includes(x.k) && x.at === to && !(x.k === 'fire' && hasWater(t)));
      if (!bl && ents(cur()).some(x => x.k === 'fire' && x.at === to)) setTimeout(() => toast(pn(t) + "'s Water Pokémon douses the fire, so they pass through " + PI[to].n), 0);
      if (bl) { toast((bl.k === 'fire' ? '🔥 Fire' : '🌳 A strange tree') + ' blocks ' + PI[to].n + '. ' + pn(t) + " can't go there" + (bl.k === 'fire' ? ' without a Water Pokémon' : '')); return false; }
      const from = locOf(cur(), t), [o, ready] = walk(cur(), t, to, n); put('trainers', o);
      if (ready) setTimeout(() => toast(pn(t) + "'s egg is ready to hatch!"), 0);
      if (from !== to && ents(cur()).some(x => x.k === 'silver' && x.at === to)) setTimeout(() => toast('⚔ ' + pn(t) + ' ran into Silver! Beat him or wait for the next turn to move on'), 0);
      // Leaving or arriving at a spot with an egg picks one up automatically
      // (covers a player who was already standing there when the egg spawned).
      const egs = ents(cur()).filter(x => x.k === 'egg' && (x.at === from || x.at === to) && !(x.by || []).includes(t.id));
      egs.forEach((eg, i) => setTimeout(() => actions.pickEgg(eg, t.id), i * 50));
      // Gift boxes work the same way: one per player while it stays on the map.
      const gfs = ents(cur()).filter(x => x.k === 'item' && (x.at === from || x.at === to) && !(x.by || []).includes(t.id));
      gfs.forEach((gf, i) => setTimeout(() => actions.pickGift(gf, t.id), (egs.length + i) * 50 + 60));
      const bs = ents(cur()).find(x => ['entei', 'raikou', 'suicune'].includes(x.k) && x.at === to);
      if (bs) setTimeout(() => toast('⚔ ' + entName(bs) + ' is at ' + PI[to].n + '! ' + pn(t) + ' can fight it from Place details'), (egs.length + gfs.length) * 50 + 120);
      return true;
    },
    /** Take a gift box: it waits as a highlighted bag slot until the Item wheel says what is inside. */
    pickGift(x, tid) {
      const t = tcopy(tid), e = ents(cur()).find(z => z.id === x.id); if (!e) return false;
      if ((e.by || []).includes(tid)) { toast(pn(t) + ' already took a gift box from here this turn'); return false; }
      if ((t.bag || []).length + (t.gifts || 0) >= 6) { toast('🎁 ' + pn(t) + "'s bag is full (6 items). Free a slot to take the gift box"); return false; }
      t.gifts = (t.gifts || 0) + 1; put('trainers', t);
      setState({ ents: ents(cur()).map(z => z.id === x.id ? { ...z, by: (z.by || []).concat(tid) } : z) });
      toast('🎁 ' + pn(t) + ' picked up a gift box. Open it from their bag on the Party page'); return true;
    },
    addItem(tid, slug) {
      const t = tcopy(tid); t.bag = (t.bag || []).slice(0, 6);
      if (t.bag.length >= 6) { toast('That bag is full (6 items)'); return false; }
      t.bag.push(slug); if (t.gifts > 0) t.gifts--; // an item fills an unopened gift box slot
      put('trainers', t); return true;
    },
    // Event wheel landed: just set the event; its result card places the entities on the map.
    evSpin(name) { lastSpawn.current = []; setState({ ev: name }); },
    /** Drop an event's entities on random places. */
    placeRandom(ks) {
      const S0 = cur(); let es = ents(S0).slice(); const used = new Set(), add = makeEnts(S0, ks);
      // Keep several entities of one event (the three beasts) on different places.
      add.forEach(x => { let n = 0; while (used.has(x.at) && n++ < 20) x.at = makeEnts(S0, [x.k])[0].at; used.add(x.at); });
      // One of each character at a time: a new Team Rocket, Silver or beast replaces the old one.
      const uniq = ['rocket', 'silver', 'entei', 'raikou', 'suicune'];
      es = es.filter(x => !(uniq.includes(x.k) && ks.includes(x.k)));
      lastSpawn.current = add; setState({ ents: es.concat(add) }); return add;
    },
    placeEnt(k, at) { const add = makeEnts(cur(), [k], at); lastSpawn.current = add; setState({ ents: ents(cur()).concat(add) }); return add; },
    dropEnt(id) { setState({ ents: ents(cur()).filter(x => x.id !== id) }); },
    moveEnt(id, to) {
      // A new landing spot means Team Rocket may steal again there.
      setState({ ents: ents(cur()).map(x => x.id === id ? { ...x, at: to, stole: [] } : x) });
      const e = ents(cur()).find(x => x.id === id), vs = cur().trainers.filter(t => locOf(cur(), t) === to);
      if (e?.k === 'rocket' && vs.length) setTimeout(() => toast('🚀 Team Rocket landed on ' + vs.map(pn).join(' and ') + ' at ' + PI[to].n + '! Steal from Place details'), 0);
    },
    /** Team Rocket steals the active Pokémon of a player on its spot (a Poké Doll is taken instead), then leaves the board. */
    rocketSteal(entId, tid) {
      const e = ents(cur()).find(x => x.id === entId), t = cur().trainers.find(x => x.id === tid); if (!e || !t) return;
      const doll = (t.bag || []).includes('poke-doll'), team = t.team || [], m = team[Math.max(0, team.findIndex(z => z.lead))];
      if (!doll && !m) { toast(pn(t) + ' has no Pokémon for Team Rocket to steal'); return; }
      setDrawer(false);
      setFx({ k: 'rocket', entId, tid, at: e.at, doll, img: doll ? ico('poke-doll') : spr(m.id), id: Date.now() }); go('/');
    },
    lastSpawn: () => lastSpawn.current,
    pickEgg(x, tid, ask) {
      const t = tcopy(tid), e = ents(cur()).find(z => z.id === x.id); if (!e) return false;
      if ((e.by || []).includes(tid)) { toast(pn(t) + ' already took an egg from here this turn'); return false; }
      if (slotsUsed(t) >= 3) {
        if (!ask) { toast(pn(t) + "'s party is full (3 slots). Take the egg from Place details to make room"); return false; }
        actions.needRoom({ tid, label: 'an egg', img: eggImg, add: y => { y.eggs = (y.eggs || []).concat({ id: uid(), st: 0 }); },
          after: () => { setState({ ents: ents(cur()).map(z => z.id === x.id ? { ...z, by: (z.by || []).concat(tid) } : z) }); toast(pn(t) + ' picked up an egg. ' + EGGN + ' steps to hatch'); } });
        return false;
      }
      t.eggs = (t.eggs || []).concat({ id: uid(), st: 0 }); put('trainers', t);
      // The egg stays on the map until the turn ends so every player can take one.
      setState({ ents: ents(cur()).map(z => z.id === x.id ? { ...z, by: (z.by || []).concat(tid) } : z) }); toast(pn(t) + ' picked up an egg. ' + EGGN + ' steps to hatch'); return true;
    },
    /** Full party: open the Party page so the player can release a Pokémon to make room for a new one. */
    needRoom(p) { setDrawer(false); setRoom({ ...p, id: Date.now() }); go('/party/'); },
    /** Release one Pokémon from the waiting player's party and let the new arrival take its slot. */
    releaseFor(i) {
      const r = roomRef.current; if (!r) return; const t = tcopy(r.tid), gone = t.team.splice(i, 1)[0]; if (!gone) return;
      if (gone.lead && t.team.length) t.team[0].lead = 1;
      r.add(t); if (!t.team.some(z => z.lead) && t.team.length) t.team[0].lead = 1;
      put('trainers', t); setRoom(null); r.after?.();
      toast((DEXI[gone.id]?.n || gone.sp) + ' was released. ' + r.label[0].toUpperCase() + r.label.slice(1) + ' joined ' + pn(t) + "'s party");
    },
    hatch(tid, d, bp) {
      const t = tcopy(tid), k = readyEgg(t); if (k < 0) return false;
      t.eggs.splice(k, 1); const m = { id: d.id, sp: d.n, bp }; if (!(t.team || []).length) m.lead = 1;
      t.team = (t.team || []).concat(m); put('trainers', t); toast('The egg hatched into ' + d.n + ' for ' + pn(t)); return true;
    },
    /** Meteor event: fly the map to the place and play the meteor strike. */
    meteor(at) { setSel(at); setDrawer(false); setFx({ k: 'meteor', at, id: Date.now() }); go('/'); },
    /** Aerodactyl Abduction: carry a player to a place (ignores roads and blockers). */
    abduct(tid, to) {
      const t = cur().trainers.find(x => x.id === tid); if (!t) return;
      setDrawer(false); setFx({ k: 'abduct', tid, from: locOf(cur(), t), to, id: Date.now() }); go('/');
    },
    /** Called by the map when an animation ends. */
    fxDone(f) {
      if (f?.k === 'abduct') { const t = tcopy(f.tid); t.loc = f.to; put('trainers', t); toast('Aerodactyl dropped ' + pn(t) + ' at ' + PI[f.to].n); }
      if (f?.k === 'rocket') {
        const t = tcopy(f.tid);
        if (f.doll) { const bag = t.bag || [], di = bag.indexOf('poke-doll'); if (di >= 0) bag.splice(di, 1); t.bag = bag; put('trainers', t); toast('🎎 ' + pn(t) + "'s Poké Doll fooled Team Rocket! They grabbed the doll and blasted off"); }
        else {
          const team = t.team || [], ai = Math.max(0, team.findIndex(z => z.lead)), [m] = team.splice(ai, 1);
          if (team.length && !team.some(z => z.lead)) team[0].lead = 1; t.team = team; put('trainers', t);
          toast('🚀 Team Rocket stole ' + pn(t) + "'s " + (m?.sp || DEXI[m?.id]?.n || 'Pokémon') + ' and blasted off!');
        }
        setState({ ents: ents(cur()).filter(x => x.id !== f.entId) });
      }
      if (f?.k === 'meteor') {
        // Direct hit: every Pokémon of a player on that spot faints. Next door: only their active (lead) Pokémon faints.
        const near = new Set((ADJ[f.at] || []).map(a => a.to)), hit = [], side = [];
        cur().trainers.forEach(t0 => {
          const l = locOf(cur(), t0), team = t0.team || []; if (!team.length || (l !== f.at && !near.has(l))) return;
          const t = tcopy(t0.id);
          if (l === f.at) { t.team = t.team.map(m => ({ ...m, fnt: 1 })); hit.push(pn(t)); }
          else { const li = Math.max(0, t.team.findIndex(m => m.lead)); t.team[li] = { ...t.team[li], fnt: 1 }; side.push(pn(t) + "'s " + (t.team[li].sp || DEXI[t.team[li].id]?.n || 'Pokémon')); }
          put('trainers', t);
        });
        const list = a => a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
        toast('☄️ A meteor crashed into ' + PI[f.at].n + '!' + (hit.length ? ' All of ' + list(hit) + "'s Pokémon" + ' fainted.' : '') + (side.length ? ' ' + list(side) + ' fainted from the blast.' : '') + (!hit.length && !side.length ? ' Nobody was hurt.' : ''));
      }
      setFx(null);
    },
    showPlace(id) { setSel(id); setDrawer(true); const p = PI[id]; if (p && view.current) { view.current.cx = p.x; view.current.cy = p.y; } go('/'); },
    openWheel(w, opp) {
      // During Radio Broadcast every encounter goes to the all-Pokémon wheel.
      if (w.startsWith('enc-') && isRadio(cur())) w = RADIO_W;
      setCurW(w); setRes(null); if (opp) setOppKey(opp, { ox2: 0 }); go('/wheels/'); },
    fightWith(name, bp) { setF(f => ({ ...f, oppName: name, oppWho: '', entId: '', opp: bp, oppK: 'c', ox2: 0 })); setCurW('fight'); setRes(null); },
    /** Battle Frontier: the player's Pokémon fights its own evolution, which gets +2 BP. */
    frontierFight(k, m, evo) { setF(f => ({ ...f, my: k, oppK: 'c', oppName: evo.n, oppWho: FRONTIER, entId: '', opp: Math.min(15, +m.bp + FRONTIER_UP), x2: 0, ox2: 0 })); setCurW('fight'); setRes(null); go('/wheels/'); },
    /** A player beat Silver: he leaves the map, which frees everyone he was blocking. */
    beatEnt(id) {
      const x = ents(cur()).find(z => z.id === id); if (!x || x.k !== 'silver') return;
      setState({ ents: ents(cur()).filter(z => z.id !== id) }); setTimeout(() => toast('🏆 Silver was beaten and left ' + PI[x.at].n), 0);
    },
    /** Trades: drop a Pokémon on another player's empty slot (to.i < 0) to give it, or on one of their Pokémon to swap. */
    tradeMon(from, to) {
      if (from.tid === to.tid && from.i === to.i) return;
      const a = tcopy(from.tid), b = from.tid === to.tid ? a : tcopy(to.tid); if (!a || !b) return;
      const ta = a.team || [], tb = b.team || [], m = ta[from.i]; if (!m) return;
      const nm = z => z?.sp || DEXI[z?.id]?.n || 'Pokémon', lead = t => { if (t.length && !t.some(z => z.lead)) t[0].lead = 1; };
      if (to.i < 0 || !tb[to.i]) {
        if (a !== b && slotsUsed(b) >= 3) { toast(pn(b) + "'s party is full"); return; }
        ta.splice(from.i, 1); m.lead = tb.length ? 0 : 1; tb.push(m);
        lead(ta); a.team = ta; b.team = tb; put('trainers', a); if (a !== b) put('trainers', b);
        toast('🔄 ' + pn(a) + ' gave ' + nm(m) + ' to ' + pn(b));
      } else {
        const n = tb[to.i], la = m.lead, lb = n.lead;
        ta[from.i] = { ...n, lead: la }; tb[to.i] = { ...m, lead: lb };
        a.team = ta; b.team = tb; put('trainers', a); if (a !== b) put('trainers', b);
        toast(a === b ? '↔ Swapped ' + nm(m) + ' and ' + nm(n) : '🔄 ' + pn(a) + ' and ' + pn(b) + ' traded ' + nm(m) + ' ⇄ ' + nm(n));
      }
    },
    fightEnt(x) { const d = ENT[x.k]; setF(f => ({ ...f, oppName: d.mon ? DEXI[d.mon].n : d.id ? d.n : entName(x), oppWho: d.mon ? d.n : '', entId: x.id, opp: d.bp, oppK: 'c', ox2: 0 })); setCurW('fight'); setRes(null); go('/wheels/'); },
    nextTurn() {
      const S0 = cur(), gone = ents(S0).filter(x => x.k !== 'rocket');
      setState({ turn: (+S0.state.turn || 1) + 1, ents: ents(S0).filter(x => x.k === 'rocket') });
      if (gone.length) {
        // Name what left, e.g. 'The egg and Entei left the map for the new turn'.
        const n = {}; gone.forEach(x => { const k = entName(x); n[k] = (n[k] || 0) + 1; });
        const nm = k => /^[A-Z]/.test(k) && !['Egg', 'Gift box', 'Fire'].includes(k) ? k : k.toLowerCase();
        const parts = Object.entries(n).map(([k, c]) => c > 1 ? c + ' ' + nm(k) + (k.endsWith('x') ? 'es' : 's') : (/^[A-Z]/.test(nm(k)) ? '' : 'the ') + nm(k));
        const list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0];
        toast(list[0].toUpperCase() + list.slice(1) + ' disappeared from the map for the new turn');
      }
    },
    prevTurn() { setState({ turn: Math.max(1, (+cur().state.turn || 1) - 1) }); },
    /** Open the Hall of Fame with confetti. */
    celebrate() { setDlg('champ'); setParty(Date.now()); },
    /** Crown a Champion. quiet: the Elite Four page celebrates itself, after its result card. */
    crown(tid, quiet) {
      const S0 = cur(), t = S0.trainers.find(x => x.id === tid); if (!t) return;
      const h = (S0.state.hof || []).slice(), last = h[h.length - 1];
      const o = { tid: t.id, name: pn(t), col: colOf(S0, t), team: (t.team || []).map(m => m.id).filter(Boolean).slice(0, 3), at: Date.now() };
      if (last && last.tid === t.id) h[h.length - 1] = o; else h.push(o);
      setState({ hof: h.slice(-20) }); if (quiet) return; actions.celebrate(); toast(pn(t) + ' is the new Champion!');
    },
    /** Elite Four challenge: pass the gate, choose opponents, record each fight. */
    leagueStart(tid) {
      const t = cur().trainers.find(x => x.id === tid), L = leagueOf(cur()); if (!t || (L && !L.run.done) || !gateOf(cur(), t).ok) return;
      setState({ league: { tid, beat: [], foe: null, done: '' } }); go('/elite-four/');
    },
    leaguePick(i) { const L = leagueOf(cur()); if (L && !L.run.done && L.run.foe == null && i < LANCE && !L.run.beat.includes(i)) setState({ league: { ...L.run, foe: i } }); },
    leagueResult({ win, i, foe }) {
      const L = leagueOf(cur()); if (!L || L.run.done || L.run.foe !== foe) return;
      if (win) {
        if (foe === LANCE) { setState({ league: { ...L.run, done: 'won' } }); actions.crown(L.t.id, true); return; }
        const beat = L.run.beat.concat(foe); setState({ league: { ...L.run, beat, last: null, foe: beat.length >= E4_NEED ? LANCE : null } }); return;
      }
      // Losing a fight makes that Pokémon faint for real; with nobody left the attempt is over, unless an item can still help.
      const t = tcopy(L.t.id); if (t.team?.[i]) t.team[i].fnt = 1; put('trainers', t);
      const over = !(t.team || []).some(m => m?.id && !m.fnt) && !bagCount(t, REVIVE) && !bagCount(t, SASH);
      setState({ league: { ...L.run, last: i, done: over ? 'lost' : '' } });
    },
    /** After a lost fight: move on without a Focus Sash. With nobody standing, this ends the attempt. */
    leagueNext() { const L = leagueOf(cur()); if (L && !L.run.done) setState({ league: { ...L.run, last: null, done: (L.t.team || []).some(m => m?.id && !m.fnt) ? '' : 'lost' } }); },
    /** Use a Revive on any fainted Pokémon, or a Focus Sash on the one that just lost. The item leaves the bag. */
    leagueItem(slug, i) {
      const L = leagueOf(cur()); if (!L || L.run.done) return false;
      const t = tcopy(L.t.id), k = (t.bag || []).findIndex(x => itemOf(x)?.s === slug), m = t.team?.[i];
      if (k < 0 || !m?.fnt || (slug === SASH && L.run.last !== i)) return false;
      t.bag.splice(k, 1); m.fnt = 0; put('trainers', t);
      if (L.run.last === i) setState({ league: { ...L.run, last: null } });
      const nm = m.sp || DEXI[m.id]?.n || 'The Pokémon'; toast(slug === SASH ? nm + ' held on with the Focus Sash! Spin again' : nm + ' was revived'); return true;
    },
    leagueQuit() { const L = leagueOf(cur()); if (L && !L.run.done) setState({ league: { ...L.run, done: 'lost', quit: 1 } }); },
    leagueClear() { setState({ league: null }); },
    /** Adds the sample players Sam and Alex (and a sample note), keeping everything already on the board. */
    addSample() {
      const x = JSON.parse(JSON.stringify(SAMPLE));
      commit(s => ({ ...s, trainers: [...s.trainers, ...x.trainers.filter(t => !s.trainers.some(y => y.id === t.id))], places: { ...x.places, ...s.places } }));
      setSel('violet'); toast('Added the sample players Sam and Alex');
    },
    restart() {
      const S0 = cur();
      if (!S0.trainers.length) { toast('There are no players to clear'); return; }
      setAsk({ title: 'Restart the game?', body: 'This removes every player, their party, bag and badges for everyone at the table. Place notes, house rules and wheels stay.', yes: 'Restart', onYes: () => {
      commit(s => ({ ...s, trainers: [], state: { ...s.state, loc: 'newbark', turn: 1, ev: '', ents: [], league: null } }));
      setSel('newbark'); setMover(null); setSteps(0); setF(f => ({ ...f, my: '' })); setRes(null);
      toast('Game restarted. Add players on the Party page.');
      } });
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [put, drop, toast, setState, commit, go]);

  function setOppKey(k, extra) { setF(f => ({ ...f, oppK: k, oppName: '', oppWho: '', entId: '', ...(extra || {}) })); }

  if (!S) return null;
  const value = {
    S, ...actions,
    sel, setSel, drawer, setDrawer, curW, setCurW, noRoutes, setNoRoutes, res, setRes, mover, setMover, steps, setSteps,
    F, setF, setOppKey, ask, setAsk, room, setRoom, dlg, setDlg, party, edit, setEdit, itemFor, setItemFor, monFor, setMonFor, view, fx,
    toastMsg, setToast,
    col: (t, i) => colOf(S, t, i), loc: t => locOf(S, t), itemOf,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
