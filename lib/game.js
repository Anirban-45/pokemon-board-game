// Pure game helpers shared by every page: lookups, roads, wheels and entities.
import { DEX, RETIRED, ITEMS, P, R, ENT, EVENT_ENTS, ELITE, LEAD, WPRE, EPRE, TIERS, LEGS as LEGA, EVO } from './data';
import { SPR, ICO, BIMG, EIMG, TR } from './sprites';

export const uid = () => Math.random().toString(36).slice(2, 10);
export const png = b64 => 'data:image/png;base64,' + b64;
export const spr = id => png(SPR[id]);
export const SPR_HAS = id => !!SPR[id];
export const ico = k => png(ICO[k]);
export const bimg = i => png(BIMG[i]);
export const trImg = k => png(TR[k]);
export const eggImg = png(EIMG.egg);

export const DEXI = Object.fromEntries([...RETIRED, ...DEX].map(d => [d.id, d]));
export const DEXN = Object.fromEntries([...RETIRED, ...DEX].map(d => [d.n.toLowerCase(), d]));
// Lake of Rage special: same Pokédex entry as Gyarados, drawn with a red tint (.redmon).
DEXN['red gyarados'] = { ...DEXI[130], n: 'Red Gyarados', red: 1 };
// Starter Pokémon: only on New Bark Town's Item wheel. Tapped in the bag, it gives a random Johto starter.
ITEMS.push({ s: 'starter', n: 'Starter Pokémon' });
ICO.starter = ICO['poke-ball'];
export const STARTERS = [{ n: 'Chikorita', bp: 3 }, { n: 'Cyndaquil', bp: 3 }, { n: 'Totodile', bp: 3 }];
export const NB_ITEM_W = 'item-newbark';
WPRE[NB_ITEM_W] = { n: 'Item wheel · New Bark Town', e: [...WPRE.item.e, 'Starter Pokémon'] };
export const ITN = {};
ITEMS.forEach(i => { ITN[i.s] = i; ITN[i.n.toLowerCase()] = i; });
/** The Pokédex number players see, such as #007. Retired Pokémon have none. */
export const dexNo = d => d?.no ? '#' + String(d.no).padStart(3, '0') : '';
/** Short form of a regional name: Alolan Exeggutor → A. Exeggutor. Other names stay as they are. */
export const abName = n => String(n).replace(/^(Alolan|Galarian|Hisuian) /, m => m[0] + '.\u00a0');
export const PI = Object.fromEntries(P.map(p => [p.id, p]));
export const LEGS = new Set(LEGA);
export const DIA = P.filter(p => p.k === 'route' || p.k === 'mark');
export const EGGN = 10;
export const BCOL = ['#8fa3bf', '#d94b4b', '#e7b22b', '#6a5acd', '#b5651d', '#9aa6b2', '#5fc3e4', '#3b3b4f'];
export const COLS = [['#4f9a45', 'Green'], ['#d4493b', 'Red'], ['#3f63d0', 'Blue'], ['#e08a2c', 'Orange'], ['#8a3fbf', 'Purple'], ['#cf4f8e', 'Pink'], ['#2e9488', 'Teal'], ['#c9961c', 'Yellow'], ['#8a5a3a', 'Brown'], ['#5f6a7d', 'Grey']];
// Players saved with the old, brighter palette show in the matching new colour.
const OLDCOL = { '#4fae5a': '#4f9a45', '#ef5a5f': '#d4493b', '#3f8fe0': '#3f63d0', '#f7a13a': '#e08a2c', '#8a5cd6': '#8a3fbf', '#e0559a': '#cf4f8e' };
// Map item spawns are a mystery gift box; the table decides what is inside.
export const GIFT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="7" y="19" width="26" height="18" rx="2.5" fill="#e2484e"/><path d="M22 19h8.5a2.5 2.5 0 0 1 2.5 2.5v13a2.5 2.5 0 0 1-2.5 2.5H22z" fill="#c63b42"/><rect x="5" y="13" width="30" height="8" rx="2.5" fill="#ef5a5f"/><path d="M22 13h10.5a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.5H22z" fill="#d94a50"/><rect x="17.5" y="13" width="5" height="24" fill="#f7c548"/><rect x="20" y="13" width="2.5" height="24" fill="#e0a92a"/><path d="M20 13C15 3 6 6 9 11c1.5 2.4 6 2 11 2zM20 13c5-10 14-7 11-2c-1.5 2.4-6 2-11 2z" fill="#f7c548"/><path d="M20 13c-3-5-7-6-8.5-4.5M20 13c3-5 7-6 8.5-4.5" stroke="#d9a21c" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="13" r="2.6" fill="#e0a92a"/></svg>');
// The Strange Tree event: Sudowoodo disguised as a tree (pixel sprite), blocking a space.
export const TREE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAA1klEQVR4nO2UsQ0CMQxFMwfMwBA0VIiCASigYgRKbgUkBFMwCTMFfQufPj4DZ86IBktfp4vj963ESin/+HVUUmpdPVwb0eY472xcTkdVFamTDUjwJmiyGFeGX87rBzjyXp01aBMsggtYpcUKtwrDT/uVgPGNwjsGKLRwFcOtwctLhVAACJ2vC0ce//cm+k2ZFvGEMNyuOxP0Ht5XIXihud5tZy4Q60/mPm6iQD6Wj6HWAGCGp4AL3YEafKVrVoqB7TrtaDxwpkEL4zfbrA0KgZj3PAU8KG6QFn5sXK1qkgAAAABJRU5ErkJggg==';
// Meteor event icon.
export const METEOR = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M37 3L17 15l-4 10 10-4z" fill="#f7b733" opacity=".55"/><path d="M33 5L18 17l-3 7 7-3z" fill="#ef5a3a"/><circle cx="14" cy="26" r="10" fill="#6b5a4e"/><circle cx="14" cy="26" r="10" fill="none" stroke="#f7b733" stroke-width="2.5" opacity=".8"/><circle cx="10" cy="23" r="2.6" fill="#4d4038"/><circle cx="17" cy="30" r="2" fill="#4d4038"/><circle cx="18" cy="22" r="1.4" fill="#4d4038"/></svg>');
export const FIRE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 3C24 11 33 15 33 25a13 13 0 0 1-26 0c0-6 4-9 6-13c1 4 3 6 5 6c0-6 0-10 2-15z" fill="#ef5a3a"/><path d="M20 17c3 5 7 7 7 12a7 7 0 0 1-14 0c0-3 2-5 3-7c1 2 2 3 3 3c0-3 0-5 1-8z" fill="#f7b733"/></svg>');

