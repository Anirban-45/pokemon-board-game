'use client';
// Top bar: logo, page tabs, the menu (region, champion, help, credits, theme, restart) and Share.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { byMouse } from '@/lib/game';
import { useGame } from './GameProvider';
import { LOGO } from '@/lib/data';
import { musicOn, musicOff, soundSaved, saveSound } from '@/lib/music';

const TABS = [['/', 'Region map'], ['/party/', 'Party'], ['/wheels/', 'Wheels'], ['/dice/', 'Dice']];
const shareUrl = () => location.origin + (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/';

const Sun = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></g></svg>;
const Moon = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" /></svg>;

const Spk = ({ on }) => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />{on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}</g></svg>;

/** Background music switch. Browsers only allow sound after a click, so a saved "on" starts at the first click. */
function useSound() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!soundSaved()) return; setOn(true);
    const go = () => { musicOn(); window.removeEventListener('pointerdown', go); window.removeEventListener('keydown', go); };
    window.addEventListener('pointerdown', go); window.addEventListener('keydown', go);
    return () => { window.removeEventListener('pointerdown', go); window.removeEventListener('keydown', go); };
  }, []);
  const toggle = () => { const n = !on; setOn(n); saveSound(n); n ? musicOn() : musicOff(); };
  return [on, toggle];
}

function useDark() {
  const calc = () => { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  const [dark, setDark] = useState(calc);
  useEffect(() => { const mq = matchMedia('(prefers-color-scheme: dark)'), f = () => setDark(calc()); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, []);
  const toggle = () => { const n = calc() ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('johto.theme', n); } catch {} setDark(n === 'dark'); };
  return [dark, toggle];
}

export default function Header() {
  const { S, setDlg, restart, toast } = useGame();
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [dark, toggleDark] = useDark();
  const [sound, toggleSound] = useSound();
  const wrap = useRef(null), btn = useRef(null);
  const champ = (S.state.hof || []).at(-1);
  const router = useRouter();

  // Keys 1-4 jump to the four pages (ignored while typing or when a dialog is open).
  useEffect(() => {
    const key = ev => {
      const i = '1234'.indexOf(ev.key);
      if (i < 0 || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
      const tg = ev.target; if (tg.closest && tg.closest('input,textarea,select,[contenteditable]')) return;
      if (document.querySelector('dialog[open]')) return;
      ev.preventDefault(); document.activeElement?.blur?.(); router.push(TABS[i][0]);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [router]);

  useEffect(() => {
    if (!open) return;
    const click = ev => { if (!wrap.current?.contains(ev.target)) setOpen(false); };
    const key = ev => { if (ev.key === 'Escape') { setOpen(false); if (!byMouse()) btn.current?.focus(); } };
    document.addEventListener('click', click); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key); };
  }, [open]);

  const item = fn => () => { setOpen(false); fn(); };
  const share = async () => {
    const url = shareUrl();
    try { if (navigator.share) { await navigator.share({ title: 'Pokémon Regions', url }); return; } } catch (x) { if (x.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied'); return; } catch {}
    setDlg('share');
  };
  const isOn = h => (h === '/' ? path === '/' : path.startsWith(h.slice(0, -1)));

  return (
    <header>
      <div className="top">
        <div className="brand"><Link className="logo" href="/" aria-label="Pokémon Regions board game, go to the map"><span className="lmark"><img src={LOGO} alt="" /></span><span className="lword"><h1>Pokémon Regions</h1><small>Board game</small></span></Link></div>
        <nav id="tabs">{TABS.map(([h, n], i) => <Link key={h} href={h} aria-current={isOn(h) ? 'page' : undefined} aria-keyshortcuts={String(i + 1)} title={n + ' (press ' + (i + 1) + ')'}>{n}</Link>)}</nav>
        <div className="hact">
          <div className="sync" id="sync" title="Saved in this browser only"><i></i><span>Saved in this browser only</span></div>
          <div className="hmw" ref={wrap}>
            <button className="hb" id="menuB" ref={btn} aria-haspopup="true" aria-expanded={open} aria-controls="hmenu" onClick={() => setOpen(o => !o)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg><span className="mbl">Menu</span>
            </button>
            <div className="hmenu" id="hmenu" hidden={!open}>
              <label className="mreg"><span>Region</span><select id="region" aria-label="Region" value="johto" onChange={() => {}}><option value="johto">Johto</option><option disabled>Kanto (soon)</option><option disabled>Hoenn (soon)</option><option disabled>Sinnoh (soon)</option></select></label>
              <div className="msep"></div>
              <button className={'mi' + (champ ? ' has' : '')} id="champB" onClick={item(() => setDlg('champ'))}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9.5 17h5" /></g></svg>
                <span>Hall of Fame<small id="champL">{champ ? champ.name + ' is the Champion' : 'No Champion yet'}</small></span>
              </button>
              <button className="mi" id="helpB" onClick={item(() => setDlg('welcome'))}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" /><path d="M12 17h.01" /></g></svg><span>How to play</span>
              </button>
              <Link className="mi" id="wikiM" href="/wiki/" onClick={() => setOpen(false)}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /><path d="M9 8h7M9 12h5" /></g></svg><span>Wiki<small>Rules, battles, events &amp; places</small></span>
              </Link>
              <button className="mi" id="credM" onClick={item(() => setDlg('credits'))}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /></svg><span>Credits</span>
              </button>
              <div className="msep"></div>
              <button className="mi" id="theme" onClick={item(toggleDark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>{dark ? <Sun /> : <Moon />}<span>{dark ? 'Light mode' : 'Dark mode'}</span></button>
              <button className="mi" id="soundB" onClick={toggleSound} aria-pressed={sound} title={sound ? 'Turn the music off' : 'Turn the music on'}><Spk on={sound} /><span>{sound ? 'Music: on' : 'Music: off'}</span></button>
              <div className="msep"></div>
              <button className="mi mdanger" id="restart" onClick={item(restart)}>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></g></svg><span>Restart game</span>
              </button>
            </div>
          </div>
          <button className="hb" id="share" aria-label="Share" onClick={share}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></g></svg><span className="shl2">Share</span>
          </button>
        </div>
      </div>
    </header>
  );
}
