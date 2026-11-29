export const numero = (n) => `N° ${String(n ?? '').padStart(4, '0')}`;

const TZ = 'America/Lima';
export function fechaHora(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('es-PE', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
export function hora(d) {
  if (!d) return '—';
  return new Date(d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
}
export function diaLargo(d) {
  if (!d) return '';
  const s = new Date(d).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const diaKey = (x) => new Date(x).toLocaleDateString('es-PE', { timeZone: TZ });
export const esHoy = (d) => d && diaKey(d) === diaKey(new Date());
export const esManana = (d) => d && diaKey(d) === diaKey(Date.now() + 864e5);
export function diaCorto(d) {
  if (esHoy(d)) return 'Hoy';
  if (esManana(d)) return 'Mañana';
  const s = new Date(d).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// «en 25 min», «hace 2 h», «ahora»
export function relativo(d) {
  if (!d) return '';
  const diff = new Date(d).getTime() - Date.now();
  const abs = Math.abs(diff);
  const m = Math.round(abs / 60000);
  let t;
  if (m < 1) return 'ahora';
  if (m < 60) t = `${m} min`;
  else if (m < 60 * 24) t = `${Math.round(m / 60)} h`;
  else t = `${Math.round(m / 1440)} d`;
  return diff > 0 ? `en ${t}` : `hace ${t}`;
}

export function saludo() {
  const h = Number(new Date().toLocaleString('es-PE', { timeZone: TZ, hour: 'numeric', hour12: false }));
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

export const iniciales = (nombre = '') => nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase();

// Valor para <input type="datetime-local"> en hora local
export function aInputLocal(d) {
  const x = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
}

export const ESTADO = {
  programado: { label: 'Sin asignar', cls: 'n' },
  asignado: { label: 'Asignado', cls: 'a' },
  en_curso: { label: 'En curso', cls: 'b' },
  finalizado: { label: 'Por firmar', cls: 'd' },
  conforme: { label: 'Conforme', cls: 'g' },
  con_observaciones: { label: 'Con observaciones', cls: 'r' },
  cancelado: { label: 'Cancelado', cls: 'x' },
};

export const COMBUSTIBLE = { bajo: 'Bajo', medio: 'Medio', alto: 'Alto' };
export const vehiculoTexto = (v) => [v?.marca, v?.modelo].filter(Boolean).join(' ') || 'Vehículo';
export const telLimpio = (t = '') => t.replace(/[^\d+]/g, '');
export function waLink(tel, texto = '') {
  let n = telLimpio(tel).replace(/^\+/, '');
  if (/^9\d{8}$/.test(n)) n = `51${n}`; // celular peruano
  return `https://wa.me/${n}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}