/** Sample house rules for the Dice page. Tables are meant to replace them. */
export const RULES_SAMPLE = "Our house rules (edit these to fit your table):\n• The youngest player goes first, then play passes clockwise.\n• Roll the die to move. You can stop early, but not walk back the way you came that turn.\n• One wild fight per player per turn.\n• Trades only count when both players agree out loud before anyone spins.\n• A fainted Pokémon heals when its trainer stops in any town.\n• Tied roll? Both players roll again.\n• Snacks are shared. Rare Candy is not.";
/** The old sample (d20 rules from an earlier version), swapped for the new one on load. */
export const RULES_OLD = "Sample house rules (replace with your table's):\n• Attacks: d20 + trainer mod vs target Defense.\n• Super effective doubles damage dice; not very effective halves.\n• Catching: d20 + ball bonus, beat 10 + remaining HP ÷ 5.\n• Nat 20 on a catch always succeeds.\n• Pokémon faint at 0 HP; revive at a Pokémon Center between sessions.";
/** What a first-time visitor sees: an empty board, turn 1, everyone starting in New Bark Town. Saved games are never replaced by it. */
export const START = {
  state: { loc: 'newbark', rules: RULES_SAMPLE, hof: [], turn: 1, ev: '', ents: [] },
  trainers: [],
  places: {},
  wheels: {},
};
/** The optional sample game: two players part-way through, to try things out with. */
export const SAMPLE = {
  trainers: [
    { id: 't1', player: 'Sam', color: '#4fae5a', loc: 'violet', badges: [1, 0, 0, 0, 0, 0, 0, 0], team: [{ id: 156, sp: 'Quilava', bp: 6, lead: 1 }, { id: 163, sp: 'Hoothoot', bp: 4.5 }, { id: 74, sp: 'Geodude', bp: 3 }], bag: ['repel', 'revive', 'ultra-ball'] },
    { id: 't2', player: 'Alex', color: '#ef5a5f', loc: 'r36', badges: [1, 0, 0, 0, 0, 0, 0, 0], team: [{ id: 153, sp: 'Bayleef', bp: 7, lead: 1 }, { id: 179, sp: 'Mareep', bp: 5 }], bag: ['rare-candy', 'running-shoes'] },
  ],
  places: { violet: { notes: 'Falkner uses Pidgey and Pidgeotto. Sample note.' } },
};

