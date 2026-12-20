'use client';
// Region map: pan/zoom SVG of Johto with places, player pins and event tokens.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { P, ENT } from '@/lib/data';
import { TERRAIN } from '@/lib/terrain';
import { PI, ADJ, isSq, groups, pn, ents, entName, entIc, spr, METEOR, reduceM } from '@/lib/game';
import { useGame } from './GameProvider';
import PlaceDetails from './PlaceDetails';

/** Extra scenery that fills the empty corners of the map (uses the terrain's own symbols). */
const EXTRA = '<!-- Slowpoke Well, by Azalea Town --><g transform="translate(916 986) scale(.62)"><ellipse cx="0" cy="30" rx="44" ry="10" fill="#000" opacity=".15"/><rect x="-32" y="-50" width="8" height="62" rx="2" fill="#7a4a26"/><rect x="24" y="-50" width="8" height="62" rx="2" fill="#6a3f20"/><rect x="-36" y="-44" width="72" height="6" rx="3" fill="#5a3418"/><path d="M-48 -44L0 -74L48 -44Z" fill="#d9573c"/><path d="M0 -74L48 -44H0Z" fill="#b8442e"/><line x1="0" y1="-41" x2="0" y2="-14" stroke="#5a3418" stroke-width="2.5"/><rect x="-36" y="-4" width="72" height="32" rx="7" fill="#8e98a3"/><path d="M-36 8H36M-36 18H36M-14 -4V8M14 -4V8M0 8V18M-24 8V18M24 8V18M-12 18V28M12 18V28" stroke="#737d88" stroke-width="2"/><ellipse cx="0" cy="-4" rx="36" ry="11" fill="#b4bcc6"/><ellipse cx="0" cy="-4" rx="27" ry="7" fill="#2f6fb0"/><path d="M-14 -4a14 13 0 0 1 28 0Z" fill="#f29bb4"/><ellipse cx="0" cy="-6" rx="7" ry="3.5" fill="#fbd3dd"/><circle cx="-6" cy="-11" r="1.8" fill="#1b1d33"/><circle cx="6" cy="-11" r="1.8" fill="#1b1d33"/><ellipse cx="0" cy="-3" rx="20" ry="2.5" fill="#2f6fb0" opacity=".55"/></g><use href="#smesa" transform="translate(-205 105) scale(2)"/><use href="#boulder" transform="translate(-110 160) scale(1.2)"/><use href="#pebble" transform="translate(-250 150) scale(1.4)"/><use href="#pine" transform="translate(-420 255) scale(2.1)"/><use href="#tpine" transform="translate(-330 300) scale(1.8)"/><use href="#bush" transform="translate(-250 235) scale(2)"/><use href="#pine" transform="translate(-175 320) scale(2)"/><use href="#bush" transform="translate(-400 345) scale(1.8)"/><use href="#tpine" transform="translate(-105 250) scale(1.6)"/><use href="#tuft" transform="translate(-300 220) scale(2.2)"/><use href="#mesa" transform="translate(2060 150) scale(2.1)"/><use href="#smesa" transform="translate(2290 110) scale(1.9)"/><use href="#boulder" transform="translate(2190 40) scale(1.2)"/><use href="#smesa" transform="translate(2040 330) scale(1.9)"/><use href="#boulder" transform="translate(2120 450) scale(1.3)"/><use href="#gpatch" transform="translate(2240 470) scale(1.3)"/><use href="#mesa" transform="translate(2300 400) scale(2.2)"/><use href="#smesa" transform="translate(2330 720) scale(1.9)"/><use href="#mesa" transform="translate(2060 720) scale(2)"/><use href="#boulder" transform="translate(2190 760) scale(1.1)"/><use href="#pebble" transform="translate(2120 600) scale(1.4)"/><use href="#pebble" transform="translate(2330 250) scale(1.4)"/><use href="#tuft" transform="translate(2200 560) scale(2.2)"/><use href="#pine" transform="translate(1975 829) scale(2)"/><use href="#bush" transform="translate(2095 839) scale(2)"/><use href="#tpine" transform="translate(2200 819) scale(1.8)"/><use href="#bush" transform="translate(2320 834) scale(2)"/><use href="#tuft" transform="translate(2260 804) scale(2)"/><use href="#tpine" transform="translate(1890 805) scale(1.3)"/><use href="#wave" transform="translate(2100 1000) scale(2.2)"/><use href="#wave" transform="translate(2260 1140) scale(2.2)"/><use href="#wave" transform="translate(1500 1175) scale(2.2)"/><use href="#wave" transform="translate(-400 500) scale(2.2)"/><use href="#wave" transform="translate(-360 990) scale(2.2)"/><use href="#srock" transform="translate(2150 940) scale(1.1)"/><use href="#srock" transform="translate(-420 700) scale(1)"/><use href="#pebble" transform="translate(-60 1000) scale(1.6)"/><use href="#pebble" transform="translate(-185 950) scale(1.5)"/><use href="#tuft" transform="translate(-30 925) scale(2)"/><use href="#boulder" transform="translate(-265 960) scale(1.1)"/>';
const MPX = 80, MPY = 110, MW = 1920 + 2 * MPX, MH = 1080 + 2 * MPY;
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
// Drawn size of each event sprite, so padded 96px Pokémon art and tight 30px item/egg icons look alike.
const ESZ = { egg: 84, item: 70, fire: 74, sudo: 70, silver: 92, rocket: 92, entei: 99, raikou: 99, suicune: 99 };
/** Trainers (Team Rocket, Silver) stand a little to the right of the spot, with a tighter tap area. */
const TRN = { silver: 1, rocket: 1 }, TRX = 20;
const LABEL = { a: (p, hf) => [p.x, p.y - hf - 18, 'middle'], b: (p, hf) => [p.x, p.y + hf + 42, 'middle'], r: (p, hf) => [p.x + hf + 16, p.y + 11, 'start'], l: (p, hf) => [p.x - hf - 16, p.y + 11, 'end'], bl: (p, hf) => [p.x - hf - 8, p.y + hf + 32, 'end'], br: (p, hf) => [p.x + hf + 8, p.y + hf + 46, 'start'], bs: (p, hf) => [p.x - hf, p.y + hf + 42, 'start'] };

