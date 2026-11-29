// Diagrama del auto visto desde arriba. Toca para marcar un daño (x, y relativos 0–1).
function CarSvg() {
  return (
    <svg viewBox="0 0 180 300" aria-hidden="true">
      <rect x="20" y="8" width="140" height="284" rx="56" fill="#ECE8DE" stroke="#151514" strokeWidth="4" />
      <rect x="38" y="62" width="104" height="56" rx="16" fill="#A9BFCF" />
      <rect x="38" y="196" width="104" height="44" rx="14" fill="#A9BFCF" />
      <rect x="8" y="70" width="14" height="40" rx="6" fill="#151514" />
      <rect x="158" y="70" width="14" height="40" rx="6" fill="#151514" />
      <rect x="8" y="196" width="14" height="40" rx="6" fill="#151514" />
      <rect x="158" y="196" width="14" height="40" rx="6" fill="#151514" />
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
    onAdd({ x: +x.toFixed(3), y: +y.toFixed(3), nota: '' });
  }
  return (
    <div className={`diagram${readOnly ? ' ro' : ''}`}>
      <div className="lbl">De frente</div>
      <div style={{ position: 'relative' }} onClick={handle} role={readOnly ? 'img' : 'button'}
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