export const pn = t => t.player || t.name || 'Player';
export const monOf = m => { const s = DEXN[String(m.sp || '').toLowerCase()]; return s?.red ? s : DEXI[m.id] || s; };
export const itemOf = x => ITN[String(x).toLowerCase()];
export const clampBP = v => Math.min(10, Math.max(1, Math.round((+v || 5) * 2) / 2));
export const fmtBP = b => (b % 1 ? b.toFixed(1) : String(b));
const TY3 = { Normal: 'NRM', Fire: 'FIR', Water: 'WTR', Grass: 'GRA', Electric: 'ELC', Ice: 'ICE', Fighting: 'FIG', Poison: 'PSN', Ground: 'GRD', Flying: 'FLY', Psychic: 'PSY', Bug: 'BUG', Rock: 'ROC', Ghost: 'GHO', Dragon: 'DRA', Dark: 'DRK', Steel: 'STE', Fairy: 'FRY' };
/** Three-letter type label, such as NRM or GRD. */
export const tyAb = x => TY3[x] || x.slice(0, 3).toUpperCase();
export const colOf = (S, t, i) => /^#[0-9a-f]{6}$/i.test(t.color || '') ? (OLDCOL[t.color.toLowerCase()] || t.color) : COLS[(i ?? Math.max(0, S.trainers.indexOf(t))) % COLS.length][0];
export const locOf = (S, t) => PI[t.loc] ? t.loc : PI[S.state.loc] ? S.state.loc : 'newbark';
export const isSq = p => p.k === 'gym' || p.k === 'town' || p.k === 'elite';
export const kindLabel = p => p.k === 'gym' ? 'Gym ' + (p.g[2] + 1) : p.k === 'town' ? 'Town' : p.k === 'elite' ? 'Pokémon League' : p.k === 'route' ? 'Route' : 'Landmark';

/** Players grouped by the place they stand on: { placeId: [[trainer, index], ...] } */
export function groups(S) {
  const g = {};
  (S.trainers.length ? S.trainers : [{ name: 'Party', loc: S.state.loc }]).forEach((t, i) => { const l = locOf(S, t); (g[l] = g[l] || []).push([t, i]); });
  return g;
}

