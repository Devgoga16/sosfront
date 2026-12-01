import { useState } from 'react';
import Icon from './Icon.jsx';
import { Sheet } from './Sheet.jsx';
import { embedRuta, linkAppleMaps, linkGoogleMaps, linkWaze } from '../lib/mapas.js';
import MapaLeaflet from './MapaLeaflet.jsx';

// Origen → destino con puntos y línea punteada
export function Ruta({ origen, destino, origenLabel = 'Recojo', destinoLabel = 'Destino' }) {
  const txt = (l) => (typeof l === 'string' ? l : l?.direccion) || '—';
  return (
    <div className="route">
      <span className="dot" />
      <div><div className="lbl">{origenLabel}</div><div className="addr">{txt(origen)}</div></div>
      <span className="line" />
      <span />
      <span className="dot dest" />
      <div><div className="lbl">{destinoLabel}</div><div className="addr">{txt(destino)}</div></div>
    </div>
  );
}

// Con coordenadas: mapa con ambos puntos. Sin coordenadas: vista de Google del recojo.
export function MapaRuta({ origen, destino, style, onMover }) {
  const o = typeof origen === 'string' ? { direccion: origen } : origen;
  const d = typeof destino === 'string' ? { direccion: destino } : destino;
  if (o?.lat != null || d?.lat != null) return <MapaLeaflet origen={o} destino={d} style={style} onMover={onMover} />;
  const src = embedRuta(null, o?.direccion ? o : d);
  if (!src) return null;
  return <iframe className="map-frame" title="Mapa del recojo" src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={style} />;
}

// Botón «Cómo llegar» que deja elegir la app de mapas
export function ComoLlegar({ destino, origen, label = 'Cómo llegar', className = 'btn btn-dark', titulo = 'Abrir con', quick }) {
  const [abierto, setAbierto] = useState(false);
  const esIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const opciones = [
    { nombre: 'Google Maps', href: linkGoogleMaps(destino, origen), color: '#E8F0FE', ic: <svg viewBox="0 0 24 24" width="22" height="22"><path fill="#EA4335" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" /></svg> },
    { nombre: 'Waze', href: linkWaze(destino), color: '#E3F6FD', ic: <svg viewBox="0 0 24 24" width="22" height="22"><path fill="#33CCFF" d="M12 3c5 0 9 3.6 9 8.3 0 3.1-1.9 5.5-4.5 6.7a2 2 0 0 1-3.9.6h-1.2a2 2 0 0 1-3.9-.3C5.3 17.6 3.6 16 3 14c1.1-.2 1.6-1 1.8-2.4C5.3 6.5 8.1 3 12 3z" /><circle cx="9.5" cy="10.5" r="1" fill="#fff" /><circle cx="14.5" cy="10.5" r="1" fill="#fff" /></svg> },
    { nombre: 'Apple Maps', href: linkAppleMaps(destino), color: '#EFEFEF', solo: esIOS, ic: <Icon name="nav" size={20} /> },
  ];
  return (
    <>
      {quick ? (
        <button type="button" onClick={() => setAbierto(true)}><span className="qic" style={{ background: 'var(--amber)', color: 'var(--ink)' }}><Icon name="nav" size={19} /></span>{label}</button>
      ) : (
        <button type="button" className={className} onClick={() => setAbierto(true)}><Icon name="nav" size={18} />{label}</button>
      )}
      <Sheet open={abierto} onClose={() => setAbierto(false)} title={titulo}>
        <div className="opt-list">
          {opciones.filter((o) => o.solo !== false || esIOS).map((o) => (
            <a key={o.nombre} className="opt" href={o.href} target="_blank" rel="noreferrer" onClick={() => setAbierto(false)}>
              <span className="oic" style={{ background: o.color }}>{o.ic}</span>
              <span className="grow"><b>{o.nombre}</b><div className="xs muted truncate">{typeof destino === 'string' ? destino : destino?.direccion}</div></span>
              <Icon name="right" size={18} />
            </a>
          ))}
        </div>
      </Sheet>
    </>
  );
}
