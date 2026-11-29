import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { useAuth } from '../../lib/auth.jsx';
import { diaCorto, diaLargo, esHoy, hora, numero, relativo, saludo, vehiculoTexto } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Empty, ErrorMsg, Plate, Seg, SkeletonList, StatusPill, StarRating } from '../../components/ui.jsx';
import { Ruta } from '../../components/Ruta.jsx';

// Re-render cada 30 s para que la cuenta regresiva se mantenga al día
function useAhora(ms = 30000) {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set((x) => x + 1), ms); return () => clearInterval(t); }, [ms]);
}

function Hero({ s }) {
  const accion = { asignado: 'Iniciar servicio', en_curso: 'Continuar servicio', finalizado: 'Pedir firma al cliente' }[s.estado];
  const cuando = s.estado === 'en_curso' ? `En curso desde ${hora(s.inicio?.fecha)}` : s.estado === 'finalizado' ? 'Falta la firma del cliente' : `Recojo ${relativo(s.programadoPara)} · ${hora(s.programadoPara)}`;
  return (
    <Link to={`/conductor/servicios/${s._id}`} className="hero card-link" style={{ display: 'block' }}>
      <div className="row between" style={{ position: 'relative', zIndex: 1 }}>
        <span className="when"><Icon name={s.estado === 'en_curso' ? 'car' : 'clock'} size={14} />{cuando}</span>
        <span className="xs mono" style={{ color: '#9C988F' }}>{numero(s.numero)}</span>
      </div>
      <div style={{ position: 'relative', zIndex: 1, marginTop: 16 }}>
        <div className="row between" style={{ marginBottom: 14 }}>
          <div><div style={{ fontSize: 20, fontWeight: 700 }}>{s.cliente.nombre}</div><div className="small" style={{ color: '#B5B1A8' }}>{vehiculoTexto(s.vehiculo)}{s.vehiculo.color ? ` · ${s.vehiculo.color}` : ''}</div></div>
          <span className="plate" style={{ background: '#fff' }}>{s.vehiculo.placa}</span>
        </div>
        <Ruta origen={s.origen} destino={s.destino} />
        <div className="btn btn-pri btn-lg btn-block" style={{ marginTop: 18 }}>{accion}<Icon name="arrow" size={18} /></div>
      </div>
    </Link>
  );
}

function Tarjeta({ s }) {
  return (
    <Link to={`/conductor/servicios/${s._id}`} className="card card-link card-pad-sm">
      <div className="row between">
        <div className="row" style={{ gap: 8 }}><span className="mono bb" style={{ fontSize: 16 }}>{hora(s.programadoPara)}</span><span className="xs muted">{diaCorto(s.programadoPara)}</span></div>
        <StatusPill estado={s.estado} />
      </div>
      <div className="row between mt-sm"><b className="truncate">{s.cliente.nombre}</b><Plate placa={s.vehiculo.placa} /></div>
      <div className="small muted truncate" style={{ marginTop: 4 }}>{s.origen} → {s.destino}</div>
      {s.conformidad && <div className="row mt-sm" style={{ gap: 6 }}><StarRating value={s.conformidad.calificacion} small /><span className="xs muted">{relativo(s.conformidad.fecha)}</span></div>}
    </Link>
  );
}

export default function MisServicios() {
  const { user } = useAuth();
  const [vista, setVista] = useState('pendientes');
  const { data, error, cargando } = useApi(`/servicios/mios${vista === 'historial' ? '?historial=1' : ''}`, [vista], { refresco: 30000 });
  useAhora();
  const items = data || [];
  const prioridad = { en_curso: 0, finalizado: 1, asignado: 2 };
  const ordenados = vista === 'pendientes' ? [...items].sort((a, b) => (prioridad[a.estado] - prioridad[b.estado]) || (new Date(a.programadoPara) - new Date(b.programadoPara))) : items;
  const [principal, ...resto] = ordenados;
  const hoyN = items.filter((s) => esHoy(s.programadoPara)).length;

  return (
    <>
      <p className="small muted">{diaLargo(new Date())}</p>
      <h1>{saludo()}, {user?.nombre?.split(' ')[0]}</h1>
      <p className="muted" style={{ marginTop: 2 }}>{vista === 'pendientes' ? (items.length ? `Tienes ${items.length} servicio(s) pendiente(s)${hoyN ? `, ${hoyN} para hoy` : ''}.` : 'No tienes servicios pendientes.') : 'Tus últimos servicios terminados.'}</p>
      <div className="mt"><Seg value={vista} onChange={setVista} options={[{ value: 'pendientes', label: 'Pendientes' }, { value: 'historial', label: 'Historial' }]} /></div>
      <ErrorMsg error={error} />
      <div className="mt">
        {cargando && !data ? <SkeletonList n={3} h={vista === 'pendientes' ? 120 : 90} /> : items.length === 0 ? (
          <Empty icon={vista === 'historial' ? 'flag' : 'calendar'} titulo={vista === 'historial' ? 'Aún no hay servicios terminados' : 'Todo tranquilo por ahora'} texto={vista === 'historial' ? '' : 'Te avisaremos cuando te asignen un servicio.'} />
        ) : vista === 'pendientes' ? (
          <div className="stack">
            <Hero s={principal} />
            {resto.length > 0 && <><div className="section-title" style={{ margin: '8px 0 0' }}>Después</div><div className="stack-sm stagger">{resto.map((s) => <Tarjeta key={s._id} s={s} />)}</div></>}
          </div>
        ) : (
          <div className="stack-sm stagger">{ordenados.map((s) => <Tarjeta key={s._id} s={s} />)}</div>
        )}
      </div>
    </>
  );
}