/* ---------- roads ---------- */
// Join road pieces that share a bend point, then list each place's neighbours with a direction.
export const ADJ = (() => {
  const adj = {}, RJ = R.map(r => ({ p: [...r.p] }));
  const ce = (a, b) => typeof a !== 'string' && typeof b !== 'string' && a[0] === b[0] && a[1] === b[1];
  let go = true;
  while (go) {
    go = false;
    for (let i = 0; i < RJ.length && !go; i++) for (let j = 0; j < RJ.length && !go; j++) {
      if (i === j) continue;
      const a = RJ[i].p, b = RJ[j].p;
      if (ce(a[a.length - 1], b[0])) { RJ[i].p = [...a, ...b.slice(1)]; RJ.splice(j, 1); go = true; }
      else if (ce(a[a.length - 1], b[b.length - 1])) { RJ[i].p = [...a, ...b.slice(0, -1).reverse()]; RJ.splice(j, 1); go = true; }
    }
  }
  const pt = v => typeof v === 'string' ? [PI[v].x, PI[v].y] : v;
  RJ.forEach(r => r.p.forEach((v, i) => {
    if (typeof v !== 'string') return;
    for (const st of [-1, 1]) {
      let j = i + st;
      while (j >= 0 && j < r.p.length && typeof r.p[j] !== 'string') j += st;
      if (j < 0 || j >= r.p.length) continue;
      const [ax, ay] = pt(v), [bx, by] = pt(r.p[i + st]), L = Math.hypot(bx - ax, by - ay) || 1;
      (adj[v] = adj[v] || []).push({ to: r.p[j], dx: (bx - ax) / L, dy: (by - ay) / L });
    }
  }));
  return adj;
})();

export function roadDist(a, b) {
  if (a === b) return 0;
  const seen = new Set([a]); let fr = [a], d = 0;
  while (fr.length && d < 40) {
    d++; const nx = [];
    for (const x of fr) for (const y of (ADJ[x] || [])) { if (y.to === b) return d; if (!seen.has(y.to)) { seen.add(y.to); nx.push(y.to); } }
    fr = nx;
  }
  return 0;
}

/** Move a trainer to a place; eggs gain one step per road travelled. Returns [newTrainer, eggsJustReady]. */
export function walk(S, t, to, n) {
  const o = { ...t, loc: to }; let ready = 0;
  n = n == null ? roadDist(locOf(S, t), to) : n;
  if (n && (t.eggs || []).length) {
    o.eggs = t.eggs.map(g => { const st = Math.min(EGGN, (g.st || 0) + n); if (st >= EGGN && (g.st || 0) < EGGN) ready++; return { ...g, st }; });
  }
  return [o, ready];
}
/** Party slots in use: eggs sit in Pokémon slots until they hatch. */
export const slotsUsed = t => (t.team || []).length + (t.eggs || []).length;
export const readyEgg = t => (t.eggs || []).findIndex(g => (g.st || 0) >= EGGN);

