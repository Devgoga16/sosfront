import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Mapa con los puntos de recojo y destino (OpenStreetMap, sin clave)
const pin = (cls, html) => L.divIcon({ className: '', html: `<span class="mk-pin ${cls}">${html}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

export default function MapaLeaflet({ origen, destino, style }) {
  const el = useRef(null);
  const mapa = useRef(null);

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
    if (origen?.lat != null) { pts.push([origen.lat, origen.lng]); L.marker([origen.lat, origen.lng], { icon: pin('o', 'A') }).addTo(m); }
    if (destino?.lat != null) { pts.push([destino.lat, destino.lng]); L.marker([destino.lat, destino.lng], { icon: pin('d', 'B') }).addTo(m); }
    if (pts.length === 2) {
      L.polyline(pts, { color: '#141413', weight: 3, dashArray: '6 8', opacity: 0.8 }).addTo(m);
      m.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    } else if (pts.length === 1) m.setView(pts[0], 15);
    setTimeout(() => m.invalidateSize(), 50);
  }, [origen?.lat, origen?.lng, destino?.lat, destino?.lng]);

  return <div ref={el} className="map-frame" style={{ zIndex: 0, ...style }} role="img" aria-label="Mapa con el recojo y el destino" />;
}