export function TurnWidget() {
  const { S, nextTurn, prevTurn, setState, openWheel } = useGame();
  const t = +S.state.turn || 1, ev = S.state.ev || '';
  return (
    <div className="turnw" id="turnw" role="group" aria-label="Turn and event">
      <div className="tw"><small>Turn</small><div className="twn"><button id="turnM" aria-label="Previous turn" disabled={t <= 1} onClick={prevTurn}>‹</button><b id="turnN">{t}</b><button id="turnP" aria-label="Next turn" onClick={nextTurn}>›</button></div></div>
      <div className="tev"><small>Event</small><button id="evN" className={ev ? '' : 'none'} title={ev ? ev + ' (open the Event wheel)' : 'Open the Event wheel'} onClick={() => openWheel('event')}>{ev || 'No event · spin one'}</button></div>
      {ev && <button id="evX" className="evx" aria-label="Clear event" onClick={() => setState({ ev: '' })}>✕</button>}
    </div>
  );
}

// Team Rocket on the map moves like a player; its mover id is 'ent:' + the entity id.
const ROCKET_C = '#c0303a';
const rockets = S => ents(S).filter(x => x.k === 'rocket' && PI[x.at]);
/** A player token: white ring so it stands out on the map, then their avatar picture or their initial. */
function Token({ t, c, x, y }) {
  const id = 'avc-' + String(t.id || pn(t)).replace(/[^a-z0-9]/gi, '');
  return (<>
    <circle cx={x} cy={y} r="38" fill="#fff" /><circle cx={x} cy={y} r="33" fill="#1b1d33" /><circle cx={x} cy={y} r="29" fill={c} />
    {t.av
      ? <><clipPath id={id}><circle cx={x} cy={y} r="29" /></clipPath><image href={t.av} x={x - 29} y={y - 29} width="58" height="58" clipPath={'url(#' + id + ')'} preserveAspectRatio="xMidYMid slice" /></>
      : <text x={x} y={y + 11} textAnchor="middle" className="tkn">{pn(t).slice(0, 1).toUpperCase()}</text>}
  </>);
}

/** Whatever the arrow keys move right now: a player, or Team Rocket. */
export function moverOf(S, mover) {
  if (mover?.startsWith('ent:')) { const r = rockets(S).find(x => 'ent:' + x.id === mover); if (r) return { rocket: r, id: mover }; }
  const t = S.trainers.find(x => x.id === mover) || S.trainers[0];
  if (t) return { t, id: t.id };
  const r = rockets(S)[0]; return r ? { rocket: r, id: 'ent:' + r.id } : null;
}

function Mover() {
  const { S, mover, setMover, steps, setSteps, col } = useGame();
  const cur = moverOf(S, mover); if (!cur) return null;
  const rk = rockets(S), ti = cur.t ? S.trainers.indexOf(cur.t) : -1, nm = cur.t ? pn(cur.t) : 'Team Rocket';
  return (
    <div className="mover" id="mover" title={`Arrow keys move ${nm} along the roads. Space shows where they are`}>
      <i id="mvdot" style={{ '--c': cur.t ? col(cur.t, ti) : ROCKET_C }}>{cur.t ? nm.slice(0, 1).toUpperCase() : 'R'}</i>
      <select id="mvsel" aria-label="Who the arrow keys move" value={cur.id} onChange={ev => { setMover(ev.target.value); setSteps(0); ev.target.blur(); }}>
        {S.trainers.map(x => <option key={x.id} value={x.id}>{pn(x)}</option>)}
        {rk.map((x, i) => <option key={x.id} value={'ent:' + x.id}>{'Team Rocket' + (rk.length > 1 ? ' ' + (i + 1) : '')}</option>)}
      </select>
      <span className="mvs" id="mvs" aria-live="polite">{steps + (steps === 1 ? ' step' : ' steps')}</span>
      <button className="ghost sm" id="mvr" onClick={() => setSteps(0)}>Reset</button>
    </div>
  );
}