/* ---------- wheels ---------- */
export const pE = x => {
  const f = String(x).split('|').map(s => s.trim()), o = { n: f[0] || '?', w: 1, bp: null, g: 0 };
  f.slice(1).forEach(v => {
    let m;
    if ((m = v.match(/^bp\s*([\d.]+)$/i))) o.bp = +m[1];
    else if ((m = v.match(/^[x×]?\s*([\d.]+)\s*%?$/i))) o.w = Math.max(0.1, +m[1]);
    else if (/^good$/i.test(v)) o.g = 1; else if (/^bad$/i.test(v)) o.g = -1;
  });
  return o;
};
// Radio Broadcast: one wheel with every wild Pokémon from all the encounter wheels plus the Johto starter lines,
// each once and all with the same chance.
const RADIO_EXTRA = ['Chikorita | BP 3', 'Bayleef | BP 5', 'Meganium | BP 7.5', 'Cyndaquil | BP 3', 'Quilava | BP 5', 'Typhlosion | BP 7.5', 'Totodile | BP 3', 'Croconaw | BP 5', 'Feraligatr | BP 7.5'];
export const RADIO_W = 'enc-radio';
export const RADIO = (() => {
  const seen = new Map();
  Object.values(EPRE).flat().concat(RADIO_EXTRA).forEach(e => { const [n, b] = e.split('|').map(x => x.trim()); if (!seen.has(n.toLowerCase())) seen.set(n.toLowerCase(), n + ' | ' + b + ' | 1'); });
  const bp = e => parseFloat(e.split('|')[1].replace(/[^0-9.]/g, '')) || 0;
  return [...seen.values()].sort((a, b) => bp(a) - bp(b) || a.localeCompare(b));
})();
/** Trade Time wheel: built from the current players, each one twice (A, B, C, A, B, C). */
export const TRADE_W = 'trade';
export const tradeTs = S => [...S.trainers, ...S.trainers];
export const isRadio = S => /radio broadcast/i.test(S.state.ev || '');
export const wName = id => id === TRADE_W ? 'Trade wheel' : id === RADIO_W ? 'Radio Broadcast: every wild Pokémon' : WPRE[id]?.n || ('Encounters: ' + (PI[id.slice(4)]?.n || id));
export const wEntries = (S, id) => id === 'fight' ? [] : id === TRADE_W ? tradeTs(S).map(pn) : S.wheels[id]?.entries || WPRE[id]?.e || (id === RADIO_W ? RADIO : EPRE[id.slice(4)]) || [];
export const wheelItems = S => { const seen = new Set(); return wEntries(S, 'item').map(pE).map(o => ITN[o.n.toLowerCase()]).filter(i => i && !seen.has(i.s) && seen.add(i.s)); };
/** Wild Pokémon can only be fought from the Rare tier up (Rare, Very rare, Legendary). */
export const canFightWild = o => { const t = tierOf(o); return !!t && t.n !== TIERS[0].n && t.n !== TIERS[1].n; };
export const tierOf = o => { const dx = DEXN[(o.n || '').toLowerCase()]; if (dx && LEGS.has(dx.id)) return { n: 'Legendary', c: ['#dc9a2c', '#bd7f1c'] }; return o.bp == null ? null : TIERS.find(t => o.bp <= t.m); };
export const pct = (its, o) => { const t = its.reduce((a, x) => a + x.ew, 0), p = o.ew / t * 100; return p >= 10 ? Math.round(p) + '%' : p >= 1 ? p.toFixed(1) + '%' : p.toFixed(2).replace(/0$/, '') + '%'; };
/** Battle Frontier: the Pokémon a species can evolve into, as DEX entries. */
export const evosOf = id => (EVO[DEXI[id]?.n] || []).map(n => DEXN[n.toLowerCase()]).filter(Boolean);
export const FRONTIER = 'Battle Frontier', FRONTIER_UP = 2;
export const sprN = n => { const d = DEXN[(n || '').toLowerCase()]; return d ? spr(d.id) : ''; };
export const myMons = S => S.trainers.flatMap((t, ti) => (t.team || []).map((m, i) => ({ k: t.id + ':' + i, t, ti, m })).filter(x => x.m && x.m.id && !x.m.fnt));
/** ALL OUT! event: every gym leader's Pokémon fights at this BP. */
export const ALLOUT_BP = 10;
export const isAllOut = S => /all out/i.test(S?.state?.ev || '');
export const oppList = allOut => [
  ...Object.entries(LEAD).map(([pid, L]) => ({ k: 'L:' + pid, g: 'Gym leaders', l: (PI[pid]?.g?.[0] || 'Leader') + ' · ' + (DEXI[L.m[0].id]?.n || ''), who: PI[pid]?.g?.[0] || '', n: DEXI[L.m[0].id]?.n || '', bp: allOut ? ALLOUT_BP : L.m[0].bp })),
];

