'use client';
// A burst of flat paper confetti over everything, also over an open dialog (popover = top layer). Runs once per `run` value.
import { useEffect, useRef } from 'react';
import { reduceM } from '@/lib/game';

const COLS = ['#f3cf5a', '#e0634a', '#4fae5a', '#4a90d9', '#f4efe2', '#b779c9'];

export default function Confetti({ run }) {
  const r = useRef(null);
  useEffect(() => {
    const c = r.current; if (!run || !c || reduceM()) return;
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), g = c.getContext('2d');
    c.width = W * dpr; c.height = H * dpr; g.scale(dpr, dpr);
    try { c.showPopover(); } catch { /* older browsers: it stays behind the dialog */ }
    c.style.display = 'block';
    // Two cannons from the lower corners, then a lighter fall from the top.
    const n = W < 640 ? 45 : 80, rnd = (a, b) => a + Math.random() * (b - a), up = Math.sqrt(H) * 34;
    const bit = o => ({ w: rnd(6, 11), h: rnd(9, 16), c: COLS[Math.floor(Math.random() * COLS.length)], a: rnd(0, 6), va: rnd(-6, 6), f: rnd(0, 6), vf: rnd(5, 11), t: 0, ...o });
    const bits = [];
    for (let i = 0; i < n; i++) for (const s of [1, -1]) bits.push(bit({ x: s > 0 ? -10 : W + 10, y: H * 0.85, vx: s * rnd(0.15, 1) * Math.min(W, 1100) * 0.85, vy: -rnd(0.55, 1.1) * up, t: -rnd(0, 0.25) }));
    for (let i = 0; i < n; i++) bits.push(bit({ x: rnd(0, W), y: -20, vx: rnd(-30, 30), vy: rnd(20, 90), t: -rnd(0.5, 2.2) }));
    let raf, last = performance.now(), age = 0;
    const stop = () => { cancelAnimationFrame(raf); try { c.hidePopover(); } catch { /* not open */ } c.style.display = 'none'; };
    const step = now => {
      const dt = Math.min(0.04, (now - last) / 1000); last = now; age += dt; g.clearRect(0, 0, W, H); let live = 0;
      for (const b of bits) {
        b.t += dt; if (b.t < 0) { live++; continue; }
        b.vx *= 1 - 1.1 * dt; b.vy += 620 * dt; if (b.vy > 190) b.vy = 190;
        b.x += (b.vx + Math.sin(b.f) * 22) * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f += b.vf * dt;
        if (b.y > H + 20) continue; live++;
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.f)); g.globalAlpha = Math.max(0, Math.min(1, 6 - age)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
      }
      if (live && age < 6) raf = requestAnimationFrame(step); else stop();
    };
    raf = requestAnimationFrame(step);
    return stop;
  }, [run]);
  return <canvas ref={r} popover="manual" className="confetti" aria-hidden="true" />;
}
