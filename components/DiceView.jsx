'use client';
// Dice page: one or two d6 and the table's house rules.
import { useEffect, useRef, useState } from 'react';
import { rnd, reduceM, onSpace } from '@/lib/game';
import { useGame } from './GameProvider';

const PIPS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[30, 30], [50, 50], [70, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]], 6: [[30, 27], [70, 27], [30, 50], [70, 50], [30, 73], [70, 73]] };

// The last roll is kept in this browser, so the dice look the same when someone comes back to the page.
const ROLL = 'pbg.roll', okDice = a => Array.isArray(a) && a.length === 2 && a.every(n => PIPS[n]);
const readRoll = () => { try { const r = JSON.parse(localStorage.getItem(ROLL)); if (okDice(r?.faces)) return { faces: r.faces, last: okDice(r.last) ? r.last : null }; } catch {} return { faces: [6, 6], last: null }; };
const keepRoll = (faces, last) => { try { localStorage.setItem(ROLL, JSON.stringify({ faces, last })); } catch {} };

function Face({ n }) {
  return (
    <svg viewBox="0 0 100 100">
      <rect x="6" y="10" width="88" height="86" rx="18" className="dsh" />
      <rect x="6" y="6" width="88" height="86" rx="18" className="dfc" strokeWidth="5" />
      {PIPS[n].map(([x, y], i) => <circle key={i} cx={x} cy={y - 2} r="8.5" className={n === 1 ? 'dpip one' : 'dpip'} />)}
    </svg>
  );
}

export default function DiceView() {
  const { S, setState } = useGame();
  const [two, setTwo] = useState(() => { try { return localStorage.getItem('pbg.dice2') === '1'; } catch { return false; } });
  const [faces, setFaces] = useState(() => readRoll().faces);
  const [last, setLast] = useState(() => readRoll().last);
  const [anim, setAnim] = useState(0), [rolling, setRolling] = useState(false);
  const [rules, setRules] = useState(S.state.rules || '');
  const [saved, setSaved] = useState('');
  const tick = useRef();
  useEffect(() => () => clearTimeout(tick.current), []);

  const roll = () => {
    clearTimeout(tick.current); setAnim(a => a + 1); setRolling(true);
    const fin = [rnd(6), rnd(6)]; let k = 0;
    keepRoll(fin, fin); // saved straight away, in case they leave while the dice are still rolling
    const step = () => {
      if (reduceM() || k >= 6) { setFaces(fin); setLast(fin); return; }
      setFaces([rnd(6), rnd(6)]); k++; tick.current = setTimeout(step, 70);
    };
    step();
  };
  const rollRef = useRef(roll); rollRef.current = roll;
  useEffect(() => onSpace(() => rollRef.current()), []);
  const toggle = () => { const n = !two; setTwo(n); setLast(null); keepRoll(faces, null); try { localStorage.setItem('pbg.dice2', n ? '1' : '0'); } catch {} };
  const hint = (two ? 'Tap a die or press Space to roll both' : 'Tap the die or press Space to roll');

  return (
    <section id="v-dice">
      <div className="dpage">
        <div className="card diebig">
          <div className="dhead"><h2 id="dtitle">{two ? 'Two six-sided dice' : 'Six-sided die'}</h2><button className="ghost sm" id="d2t" onClick={toggle}>{two ? 'Remove second die' : <><span className="d2p" aria-hidden="true">+</span>Add a second die</>}</button></div>
          <div className={'drow' + (two ? ' two' : '')}>
            <button key={'a' + anim} className={'die' + (rolling ? ' roll' : '')} onAnimationEnd={() => setRolling(false)} aria-label="Roll the dice" onClick={roll}><Face n={faces[0]} /></button>
            {two && <button key={'b' + anim} className={'die' + (rolling ? ' roll' : '')} aria-label="Roll the dice" onClick={roll}><Face n={faces[1]} /></button>}
          </div>
          <button className="red" id="roll" onClick={roll}>{two ? 'Roll 2d6' : 'Roll d6'}</button>
          <div className="dlast" id="dlast" aria-live="polite">
            {last ? (two ? <>Rolled {last[0]} + {last[1]} = <b>{last[0] + last[1]}</b></> : <>Rolled <b>{last[0]}</b></>) : hint}
          </div>
        </div>
        <div className="card rulesc">
          <h2>House rules</h2>
          <textarea id="rules" aria-label="House rules" value={rules} onChange={ev => { setRules(ev.target.value); setSaved(''); }} />
          <div className="row"><button id="saveRules" onClick={() => { setState({ rules }); setSaved('Saved'); }}>Save rules</button><span className="muted" id="rulesMsg">{saved}</span></div>
        </div>
      </div>
    </section>
  );
}
