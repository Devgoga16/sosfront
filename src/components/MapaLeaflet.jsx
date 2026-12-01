import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Mapa con los puntos de recojo y destino (OpenStreetMap, sin clave).
// Con onMover, los pines se pueden arrastrar para afinar el punto exacto.
const pin = (cls, html) => L.divIcon({ className: '', html: `<span class="mk-pin ${cls}">${html}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

export default function MapaLeaflet({ origen, destino, style, onMover }) {
  const el = useRef(null);
  const mapa = useRef(null);
  const movido = useRef(false); // tras arrastrar un pin no se reencuadra el mapa
  const mover = useRef(onMover);
  mover.current = onMover;
  const editable = Boolean(onMover);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    mapa.current = m;
    return () => { m.remove(); mapa.current = null; };
  }, []);

  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    m.eachLayer((l) => { if (!(l instanceof L.TileLayer)) m.removeLayer(l); });
    const pts = [];
    const poner = (p, cual, cls, txt) => {
      pts.push([p.lat, p.lng]);
      const mk = L.marker([p.lat, p.lng], { icon: pin(`${cls}${editable ? ' drag' : ''}`, txt), draggable: editable, autoPan: true, keyboard: editable, title: editable ? 'Arrastra para ajustar el punto' : undefined }).addTo(m);
      if (editable) mk.on('dragend', () => { const { lat, lng } = mk.getLatLng(); movido.current = true; mover.current?.(cual, { lat, lng }); });
    };
    if (origen?.lat != null) poner(origen, 'origen', 'o', 'A');
    if (destino?.lat != null) poner(destino, 'destino', 'd', 'B');
    if (pts.length === 2) L.polyline(pts, { color: '#141413', weight: 3, dashArray: '6 8', opacity: 0.8 }).addTo(m);
    if (movido.current) movido.current = false;
    else if (pts.length === 2) m.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    else if (pts.length === 1) m.setView(pts[0], 16);
    setTimeout(() => m.invalidateSize(), 50);
  }, [origen?.lat, origen?.lng, destino?.lat, destino?.lng, editable]);

  return <div ref={el} className="map-frame" style={{ zIndex: 0, ...style }} role="img" aria-label="Mapa con el recojo y el destino" />;
}
