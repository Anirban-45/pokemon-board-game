'use client';
// A Pokémon's name, shortened (Alolan Exeggutor → A. Exeggutor) only when the full one doesn't fit on one line.
import { useEffect, useRef, useState } from 'react';
import { abName } from '@/lib/game';

export default function FitName({ n }) {
  const ref = useRef(null), [short, setShort] = useState(false), ab = abName(n), can = ab !== n;
  useEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!can || !box) return;
    const cx = document.createElement('canvas').getContext('2d');
    const fit = () => {
      const b = getComputedStyle(box), f = getComputedStyle(el);
      cx.font = `${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
      setShort(cx.measureText(n).width > box.clientWidth - parseFloat(b.paddingLeft) - parseFloat(b.paddingRight) - 1);
    };
    const ro = new ResizeObserver(fit); ro.observe(box); let on = true; document.fonts?.ready.then(() => on && fit());
    return () => { on = false; ro.disconnect(); };
  }, [n, can]);
  return <b ref={ref} title={can && short ? n : undefined}>{can && short ? ab : n}</b>;
}