/* ---------- Elite Four challenge ---------- */
// One run at a time, saved as state.league: { tid, beat: [ELITE indexes], foe: index | null, done: '' | 'won' | 'lost', quit,
// last: party slot that just fainted, while its player decides on a Focus Sash or who goes next }.
/** Lance's place in ELITE, and how many of the other four have to be beaten before him. */
export const LANCE = ELITE.length - 1, E4_NEED = 2;
/** The saved run and its player, or null when there is none (or the player was deleted). */
export const leagueOf = S => { const run = S.state.league, t = run && S.trainers.find(x => x.id === run.tid); return t ? { run, t } : null; };
/** Items that work during the challenge, and how many of one a player carries. */
export const REVIVE = 'revive', SASH = 'focus-sash';
export const bagCount = (t, s) => (t.bag || []).filter(x => itemOf(x)?.s === s).length;
/** The badge gate: all 8 badges, standing at Victory Road, with at least one healthy Pokémon. */
export const gateOf = (S, t) => {
  const badges = (t.badges || []).slice(0, 8).filter(Boolean).length, here = locOf(S, t) === 'victory', alive = (t.team || []).filter(m => m?.id && !m.fnt).length;
  return { badges, here, alive, ok: badges === 8 && here && alive > 0 };
};

/* ---------- map entities ---------- */
export const entKeys = n => EVENT_ENTS[String(n || '').toLowerCase().replace(/[^a-z]/g, '')] || null;
export const ents = S => Array.isArray(S.state.ents) ? S.state.ents : [];
export const entName = x => x.k === 'item' ? 'Gift box' : x.k === 'sudo' ? 'Strange tree' : ENT[x.k]?.n || x.k;
/** Events that stop players from moving onto their space. */
export const BLOCKERS = ['fire', 'sudo'];
/** A player with a Water-type Pokémon in their party can pass through a fire. */
export const hasWater = t => (t?.team || []).some(m => { const d = monOf(m); return d ? d.t.includes('Water') : m.ty === 'Water'; });
export const entIc = x => {
  const d = ENT[x.k] || {};
  if (x.k === 'egg') return eggImg;
  if (x.k === 'item') return GIFT;
  if (x.k === 'fire') return FIRE;
  if (x.k === 'sudo') return TREE;
  if (x.k === 'silver') return png(EIMG.silver);
  if (x.k === 'rocket') return png(EIMG.rocket);
  return d.id ? spr(d.id) : '';
};
export function makeEnts(S, keys, at) {
  return keys.map(k => {
    const o = { id: uid(), k, at: at || P[Math.floor(Math.random() * P.length)].id, t: +S.state.turn || 1 };
    return o;
  });
}

/* ---------- dice ---------- */
export const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n + 1; };
/** Focus stays where it is useful: a clicked button or a changed dropdown lets go of it, so Space and the other
 *  shortcuts keep working, and the focus ring shows only once someone moves around with Tab (see globals.css).
 *  Text fields always keep their focus. */
export const byMouse = () => document.documentElement.dataset.input === 'mouse';
export const watchInput = () => {
  const root = document.documentElement, mouse = () => { root.dataset.input = 'mouse'; };
  const TEXT = 'input:not([type=checkbox],[type=radio],[type=file],[type=range],[type=button],[type=submit]),textarea,[contenteditable]';
  const key = ev => { if (ev.key === 'Tab') root.dataset.input = 'keys'; };
  const click = () => { const a = document.activeElement; if (byMouse() && a && a !== document.body && !a.matches('select,dialog,' + TEXT)) a.blur(); };
  const change = ev => { if (byMouse() && ev.target.matches?.('select')) ev.target.blur(); };
  mouse();
  // Capture phase: let go before a dialog opens, or closing it would hand focus back to the button.
  const L = [['pointerdown', mouse], ['keydown', key], ['click', click], ['change', change]];
  L.forEach(([t, f]) => addEventListener(t, f, true));
  return () => L.forEach(([t, f]) => removeEventListener(t, f, true));
};
/** Space bar triggers fn, unless a dialog is open or the user is typing or on a button (a focused button already reacts to Space). */
export const onSpace = fn => {
  const k = ev => {
    if (ev.key !== ' ' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('dialog[open]')) return;
    const t = ev.target; if (t && (t.closest?.('input,textarea,select,button,a,[contenteditable],summary'))) return;
    ev.preventDefault(); fn();
  };
  addEventListener('keydown', k); return () => removeEventListener('keydown', k);
};
export const reduceM = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const dstr = t => { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; } };
