import Icon from './Icon.jsx';
import { fechaHora } from '../lib/format.js';

// Línea de tiempo del servicio: creado → asignado → en curso → finalizado → conformidad
export default function Timeline({ s }) {
  const cerrado = ['conforme', 'con_observaciones'].includes(s.estado);
  const pasos = [
    { t: 'Servicio creado', f: s.createdAt, done: true, ic: 'plus' },
    { t: s.conductor ? `Asignado a ${s.conductor.nombre}` : 'Sin conductor asignado', f: s.asignadoEn, done: Boolean(s.conductor), ic: 'user' },
    { t: 'Recojo e inicio', f: s.inicio?.fecha, done: Boolean(s.inicio?.fecha), now: s.estado === 'en_curso', ic: 'car' },
    { t: 'Entrega del vehículo', f: s.fin?.fecha, done: Boolean(s.fin?.fecha), now: s.estado === 'finalizado', ic: 'flag' },
    { t: cerrado ? (s.estado === 'conforme' ? 'Conformidad firmada' : 'Firmado con observaciones') : 'Firma del cliente', f: s.conformidad?.fecha, done: cerrado, ic: 'edit' },
  ];
  if (s.estado === 'cancelado') pasos.push({ t: 'Servicio cancelado', f: s.updatedAt, done: true, ic: 'x' });
  return (
    <div className="tl">
      {pasos.map((p, i) => (
        <div key={i} className={`tl-item ${p.now ? 'now' : p.done ? 'done' : 'todo'}`} style={{ animationDelay: `${i * 60}ms` }}>
          <span className="tl-dot"><Icon name={p.done && !p.now ? 'check' : p.ic} size={14} strokeWidth={2.6} /></span>
          <div>
            <div className="t">{p.t}</div>
            {p.f && (p.done || p.now) && <div className="xs muted mono" style={{ marginTop: -4 }}>{fechaHora(p.f)}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
