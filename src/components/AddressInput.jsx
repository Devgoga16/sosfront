import Icon from './Icon.jsx';

// Campo de dirección en texto plano (sin sugerencias ni mapa).
// value = { direccion }. Al escribir se descartan coordenadas antiguas.
export default function AddressInput({ value, onChange, placeholder, required, icon = 'pin' }) {
  return (
    <div className="input-ic">
      <span className="ic"><Icon name={icon} size={18} /></span>
      <input className="input" value={value?.direccion || ''} placeholder={placeholder} required={required}
        autoComplete="street-address" onChange={(e) => onChange({ direccion: e.target.value })} />
    </div>
  );
}
