'use client';
// Holds the whole game (players, places, wheels, turn) plus UI state shared between pages.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ENT } from '@/lib/data';
import { SAMPLE, PI, pn, colOf, locOf, walk, ents, entKeys, entName, makeEnts, itemOf, EGGN, readyEgg, uid } from '@/lib/game';

const KEY = 'johto.v1';
const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

function load() {
  let S = JSON.parse(JSON.stringify(SAMPLE));
  try { const j = localStorage.getItem(KEY); if (j) S = Object.assign(S, JSON.parse(j)); } catch {}
  S.wheels = S.wheels || {}; S.places = S.places || {};
  S.state = { ...SAMPLE.state, ...S.state, hof: Array.isArray(S.state?.hof) ? S.state.hof : [], ents: Array.isArray(S.state?.ents) ? S.state.ents : [] };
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
  const [sel, setSel] = useState('violet');
  const [drawer, setDrawer] = useState(false);
  const [curW, setCurW] = useState('event');
  const [res, setRes] = useState(null);          // last wheel result
  const [mover, setMover] = useState(null);      // player moved with the arrow keys
  const [steps, setSteps] = useState(0);
  const [F, setF] = useState({ my: '', opp: null, oppK: 'c', x2: 0, ox2: 0, oppName: '' }); // fight wheel
  const [dlg, setDlg] = useState(null);          // 'welcome' | 'credits' | 'champ' | 'share'
  const [edit, setEdit] = useState(null);        // trainer being edited (or new)
  const [itemFor, setItemFor] = useState(null);  // trainer id choosing an item
  const [monFor, setMonFor] = useState(null);    // { tid, i } choosing a Pokémon
  const view = useRef(null);                     // map pan/zoom, kept across pages

  useEffect(() => { const s = load(); ref.current = s; setS(s); }, []);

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
    walkTo(t, to, n) {
      const [o, ready] = walk(cur(), t, to, n); put('trainers', o);
      if (ready) setTimeout(() => toast('🥚 ' + pn(t) + "'s egg is ready to hatch!"), 0);
    },
    addItem(tid, slug) {
      const t = tcopy(tid); t.bag = (t.bag || []).slice(0, 6);
      if (t.bag.length >= 6) { toast('That bag is full (6 items)'); return false; }
      t.bag.push(slug); put('trainers', t); return true;
    },
    // Event wheel landed: set the event and drop its entities on the map.
    evSpin(name) {
      const S0 = cur(), ks = entKeys(name); let es = ents(S0).slice(), add = [];
      if (ks && !ks.includes('sudo')) { add = makeEnts(S0, ks); if (ks.includes('rocket')) es = es.filter(x => x.k !== 'rocket'); es = es.concat(add); }
      lastSpawn.current = add; setState({ ev: name, ents: es });
    },
    placeEnt(k, at) { const add = makeEnts(cur(), [k], at); lastSpawn.current = add; setState({ ents: ents(cur()).concat(add) }); return add; },
    dropEnt(id) { setState({ ents: ents(cur()).filter(x => x.id !== id) }); },
    moveEnt(id, to) { setState({ ents: ents(cur()).map(x => x.id === id ? { ...x, at: to } : x) }); },
    lastSpawn: () => lastSpawn.current,
    pickEgg(x, tid) {
      const t = tcopy(tid); t.eggs = (t.eggs || []).concat({ id: uid(), st: 0 }); put('trainers', t);
      setState({ ents: ents(cur()).filter(z => z.id !== x.id) }); toast(pn(t) + ' picked up the egg. ' + EGGN + ' steps to hatch');
    },
    hatch(tid, d, bp) {
      const t = tcopy(tid), k = readyEgg(t); if (k < 0 || (t.team || []).length >= 3) return false;
      t.eggs.splice(k, 1); const m = { id: d.id, sp: d.n, bp }; if (!(t.team || []).length) m.lead = 1;
      t.team = (t.team || []).concat(m); put('trainers', t); toast('🐣 The egg hatched into ' + d.n + ' for ' + pn(t)); return true;
    },
    showPlace(id) { setSel(id); setDrawer(true); const p = PI[id]; if (p && view.current) { view.current.cx = p.x; view.current.cy = p.y; } go('/'); },
    openWheel(w, opp) { setCurW(w); setRes(null); if (opp) setOppKey(opp, { ox2: 0 }); go('/wheels/'); },
    fightWith(name, bp) { setF(f => ({ ...f, oppName: name, opp: bp, oppK: 'c', ox2: 0 })); setCurW('fight'); setRes(null); },
    fightEnt(x) { const d = ENT[x.k]; setF(f => ({ ...f, oppName: d.id ? d.n : entName(x), opp: d.bp, oppK: 'c', ox2: 0 })); setCurW('fight'); setRes(null); go('/wheels/'); },
    nextTurn() {
      const S0 = cur(), gone = ents(S0).filter(x => x.k !== 'rocket').length;
      setState({ turn: (+S0.state.turn || 1) + 1, ents: ents(S0).filter(x => x.k === 'rocket') });
      if (gone) toast(gone + (gone === 1 ? ' map entity' : ' map entities') + ' cleared for the new turn');
    },
    prevTurn() { setState({ turn: Math.max(1, (+cur().state.turn || 1) - 1) }); },
    crown(tid) {
      const S0 = cur(), t = S0.trainers.find(x => x.id === tid); if (!t) return;
      const h = (S0.state.hof || []).slice(), last = h[h.length - 1];
      const o = { tid: t.id, name: pn(t), col: colOf(S0, t), team: (t.team || []).map(m => m.id).filter(Boolean).slice(0, 3), at: Date.now() };
      if (last && last.tid === t.id) h[h.length - 1] = o; else h.push(o);
      setState({ hof: h.slice(-20) }); setDlg('champ'); toast(pn(t) + ' is the new Champion!');
    },
    restart() {
      const S0 = cur();
      if (!S0.trainers.length) { toast('There are no players to clear'); return; }
      if (!confirm('Restart the game?\n\nThis removes every player, their party, bag and badges for everyone at the table. Place notes, house rules and wheels stay.')) return;
      commit(s => ({ ...s, trainers: [], state: { ...s.state, turn: 1, ev: '', ents: [] } }));
      setMover(null); setSteps(0); setF(f => ({ ...f, my: '' })); setRes(null);
      toast('Game restarted. Add players on the Party page.');
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [put, drop, toast, setState, commit, go]);

  function setOppKey(k, extra) { setF(f => ({ ...f, oppK: k, oppName: '', ...(extra || {}) })); }

  if (!S) return null;
  const value = {
    S, ...actions,
    sel, setSel, drawer, setDrawer, curW, setCurW, res, setRes, mover, setMover, steps, setSteps,
    F, setF, setOppKey, dlg, setDlg, edit, setEdit, itemFor, setItemFor, monFor, setMonFor, view,
    toastMsg, setToast,
    col: (t, i) => colOf(S, t, i), loc: t => locOf(S, t), itemOf,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
