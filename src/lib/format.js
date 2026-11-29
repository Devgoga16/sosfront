export const numero = (n) => `N° ${String(n ?? '').padStart(4, '0')}`;

const TZ = 'America/Lima';
export function fechaHora(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('es-PE', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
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
export function esHoy(d) {
  const f = (x) => new Date(x).toLocaleDateString('es-PE', { timeZone: TZ });
  return d && f(d) === f(new Date());
}

// Valor para <input type="datetime-local"> en hora local
export function aInputLocal(d) {
  const x = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
}

export const ESTADO = {
  programado: { label: 'Programado', cls: 'n' },
  asignado: { label: 'Asignado', cls: 'a' },
  en_curso: { label: 'En curso', cls: 'b' },
  finalizado: { label: 'Finalizado', cls: 'd' },
  conforme: { label: 'Conforme', cls: 'g' },
  con_observaciones: { label: 'Con observaciones', cls: 'r' },
  cancelado: { label: 'Cancelado', cls: 'x' },
};

export const COMBUSTIBLE = { bajo: 'Bajo', medio: 'Medio', alto: 'Alto' };
export const vehiculoTexto = (v) => [v?.marca, v?.modelo].filter(Boolean).join(' ') || 'Vehículo';
