'use client';
// Page frame: header, main area, footer, dialogs and the toast, inside the game store.
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GameProvider, { useGame } from './GameProvider';
import Header from './Header';
import Dialogs from './Dialogs';
import { LOGO } from '@/lib/data';
import { watchInput } from '@/lib/game';

function Toast() {
  const { toastMsg, setToast, put } = useGame();
  if (!toastMsg) return null;
  return (
    <div id="toast" key={toastMsg.m} role="status">
      <span id="toastm">{toastMsg.m}</span>
      {toastMsg.undo && <button className="sm" id="undo" onClick={() => { put(toastMsg.undo[0], toastMsg.undo[1]); setToast(null); }}>Undo</button>}
    </div>
  );
}

function Frame({ children }) {
  const path = usePathname() || '/';
  const onMap = path === '/' || path === '';
  const { setDlg, setDrawer } = useGame();
  useEffect(() => watchInput(), []);
  useEffect(() => { document.body.classList.toggle('map-on', onMap); }, [onMap]);
  // Leaving the map closes Place details, so coming back shows the whole map. Links to a place still open it.
  useEffect(() => { if (!onMap) setDrawer(false); }, [onMap, path, setDrawer]);
  useEffect(() => {
    try { if (!localStorage.getItem('pbg.seen')) { const t = setTimeout(() => setDlg(d => d || 'welcome'), 400); return () => clearTimeout(t); } } catch {}
  }, [setDlg]);
  return (
    <>
      <Header />
      <main>
        {children}
        <footer className="foot">
          <div className="fbrand"><img src={LOGO} alt="" /><b>Pokémon Regions</b></div>
          <nav className="flinks" aria-label="More"><Link className="btn ghost sm" href="/wiki/">Wiki</Link><button className="ghost sm" onClick={() => setDlg('welcome')}>How to play</button><button className="ghost sm" onClick={() => setDlg('credits')}>Credits</button></nav>
          <p className="ffine">Unofficial fan project. Pokémon © Nintendo, Game Freak and The Pokémon Company.</p>
        </footer>
      </main>
      <Dialogs />
      <Toast />
    </>
  );
}

export default function Shell({ children }) {
  return <GameProvider><Frame>{children}</Frame></GameProvider>;
}