export default function MapView() {
  const g = useGame();
  const { S, sel, setSel, drawer, setDrawer, mover, setMover, setSteps, col, loc, view, walkTo, moveEnt, pickEgg, pickGift, toast, dlg, edit, itemFor, monFor, fx, fxDone } = g;
  const svgRef = useRef(null), boxRef = useRef(null);
  const [names, setNames] = useState(() => { try { return localStorage.getItem('johto.names') === '1'; } catch { return false; } });
  const moved = useRef(false);

  if (!view.current) {
    const first = Object.keys(groups(S))[0];
    view.current = { z: 1, cx: PI[first]?.x ?? 960, cy: PI[first]?.y ?? 600 };
  }
  const V = view.current;
  const box = () => { const m = boxRef.current; return [Math.max(1, m?.clientWidth || 1), Math.max(1, m?.clientHeight || 1)]; };
  const base = () => { const [W, H] = box(); return Math.min(MW / W, MH / H); };
  const fitZ = () => { const [W, H] = box(); return Math.min(MW / W, MH / H) / Math.max(MW / W, MH / H); };
  const applyV = useCallback(() => {
    const m = boxRef.current; if (!m || m.clientWidth < 2 || m.clientHeight < 2) return; // not laid out yet: the ResizeObserver calls again once it is
    const [W, H] = box(), s = base() / V.z, w = W * s, h = H * s;
    V.cx = w >= MW ? 960 : Math.min(960 + MW / 2 - w / 2, Math.max(960 - MW / 2 + w / 2, V.cx));
    V.cy = h >= MH ? 600 : Math.min(600 + MH / 2 - h / 2, Math.max(600 - MH / 2 + h / 2, V.cy));
    svgRef.current?.setAttribute('viewBox', `${V.cx - w / 2} ${V.cy - h / 2} ${w} ${h}`);
    svgRef.current?.setAttribute('data-v', ''); // shown from here on (globals.css hides the map until its view is set)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const zoomAt = (f, px, py) => {
    const [W, H] = box(), s = base() / V.z, mx = V.cx + (px - W / 2) * s, my = V.cy + (py - H / 2) * s;
    const nz = Math.min(4, Math.max(fitZ(), V.z * f)), ns = base() / nz;
    V.cx = mx - (px - W / 2) * ns; V.cy = my - (py - H / 2) * ns; V.z = nz; applyV();
  };

  // Pan with drag, pinch to zoom, wheel to zoom. A layout effect, so the saved view is set before the
  // first paint instead of the map flashing its default crop for a frame.
  useLayoutEffect(() => {
    const svg = svgRef.current, ms = boxRef.current, pts = new Map();
    let drag = null, pinch = null;
    const down = ev => {
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 1) { moved.current = false; drag = { x: ev.clientX, y: ev.clientY, cx: V.cx, cy: V.cy }; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: V.z }; drag = null; moved.current = true; }
    };
    const move = ev => {
      if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], r = ms.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(pinch.z * d / pinch.d / V.z, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); return; }
      if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!moved.current && Math.hypot(dx, dy) < 6) return;
      if (!moved.current) { moved.current = true; try { svg.setPointerCapture(ev.pointerId); } catch {} svg.classList.add('drag'); }
      const s = base() / V.z; V.cx = drag.cx - dx * s; V.cy = drag.cy - dy * s; applyV();
    };
    const up = ev => { pts.delete(ev.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; svg.classList.remove('drag'); } };
    const click = ev => { if (moved.current) { ev.stopPropagation(); ev.preventDefault(); moved.current = false; } };
    const wheel = ev => { ev.preventDefault(); const r = ms.getBoundingClientRect(); zoomAt(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top); };
    svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('click', click, true); svg.addEventListener('wheel', wheel, { passive: false });
    const ro = new ResizeObserver(() => applyV()); ro.observe(ms); applyV();
    return () => { ro.disconnect(); svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); svg.removeEventListener('click', click, true); svg.removeEventListener('wheel', wheel); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Event animations (Meteor, Aerodactyl Abduction): glide the view there, then play the effect.
  const rkRef = useRef(null), rkLoot = useRef(null), lootRef = useRef(null), metRef = useRef(null), boomRef = useRef(null), abRef = useRef(null), abA = useRef(null), abB = useRef(null);
  useEffect(() => {
    if (!fx) return;
    const f = fx, timers = []; let done = false, raf = 0, wait = 0;
    const finish = () => { if (!done) { done = true; fxDone(f); } };
    // Coming from another page, the map can mount before it is shown or sized. Starting then made the
    // glide run unseen and the view snap straight to the end, so wait until the map is on screen first.
    const ready = () => { const m = boxRef.current; return m && m.isConnected && m.clientWidth > 0 && m.clientHeight > 0 && document.visibilityState === 'visible'; };
    let seen = 0;
    const start = () => {
    if (!ready()) { seen = 0; wait = requestAnimationFrame(start); return; }
    if (++seen < 3) { wait = requestAnimationFrame(start); return; } // a couple of painted frames, so the start view is visible
    applyV();
    const [W, H] = box(), z0 = V.z, x0 = V.cx, y0 = V.cy; let tx, ty, tz;
    if (f.k === 'meteor' || f.k === 'rocket') { const p = PI[f.at]; tx = p.x; ty = p.y; tz = Math.max(fitZ(), Math.min(1.5, fitZ() * 1.6)); }
    else { const a = PI[f.from], b = PI[f.to]; tx = (a.x + b.x) / 2; ty = (a.y + b.y) / 2;
      tz = Math.max(fitZ(), Math.min(1.4, W * base() / (Math.abs(a.x - b.x) + 700), H * base() / (Math.abs(a.y - b.y) + 700))); }
    // pan, then HOLD so the table can see where it is going before anything happens
    // The meteor starts almost right away and falls slowly; Aerodactyl waits so players can find the token.
    const still = reduceM(), SL = 1.25, HOLD = f.k === 'meteor' ? 250 : f.k === 'rocket' ? 500 : 1300, FALL = 2000, PAN = 750 * SL, pan = still ? 0 : PAN + HOLD, t0 = performance.now(); // SL: overall animation speed (1.25 = 25% slower)
    const step = now => { const k = still ? 1 : Math.min(1, (now - t0) / PAN), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      V.z = z0 + (tz - z0) * e; V.cx = x0 + (tx - x0) * e; V.cy = y0 + (ty - y0) * e; applyV(); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    if (still) { timers.push(setTimeout(finish, 400)); }
    else if (f.k === 'meteor') {
      timers.push(setTimeout(() => {
        metRef.current?.animate([{ transform: 'translate(760px,-980px) scale(.6)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: FALL, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' });
        timers.push(setTimeout(() => {
          // the fall animation holds its last frame, so cancel it before hiding the rock
          if (metRef.current) { metRef.current.getAnimations().forEach(an => an.cancel()); metRef.current.style.opacity = 0; }
          boomRef.current?.querySelectorAll('[data-b]').forEach((el, i) => el.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: (650 + i * 180) * SL, easing: 'ease-out', fill: 'forwards' }));
          boomRef.current?.querySelector('[data-s]')?.animate([{ opacity: 0 }, { opacity: .55, offset: .1 }, { opacity: .55, offset: .7 }, { opacity: 0 }], { duration: 1600 * SL, fill: 'forwards' });
          svgRef.current?.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-9px,6px)' }, { transform: 'translate(8px,-5px)' }, { transform: 'translate(-5px,-4px)' }, { transform: 'translate(0,0)' }], { duration: 420 * SL });
        }, FALL));
        timers.push(setTimeout(finish, FALL + 1750 * SL));
      }, pan));
    } else if (f.k === 'rocket') {
      // Loot pops out of the player, flies to Team Rocket, then they blast off together.
      const D = 3400;
      timers.push(setTimeout(() => {
        const L = lootRef.current, R = rkRef.current; if (!L || !R) { finish(); return; }
        const [px, py, rx, ry] = ['px', 'py', 'rx', 'ry'].map(k => +L.dataset[k] || 0), tr = (x, y, x2 = '') => `translate(${x}px,${y}px)${x2}`;
        L.animate([{ transform: tr(px, py, ' scale(.2)'), opacity: 0 }, { transform: tr(px, py - 70, ' scale(1.15)'), opacity: 1, offset: .16 }, { transform: tr(px, py - 70, ' scale(1)'), opacity: 1, offset: .3 },
          { transform: tr(rx, ry - 78, ' scale(.9)'), opacity: 1, offset: .47 }, { transform: tr(rx, ry - 78, ' scale(.9)'), opacity: 0, offset: .48 }, { transform: tr(rx, ry - 78), opacity: 0 }], { duration: D, easing: 'ease-in-out', fill: 'forwards' });
        rkLoot.current?.animate([{ opacity: 0 }, { opacity: 0, offset: .47 }, { opacity: 1, offset: .48 }, { opacity: 1 }], { duration: D, fill: 'forwards' });
        R.animate([{ transform: tr(rx, ry), offset: 0 }, { transform: tr(rx, ry), offset: .47 }, { transform: tr(rx, ry - 34), offset: .53, easing: 'ease-in' }, { transform: tr(rx, ry), offset: .6, easing: 'ease-in' },
          { transform: tr(rx + 760, ry - 1100, ' rotate(720deg) scale(.25)'), offset: 1 }], { duration: D, fill: 'forwards' });
        timers.push(setTimeout(finish, D));
      }, pan));
    } else {
      const a = PI[f.from], b = PI[f.to], hy = Math.min(a.y, b.y) - 260, D = 2800 * SL;
      timers.push(setTimeout(() => {
        const kf = (x, y, o) => ({ transform: `translate(${x}px,${y}px)`, offset: o });
        abRef.current?.animate([kf(a.x + 260, a.y - 760, 0), kf(a.x, a.y - 92, .22), kf(a.x, a.y - 120, .3), kf((a.x + b.x) / 2, hy, .55), kf(b.x, b.y - 92, .78), kf(b.x - 240, b.y - 780, 1)], { duration: D, easing: 'ease-in-out', fill: 'forwards' });
        abRef.current?.querySelector('[data-tok]')?.animate([{ opacity: 0 }, { opacity: 0, offset: .22 }, { opacity: 1, offset: .23 }, { opacity: 1, offset: .78 }, { opacity: 0, offset: .79 }, { opacity: 0 }], { duration: D, fill: 'forwards' });
        abA.current?.animate([{ opacity: 1 }, { opacity: 1, offset: .22 }, { opacity: 0, offset: .23 }, { opacity: 0 }], { duration: D, fill: 'forwards' });
        abB.current?.animate([{ opacity: 0 }, { opacity: 0, offset: .78 }, { opacity: 1, offset: .79 }, { opacity: 1 }], { duration: D, fill: 'forwards' });
        timers.push(setTimeout(finish, D));
      }, pan));
    }
    };
    wait = requestAnimationFrame(start);
    // No finish() here: if the map unmounts mid-animation, the effect simply replays when it comes back.
    return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); cancelAnimationFrame(wait); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fx?.id]);

  // Walking: when a token shows up somewhere new, it slides over from where it was, so moves are easy to follow.
  const lastPos = useRef({});
  useLayoutEffect(() => {
    const svg = svgRef.current; if (!svg) return;
    const seen = {}, still = reduceM();
    svg.querySelectorAll('.tok[data-tid]').forEach(el => {
      const id = el.dataset.tid, x = +el.dataset.x, y = +el.dataset.y, p = lastPos.current[id]; seen[id] = 1;
      if (p && (p.x !== x || p.y !== y) && !still) {
        const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy), arc = Math.min(14, d * 0.05), dur = Math.min(340, 200 + d * 0.25);
        el.style.animation = 'none'; // the landing bounce would fight the slide
        // Slide along from the old place (with a slight arc) so it reads as travelling, not teleporting.
        // A player alone on the spot takes its pin stem along too.
        const pin = el.closest('.pin'), mover = pin && pin.querySelectorAll('.tok').length === 1 ? pin : el;
        mover.animate([
          { transform: `translate(${dx}px,${dy}px)`, easing: 'cubic-bezier(.45,0,.75,.55)' },
          { transform: `translate(${dx / 2}px,${dy / 2 - arc}px)`, offset: 0.5, easing: 'cubic-bezier(.25,.45,.55,1)' },
          { transform: 'translate(0,0)' },
        ], { duration: dur });
      }
      lastPos.current[id] = { x, y };
    });
    // A token that isn't drawn (e.g. while Aerodactyl carries it) starts fresh when it comes back.
    Object.keys(lastPos.current).forEach(id => { if (!seen[id]) delete lastPos.current[id]; });
  });

  // Arrow keys walk the selected player along the roads.
  const anyDialog = !!(dlg || edit || itemFor || monFor);
  useEffect(() => {
    const key = ev => {
      if (!DIRS[ev.key] || anyDialog) return;
      const tg = ev.target; if (tg.closest && tg.closest('input,textarea,select,[contenteditable]')) return;
      ev.preventDefault();
      const cur = moverOf(S, mover); if (!cur) return;
      const [kx, ky] = DIRS[ev.key], from = cur.t ? loc(cur.t) : cur.rocket.at; let best = null, bs = 0.35;
      (ADJ[from] || []).forEach(a => { const sc = a.dx * kx + a.dy * ky; if (sc > bs) { bs = sc; best = a; } });
      if (!best) { toast(`No road ${({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' })[ev.key]} from ${PI[from].n}`); return; }
      if (cur.t) { if (!walkTo(cur.t, best.to, 1)) return; } else moveEnt(cur.rocket.id, best.to);
      setSteps(s => s + 1);
      const p = PI[best.to], [W, H] = box(), s = base() / V.z, w = W * s, h = H * s, m = 140;
      if (Math.abs(p.x - V.cx) > w / 2 - m || Math.abs(p.y - V.cy) > h / 2 - m) { V.cx = p.x; V.cy = p.y; applyV(); }
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S, mover, anyDialog]);
  // Space opens the place details for where the selected player (or Team Rocket) is standing; again closes them.
  // It also works while the player picker has focus, which is where it usually is right after choosing someone.
  useEffect(() => {
    const k = ev => {
      if (ev.key !== ' ' || anyDialog || ev.repeat) return;
      const tg = ev.target, onPicker = tg.id === 'mvsel';
      if (!onPicker && tg.closest && tg.closest('input,textarea,select,button,a,[contenteditable]')) return;
      const cur = moverOf(S, mover); if (!cur) return;
      ev.preventDefault();
      const at = cur.t ? loc(cur.t) : cur.rocket.at; if (!PI[at]) return;
      if (drawer && sel === at) { setDrawer(false); return; }
      setSel(at); setDrawer(true);
      const p = PI[at], [W, H] = box(), sc = base() / V.z, w = W * sc, h = H * sc, m = 140;
      if (Math.abs(p.x - V.cx) > w / 2 - m || Math.abs(p.y - V.cy) > h / 2 - m) { V.cx = p.x; V.cy = p.y; applyV(); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S, mover, anyDialog, drawer, sel]);
  useEffect(() => { const k = ev => { if (ev.key === 'Escape' && drawer && !anyDialog) setDrawer(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [drawer, anyDialog, setDrawer]);

  const toggleNames = () => setNames(n => { try { localStorage.setItem('johto.names', n ? '0' : '1'); } catch {} return !n; });
  const open = id => { setSel(id); setDrawer(true); };
  // Tapping an egg or gift box picks it up for the selected player if they stand on it, else for the only player there who has not taken one.
  const tapEgg = x => {
    const here = S.trainers.filter(t => loc(t) === x.at), sel1 = here.find(t => t.id === mc?.t?.id);
    const fresh = here.filter(t => !(x.by || []).includes(t.id)), who = sel1 || (fresh.length === 1 ? fresh[0] : null);
    const what = x.k === 'item' ? 'gift box' : 'egg';
    if (who) { if (x.k === 'item') pickGift(x, who.id); else pickEgg(x, who.id); return; }
    open(x.at);
    toast(here.length ? `Select who takes the ${what}: tap their token, then the ${what}` : 'Walk a player onto ' + PI[x.at].n + ' to pick up the ' + what);
  };

  const grp = groups(S), occ = new Set(Object.keys(grp)), mc = moverOf(S, mover), mt = mc?.t || null;
  const eg = {}; ents(S).forEach(x => { if (PI[x.at]) (eg[x.at] = eg[x.at] || []).push(x); });

  return (
    <section id="v-map">
      <div className="stage">
        <div className="mctl" role="group" aria-label="Map controls">
          <button id="zin" aria-label="Zoom in" title="Zoom in" onClick={() => { const [W, H] = box(); zoomAt(1.4, W / 2, H / 2); }}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></button>
          <button id="zout" aria-label="Zoom out" title="Zoom out" onClick={() => { const [W, H] = box(); zoomAt(1 / 1.4, W / 2, H / 2); }}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></button>
          <button id="namesB" aria-label="Show all place names" title="Show all place names" aria-pressed={names} onClick={toggleNames}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V5h16v2M12 5v14M9 19h6" /></g></svg></button>
          <button id="zfit" aria-label="Fit map" title="Fit map" onClick={() => { V.z = fitZ(); applyV(); }}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="7" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M3 9V4h5M21 9V4h-5M3 15v5h5M21 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
        </div>
        <button className="mbat" id="battlesB" aria-label="Battles and events" title="Battles and events" onClick={() => g.setDlg('battles')}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5" /><path d="M13 19l6-6M16 16l4 4M19 21l2-2" /><path d="M14.5 6.5 18 3h3v3l-3.5 3.5" /><path d="M5 14l4 4M7 17l-3 3M3 19l2 2" /></g></svg></button>
        <Mover />
        <div className="mscroll" ref={boxRef}>
          <svg id="map" ref={svgRef} onClick={ev => { if (drawer && !ev.target.closest('.pl,.tok,.ent')) setDrawer(false); }} className={names ? 'names' : ''} viewBox="0 60 1920 1080" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of the Johto region">
            <g dangerouslySetInnerHTML={{ __html: TERRAIN }} />
            <g style={{ pointerEvents: 'none' }} dangerouslySetInnerHTML={{ __html: EXTRA }} />
            {P.map(p => {
              const sq = isSq(p), s = sq ? 88 : 52, hf = sq ? s / 2 : s * 0.71;
              let l = p.l || 'b'; if (occ.has(p.id) && l === 'a') l = 'b';
              const [lx, ly, an] = LABEL[l](p, hf), on = p.id === sel;
              return (
                <g key={p.id} className={'pl' + (on ? ' on' : '')} tabIndex={0} role="button" data-id={p.id} aria-label={p.n}
                  onClick={() => open(p.id)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(p.id); } }}>
                  {on && <g className="hlBox" fill="none"><rect x={p.x - hf - 18} y={p.y - hf - 18} width={hf * 2 + 36} height={hf * 2 + 36} rx="18" className="hlOut" /><rect x={p.x - hf - 18} y={p.y - hf - 18} width={hf * 2 + 36} height={hf * 2 + 36} rx="18" className="hlIn" /></g>}
                  {sq ? <>
                    <rect x={p.x - s / 2 + 7} y={p.y - s / 2 + 9} width={s} height={s} rx="10" fill="#000" opacity=".2" />
                    <rect className="d" x={p.x - s / 2} y={p.y - s / 2} width={s} height={s} rx="10" fill={`url(#${p.k === 'gym' ? 'gr' : p.k === 'elite' ? 'gg' : 'gb'})`} stroke="#1b1d33" strokeWidth="9" />
                  </> : <rect className="d" x={p.x - s / 2} y={p.y - s / 2} width={s} height={s} rx="6" transform={`rotate(45 ${p.x} ${p.y})`} fill="#fff" stroke="#2f7be0" strokeWidth="10" />}
                  <text className="lb" x={lx + (p.ldx || 0)} y={ly} fontSize="30" fontWeight="700" textAnchor={an}>{p.n}</text>
                </g>
              );
            })}
            {Object.entries(grp).sort((a, b) => a[1].some(([t]) => t.id === mt?.id) - b[1].some(([t]) => t.id === mt?.id)).map(([l, arr]) => {
              const here = PI[l], hf = isSq(here) ? 44 : 37, cy = here.y - hf - 58, n = arr.length;
              return (
                <g key={l} className="pin" style={{ transformBox: 'fill-box', pointerEvents: 'none' }}>
                  <path d={`M${here.x - 13} ${cy + 22}L${here.x} ${here.y - hf - 6}L${here.x + 13} ${cy + 22}Z`} fill="#1b1d33" />
                  {arr.map(([t, i], k) => {
                    const x = here.x + (k - (n - 1) / 2) * 48, on = !!t.id && mt?.id === t.id;
                    if (fx?.k === 'abduct' && fx.tid === t.id) return null; // drawn by the Aerodactyl animation instead
                    return (
                      <g key={t.id || k} className="tok" data-tid={t.id} data-x={x} data-y={cy} style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={ev => { ev.stopPropagation(); if (t.id && mover !== t.id) { setMover(t.id); setSteps(0); } }}>
                        {on && <g className="hlRing" fill="none"><circle cx={x} cy={cy} r="45" className="hlOut" /><circle cx={x} cy={cy} r="45" className="hlIn" /></g>}
                        <Token t={t} c={col(t, i)} x={x} y={cy} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            <defs><filter id="eol" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="d" /><feFlood floodColor="#fff" /><feComposite in2="d" operator="in" result="o" /><feGaussianBlur in="d" stdDeviation="2.5" result="b" /><feOffset in="b" dy="4" result="bo" /><feFlood floodColor="#000" floodOpacity=".3" /><feComposite in2="bo" operator="in" result="sh" /><feMerge><feMergeNode in="sh" /><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            {Object.entries(eg).map(([l, arr]) => { const p = PI[l]; return arr.map((x, k) => {
              const cx = p.x + (k - (arr.length - 1) / 2) * 76 + (TRN[x.k] ? TRX : 0), cy = p.y + (arr.length > 1 ? (k % 2 ? 10 : -10) : 0), mv = x.k === 'rocket', es = ESZ[x.k] || 116;
              if (fx?.k === 'rocket' && fx.entId === x.id) return null; // drawn by the steal animation
              return (
                <g key={x.id} className={'ent' + (mv ? ' rkt' : '')} transform={`translate(${cx} ${cy})`} style={{ cursor: 'pointer' }} onClick={ev => { ev.stopPropagation(); if (mv) { if (mover !== 'ent:' + x.id) { setMover('ent:' + x.id); setSteps(0); } } else if (x.k === 'egg' || x.k === 'item') tapEgg(x); else open(l); }}>
                  <title>{entName(x) + (mv ? ' (tap to move it with the arrow keys)' : x.k === 'egg' || x.k === 'item' ? ' (walk a player here or tap to pick it up)' : x.k === 'fire' || x.k === 'sudo' ? ' (blocks this space)' : '')}</title>
                  {mv && mc?.id === 'ent:' + x.id && <g className="hlRing" fill="none"><circle r="50" className="hlOut" /><circle r="50" className="hlIn" /></g>}
                  {TRN[x.k] && <ellipse rx={es * 0.3} ry={es * 0.42} fill="transparent" />}
                  <g className="esp" filter="url(#eol)" style={TRN[x.k] ? { pointerEvents: 'none' } : undefined}><image href={entIc(x)} x={-es / 2} y={-es / 2} width={es} height={es} style={{ imageRendering: x.k === 'fire' || x.k === 'item' ? undefined : 'pixelated' }} /></g>
                  {mv && <><circle cx="26" cy="-26" r="11" fill="#c0303a" stroke="#fff" strokeWidth="3" /><text x="26" y="-21.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">R</text></>}
                </g>
              );
            }); })}
            {fx?.k === 'rocket' && PI[fx.at] && (() => {
              const p = PI[fx.at], arr = eg[fx.at] || [], k = Math.max(0, arr.findIndex(x => x.id === fx.entId)), n = arr.length;
              const rx = p.x + (k - (n - 1) / 2) * 76 + TRX, ry = p.y + (n > 1 ? (k % 2 ? 10 : -10) : 0), py = p.y - (isSq(p) ? 44 : 37) - 58, sz = fx.doll ? 64 : 96;
              const loot = <g filter="url(#eol)"><image href={fx.img} x={-sz / 2} y={-sz / 2} width={sz} height={sz} style={{ imageRendering: 'pixelated' }} /></g>;
              return (
                <g className="fx" style={{ pointerEvents: 'none' }}>
                  <g ref={rkRef} style={{ transform: `translate(${rx}px,${ry}px)` }}>
                    <g ref={rkLoot} style={{ opacity: 0 }} transform="translate(0 -78)">{loot}</g>
                    <g filter="url(#eol)"><image href={entIc({ k: 'rocket' })} x={-ESZ.rocket / 2} y={-ESZ.rocket / 2} width={ESZ.rocket} height={ESZ.rocket} style={{ imageRendering: 'pixelated' }} /></g>
                    <circle cx="26" cy="-26" r="11" fill="#c0303a" stroke="#fff" strokeWidth="3" /><text x="26" y="-21.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">R</text>
                  </g>
                  <g ref={lootRef} data-px={p.x} data-py={py} data-rx={rx} data-ry={ry} style={{ opacity: 0 }}>{loot}</g>
                </g>); })()}
            {fx?.k === 'meteor' && PI[fx.at] && (() => { const p = PI[fx.at]; return (
              <g className="fx" style={{ pointerEvents: 'none' }} transform={`translate(${p.x} ${p.y})`}>
                <g ref={boomRef}>
                  <ellipse data-s="1" rx="56" ry="20" cy="10" fill="#2b2320" opacity="0" />
                  <circle data-b="1" r="115" fill="#ffd36b" style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0 }} />
                  <circle data-b="1" r="80" fill="#f7863a" style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0 }} />
                  <circle data-b="1" r="145" fill="none" stroke="#fff3c4" strokeWidth="8" style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0 }} />
                </g>
                <g ref={metRef} style={{ opacity: 0 }}><image href={METEOR} x={-14 * 3} y={-26 * 3} width="120" height="120" /></g>
              </g>); })()}
            {fx?.k === 'abduct' && PI[fx.from] && PI[fx.to] && (() => {
              const t = S.trainers.find(x => x.id === fx.tid); if (!t) return null;
              const ti = S.trainers.indexOf(t), c = col(t, ti), a = PI[fx.from], b = PI[fx.to], flip = b.x > a.x;
              const tok = (x, y, extra) => <g {...extra}><Token t={t} c={c} x={x} y={y} /></g>;
              const ty = p => p.y - (isSq(p) ? 44 : 37) - 58;
              return (
                <g className="fx" style={{ pointerEvents: 'none' }}>
                  <g ref={abA}><g className="fxPulse hlRing" fill="none"><circle cx={a.x} cy={ty(a)} r="46" className="hlOut" /><circle cx={a.x} cy={ty(a)} r="46" className="hlIn" /></g>{tok(a.x, ty(a))}</g>
                  <g ref={abB} style={{ opacity: 0 }}>{tok(b.x, ty(b))}</g>
                  <g ref={abRef} style={{ transform: `translate(${a.x + 260}px,${a.y - 760}px)` }}>
                    <g data-tok="1" style={{ opacity: 0 }}><path d="M-6 -6L0 26L6 -6" stroke="#1b1d33" strokeWidth="4" fill="none" />{tok(0, 34)}</g>
                    <g transform={flip ? 'scale(-1 1)' : undefined} filter="url(#eol)"><image href={spr(142)} x="-90" y="-128" width="180" height="180" style={{ imageRendering: 'pixelated' }} /></g>
                  </g>
                </g>); })()}
          </svg>
        </div>
        <TurnWidget />
        <button className="open-d" id="openD" hidden={drawer} onClick={() => setDrawer(true)}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></g></svg>Place details</button>
        <aside className={'drawer place' + (drawer ? ' open' : '')} id="drawer" aria-label="Place details">
          <div className="dbar"><span>Place details</span><button className="ghost sm" id="closeD" aria-label="Close place details" onClick={() => setDrawer(false)}><span aria-hidden="true">✕</span>Close</button></div>
          <div id="place"><PlaceDetails /></div>
        </aside>
      </div>
    </section>
  );
}
