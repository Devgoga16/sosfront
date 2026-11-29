import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { ESTADO, fechaHora, numero, vehiculoTexto } from '../../lib/format.js';
import { ErrorMsg, Spinner, StatusPill } from '../../components/ui.jsx';

const FILTROS = ['', 'programado', 'asignado', 'en_curso', 'finalizado', 'conforme', 'con_observaciones', 'cancelado'];

export default function Servicios() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const estado = params.get('estado') || '';
  const [q, setQ] = useState(params.get('q') || '');
  const [qDebounced, setQDebounced] = useState(q);

  useEffect(() => {
    const t = setTimeout(() => setQDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const qs = new URLSearchParams();
  if (estado) qs.set('estado', estado);
  if (qDebounced) qs.set('q', qDebounced);
  const { data, error, cargando } = useApi(`/servicios?${qs}`);
  const items = data?.items || [];
  const conteo = data?.conteo || {};
  const total = Object.values(conteo).reduce((a, b) => a + b, 0);

  const setEstado = (e) => {
    const p = new URLSearchParams(params);
    if (e) p.set('estado', e); else p.delete('estado');
    setParams(p, { replace: true });
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Servicios</h1><p className="muted">Crea, asigna y sigue cada servicio de chofer de reemplazo.</p></div>
        <Link to="/admin/servicios/nuevo" className="btn btn-pri">+ Nuevo servicio</Link>
      </div>

      <div className="stack">
        <input className="input" type="search" placeholder="Buscar por cliente, placa o N° de servicio" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 420 }} />
        <div className="chips">
          {FILTROS.map((f) => (
            <button key={f || 'todos'} className={`chip${estado === f ? ' on' : ''}`} onClick={() => setEstado(f)}>
              {f ? ESTADO[f].label : 'Todos'}<b>{f ? conteo[f] || 0 : total}</b>
            </button>
          ))}
        </div>
        <ErrorMsg error={error} />
        {cargando && !data ? <Spinner /> : items.length === 0 ? (
          <div className="card empty">No hay servicios {estado ? `en «${ESTADO[estado].label}»` : 'todavía'}.</div>
        ) : (
          <>
            <div className="table-wrap desktop-only"><table className="table">
              <thead><tr><th>N°</th><th>Cliente</th><th>Vehículo</th><th>Programado</th><th>Ruta</th><th>Conductor</th><th>Estado</th></tr></thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s._id} className="click" onClick={() => nav(`/admin/servicios/${s._id}`)}>
                    <td className="mono">{numero(s.numero)}</td>
                    <td><b>{s.cliente.nombre}</b></td>
                    <td>{vehiculoTexto(s.vehiculo)}<div className="small muted mono">{s.vehiculo.placa}</div></td>
                    <td className="mono">{fechaHora(s.programadoPara)}</td>
                    <td className="small">{s.origen} → {s.destino}</td>
                    <td>{s.conductor?.nombre || <span className="muted">Sin asignar</span>}</td>
                    <td><StatusPill estado={s.estado} /></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
            <div className="mobile-only stack-sm">
              {items.map((s) => (
                <Link key={s._id} to={`/admin/servicios/${s._id}`} className="card card-link">
                  <div className="row between"><b className="mono">{numero(s.numero)} · {fechaHora(s.programadoPara)}</b><StatusPill estado={s.estado} /></div>
                  <div className="mt" style={{ marginTop: 8 }}>{s.cliente.nombre} · <span className="mono">{s.vehiculo.placa}</span></div>
                  <div className="small muted">{s.origen} → {s.destino} · {s.conductor?.nombre || 'Sin asignar'}</div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
