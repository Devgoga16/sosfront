import { ESTADO, COMBUSTIBLE, iniciales } from '../lib/format.js';
import Icon from './Icon.jsx';

export function StatusPill({ estado }) {
  const e = ESTADO[estado] || { label: estado, cls: 'n' };
  return <span className={`pill ${e.cls}`}>{e.label}</span>;
}

export function Field({ label, hint, children, htmlFor }) {
  return (
    <div className="field">
      {label && <label htmlFor={htmlFor}>{label}</label>}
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
  return <div className="alert alert-err" role="alert"><Icon name="alert" size={18} /><span>{error.message || String(error)}</span></div>;
}

export const Spinner = () => <div className="row" style={{ justifyContent: 'center', padding: 40, color: 'var(--muted)' }}><div className="spinner" aria-label="Cargando" /></div>;

export function Skeleton({ h = 16, w = '100%', r, style }) {
  return <div className="skel" style={{ height: h, width: w, borderRadius: r, ...style }} />;
}

export function SkeletonList({ n = 4, h = 72 }) {
  return <div className="stack-sm">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} h={h} r={16} />)}</div>;
}

const COLORES = ['#FFE3B8', '#DDEBF7', '#E1F4E9', '#F7DDE9', '#E8E1F7', '#F3E9D2'];
export function Avatar({ nombre = '', size = 36, dark }) {
  const idx = [...nombre].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORES.length;
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: dark ? 'var(--dark-3)' : COLORES[idx], color: dark ? '#fff' : 'var(--ink)' }} aria-hidden="true">
      {iniciales(nombre)}
    </span>
  );
}

export const Plate = ({ placa }) => <span className="plate mono">{placa}</span>;

export function Empty({ icon = 'list', titulo, texto, children }) {
  return (
    <div className="empty">
      <div className="em-ic"><Icon name={icon} size={24} /></div>
      <h3>{titulo}</h3>
      {texto && <p className="small">{texto}</p>}
      {children}
    </div>
  );
}

const STAR = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
export function StarRating({ value = 0, onChange, small }) {
  return (
    <div className={`stars${small ? ' sm' : ''}`} role={onChange ? 'radiogroup' : 'img'} aria-label={onChange ? 'Calificación de 1 a 5' : `${value} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} aria-label={`${n} de 5`} aria-checked={value === n} role={onChange ? 'radio' : undefined}
          className={onChange && n <= value ? 'on' : ''} onClick={onChange ? () => onChange(n) : undefined} disabled={!onChange}
          style={!onChange ? { cursor: 'default' } : { transitionDelay: `${(n - 1) * 25}ms` }}>
          <svg viewBox="0 0 24 24"><path d={STAR} fill={n <= value ? '#FFB33D' : '#E7E2D7'} /></svg>
        </button>
      ))}
    </div>
  );
}
