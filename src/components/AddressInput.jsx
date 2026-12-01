import { useEffect, useId, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import Icon from './Icon.jsx';

const nuevaSesion = () => (crypto.randomUUID?.() || String(Math.random()).slice(2));

// Campo de dirección con sugerencias (Google Places u OpenStreetMap según el backend).
// value = { direccion, lat?, lng?, placeId? }
export default function AddressInput({ value, onChange, placeholder, required, icon = 'pin' }) {
  const [texto, setTexto] = useState(value?.direccion || '');
  const [items, setItems] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [proveedor, setProveedor] = useState('');
  const [buscando, setBuscando] = useState(false);
  const sesion = useRef(nuevaSesion());
  const ultimo = useRef('');
  const listId = useId();

  useEffect(() => { if ((value?.direccion || '') !== texto && !abierto) setTexto(value?.direccion || ''); }, [value?.direccion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const q = texto.trim();
    if (q.length < 3 || q === ultimo.current) { setBuscando(false); if (q.length < 3) setItems([]); return; }
    let vigente = true; // si se sigue escribiendo, se ignora la respuesta vieja
    const t = setTimeout(async () => {
      setBuscando(true);
      try {
        const r = await api(`/lugares/buscar?q=${encodeURIComponent(q)}&sesion=${sesion.current}`);
        if (vigente) { setItems(r.items || []); setProveedor(r.proveedor); setActivo(-1); }
      } catch { if (vigente) setItems([]); }
      finally { if (vigente) setBuscando(false); }
    }, 280);
    return () => { vigente = false; clearTimeout(t); };
  }, [texto]);

  async function elegir(it) {
    setAbierto(false);
    ultimo.current = it.direccion || [it.principal, it.secundario].filter(Boolean).join(', ');
    setTexto(ultimo.current);
    let lugar = { direccion: ultimo.current, lat: it.lat, lng: it.lng, placeId: it.id };
    if (it.lat == null) {
      try {
        const d = await api(`/lugares/detalle/${encodeURIComponent(it.id)}?sesion=${sesion.current}`);
        lugar = { direccion: d.direccion || ultimo.current, lat: d.lat, lng: d.lng, placeId: d.id };
        ultimo.current = lugar.direccion;
        setTexto(lugar.direccion);
      } catch { /* sin coordenadas: se usa solo el texto */ }
    }
    sesion.current = nuevaSesion();
    onChange(lugar);
  }

  function onKey(e) {
    if (!abierto || !items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActivo((i) => (i + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo((i) => (i <= 0 ? items.length - 1 : i - 1)); }
    else if (e.key === 'Enter' && activo >= 0) { e.preventDefault(); elegir(items[activo]); }
    else if (e.key === 'Escape') setAbierto(false);
  }

  const conCoord = value?.lat != null;
  return (
    <div className="ac">
      <div className="input-ic">
        <span className="ic"><Icon name={icon} size={18} /></span>
        <input className="input" value={texto} placeholder={placeholder} required={required} autoComplete="off"
          role="combobox" aria-expanded={abierto && items.length > 0} aria-controls={listId} aria-autocomplete="list"
          onChange={(e) => { setTexto(e.target.value); setAbierto(true); onChange({ direccion: e.target.value }); }}
          onFocus={() => setAbierto(true)} onBlur={() => setTimeout(() => setAbierto(false), 150)} onKeyDown={onKey}
          style={{ paddingRight: 40 }} />
        <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: conCoord ? 'var(--green)' : 'var(--muted-2)' }}>
          {buscando ? <div className="spinner" style={{ width: 16, height: 16 }} /> : conCoord ? <Icon name="check" size={18} strokeWidth={2.6} /> : null}
        </span>
      </div>
      {abierto && items.length > 0 && (
        <div className="ac-list" id={listId} role="listbox">
          {items.map((it, i) => (
            <button type="button" key={it.id} role="option" aria-selected={i === activo} className={`ac-item${i === activo ? ' on' : ''}`}
              onMouseDown={(e) => e.preventDefault()} onClick={() => elegir(it)}>
              <span className="ic"><Icon name="pin" size={16} /></span>
              <span className="grow"><b>{it.principal}</b>{it.secundario && <div className="xs muted">{it.secundario}</div>}</span>
            </button>
          ))}
          <div className="ac-foot">
            {proveedor === 'google' ? 'Sugerencias de Google'
              : proveedor === 'geoapify' ? <>Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">Geoapify</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a></>
              : <>Sugerencias de © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a></>}
          </div>
        </div>
      )}
    </div>
  );
}
