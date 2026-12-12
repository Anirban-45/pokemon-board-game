'use client';
// Page frame: header, main area, footer, dialogs and the toast, inside the game store.
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GameProvider, { useGame } from './GameProvider';
import Header from './Header';
import Dialogs from './Dialogs';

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
  const { setDlg } = useGame();
  useEffect(() => { document.body.classList.toggle('map-on', onMap); }, [onMap]);
  useEffect(() => {
    try { if (!localStorage.getItem('pbg.seen')) { const t = setTimeout(() => setDlg(d => d || 'welcome'), 400); return () => clearTimeout(t); } } catch {}
  }, [setDlg]);
  return (
    <>
      <Header />
      <main>
        {children}
        <footer className="foot"><span>Pokémon Board Game · a fan-made table companion</span><Link className="btn ghost sm" href="/wiki/">Wiki</Link><button className="ghost sm" onClick={() => setDlg('credits')}>Credits</button></footer>
      </main>
      <Dialogs />
      <Toast />
    </>
  );
}

export default function Shell({ children }) {
  return <GameProvider><Frame>{children}</Frame></GameProvider>;
}
