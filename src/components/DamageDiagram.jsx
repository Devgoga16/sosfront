import { vibrar } from '../lib/haptics.js';

// Diagrama del auto visto desde arriba. Toca para marcar un daño (x, y relativos 0–1).
function CarSvg() {
  return (
    <svg viewBox="0 0 180 300" aria-hidden="true">
      <defs>
        <linearGradient id="carBody" x1="0" x2="1"><stop offset="0" stopColor="#E9E4D8" /><stop offset=".5" stopColor="#F6F3EC" /><stop offset="1" stopColor="#E9E4D8" /></linearGradient>
      </defs>
      <rect x="8" y="64" width="14" height="44" rx="6" fill="#2A2926" />
      <rect x="158" y="64" width="14" height="44" rx="6" fill="#2A2926" />
      <rect x="8" y="196" width="14" height="44" rx="6" fill="#2A2926" />
      <rect x="158" y="196" width="14" height="44" rx="6" fill="#2A2926" />
      <rect x="20" y="8" width="140" height="284" rx="58" fill="url(#carBody)" stroke="#2A2926" strokeWidth="3.5" />
      <path d="M40 74 Q90 56 140 74 L134 120 Q90 112 46 120 Z" fill="#AFC3D2" />
      <path d="M46 196 Q90 204 134 196 L138 238 Q90 252 42 238 Z" fill="#AFC3D2" />
      <rect x="44" y="128" width="92" height="60" rx="12" fill="none" stroke="#D3CDBF" strokeWidth="2" />
      <rect x="34" y="16" width="22" height="9" rx="4" fill="#FFE3A8" />
      <rect x="124" y="16" width="22" height="9" rx="4" fill="#FFE3A8" />
      <rect x="34" y="276" width="22" height="8" rx="4" fill="#E8A49E" />
      <rect x="124" y="276" width="22" height="8" rx="4" fill="#E8A49E" />
    </svg>
  );
}

export default function DamageDiagram({ danos = [], onAdd, readOnly }) {
  function handle(e) {
    if (readOnly || !onAdd) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    vibrar('tap');
    onAdd({ x: +x.toFixed(3), y: +y.toFixed(3), nota: '' });
  }
  return (
    <div className={`diagram${readOnly ? ' ro' : ''}`}>
      <div className="lbl">De frente</div>
      <div className="car" onClick={handle} role={readOnly ? 'img' : 'button'}
        aria-label={readOnly ? `Diagrama con ${danos.length} daño(s)` : 'Toca el auto para marcar un daño'}>
        <CarSvg />
        {danos.map((d, i) => (
          <span key={i} className="mk" style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%` }}>{i + 1}</span>
        ))}
      </div>
      <div className="lbl">Posterior</div>
    </div>
  );
}
