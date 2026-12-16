// A Pokémon type's icon, sized to the text next to it. Decorative: the chip's label and title name the type.
import { TYPES } from '@/lib/data';
import { TYPE_ICONS } from '@/lib/typeicons';

export default function TypeIcon({ t }) {
  const shapes = TYPE_ICONS[t]; if (!shapes) return null;
  return (
    <svg className="tyi" viewBox="40 40 176 176" aria-hidden="true">
      {shapes.map((s, i) => typeof s === 'string' ? <path key={i} d={s} fill="#fff" /> : <path key={i} d={s[0]} fill={TYPES[t]} />)}
    </svg>
  );
}
