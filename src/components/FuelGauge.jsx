import { vibrar } from '../lib/haptics.js';

// Medidor de combustible como el de la hoja de conformidad: E ··· F con aguja animada
const ANG = { bajo: -60, medio: 0, alto: 60 };

export default function FuelGauge({ value, onChange }) {
  const rot = value ? ANG[value] : -90;
  const ticks = Array.from({ length: 13 }, (_, i) => -90 + i * 15);
  const elegir = (v) => { vibrar('tap'); onChange(v); };
  return (
    <div className="gauge">
      <svg viewBox="0 0 300 175" role="img" aria-label={`Nivel de combustible: ${value || 'sin elegir'}`}>
        <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />
        <path d="M30 150 A120 120 0 0 1 90 46" fill="none" stroke="#F3C7C3" strokeWidth="14" strokeLinecap="round" />
        <path d="M210 46 A120 120 0 0 1 270 150" fill="none" stroke="#CDEBD9" strokeWidth="14" strokeLinecap="round" />
        {ticks.map((a) => {
          const r = (a * Math.PI) / 180;
          const x1 = 150 + Math.sin(r) * 98, y1 = 150 - Math.cos(r) * 98;
          const x2 = 150 + Math.sin(r) * (a % 45 === 0 ? 84 : 90), y2 = 150 - Math.cos(r) * (a % 45 === 0 ? 84 : 90);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-3)" strokeWidth={a % 45 === 0 ? 3 : 1.5} strokeLinecap="round" />;
        })}
        <text x="38" y="172" fontSize="18" fontWeight="700" fill="var(--ink)" fontFamily="Inter">E</text>
        <text x="252" y="172" fontSize="18" fontWeight="700" fill="var(--ink)" fontFamily="Inter">F</text>
        <g className="needle" style={{ transform: `rotate(${rot}deg)` }}>
          <path d="M146 150 L150 62 L154 150 Z" fill={value ? 'var(--ink)' : 'var(--muted-2)'} />
        </g>
        <circle cx="150" cy="150" r="12" fill="var(--ink)" />
        <circle cx="150" cy="150" r="4" fill="var(--amber)" />
      </svg>
      <div className="gauge-opts" role="radiogroup" aria-label="Nivel de combustible">
        {[['bajo', 'Bajo'], ['medio', 'Medio'], ['alto', 'Alto']].map(([v, l]) => (
          <button type="button" key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => elegir(v)}>{l}</button>
        ))}
      </div>
    </div>
  );
}
