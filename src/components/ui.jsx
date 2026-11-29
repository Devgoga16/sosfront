import { ESTADO, COMBUSTIBLE } from '../lib/format.js';

export function StatusPill({ estado }) {
  const e = ESTADO[estado] || { label: estado, cls: 'n' };
  return <span className={`pill ${e.cls}`}>{e.label}</span>;
}

export function Field({ label, hint, children }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

export function Seg({ value, onChange, options }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button type="button" key={String(o.value)} role="radio" aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const FuelSelector = ({ value, onChange }) => (
  <Seg value={value} onChange={onChange} options={Object.entries(COMBUSTIBLE).map(([v, l]) => ({ value: v, label: l }))} />
);

export function ErrorMsg({ error }) {
  if (!error) return null;
  return <div className="alert alert-err" role="alert">{error.message || String(error)}</div>;
}

export const Spinner = () => <div className="spinner" aria-label="Cargando" />;

const STAR = 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z';
export function StarRating({ value, onChange, size }) {
  return (
    <div className="stars" role="radiogroup" aria-label="Calificación de 1 a 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} aria-label={`${n} de 5`} aria-checked={value === n} role="radio"
          onClick={onChange ? () => onChange(n) : undefined} disabled={!onChange} style={!onChange ? { cursor: 'default' } : undefined}>
          <svg viewBox="0 0 24 24" style={size ? { width: size, height: size } : undefined}>
            <path d={STAR} fill={n <= value ? '#FFB33D' : '#E2DDD1'} />
          </svg>
        </button>
      ))}
    </div>
  );
}
