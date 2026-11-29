// Enlaces a apps de mapas y vista previa embebida.
// lugar = { direccion, lat, lng } o un texto con la dirección
const norm = (l) => (typeof l === 'string' ? { direccion: l } : l || {});
const coord = (l) => (l.lat != null && l.lng != null ? `${l.lat},${l.lng}` : null);
const q = (l) => encodeURIComponent(coord(l) || `${l.direccion}, Lima, Perú`);

export function linkGoogleMaps(destino, origen) {
  const d = norm(destino);
  const o = origen ? norm(origen) : null;
  return `https://www.google.com/maps/dir/?api=1&destination=${q(d)}${o ? `&origin=${q(o)}` : ''}&travelmode=driving`;
}
export function linkWaze(destino) {
  const d = norm(destino);
  const c = coord(d);
  return c ? `https://waze.com/ul?ll=${c}&navigate=yes` : `https://waze.com/ul?q=${encodeURIComponent(`${d.direccion}, Lima`)}&navigate=yes`;
}
export function linkAppleMaps(destino) {
  const d = norm(destino);
  return `https://maps.apple.com/?daddr=${q(d)}&dirflg=d`;
}

// Vista previa de la ruta (o de un punto) sin clave de API
export function embedRuta(origen, destino) {
  const o = origen ? norm(origen) : null;
  const d = destino ? norm(destino) : null;
  if (o?.direccion && d?.direccion) return `https://www.google.com/maps?saddr=${q(o)}&daddr=${q(d)}&output=embed`;
  const p = d?.direccion ? d : o;
  return p?.direccion ? `https://www.google.com/maps?q=${q(p)}&z=15&output=embed` : null;
}
