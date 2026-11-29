import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { ESTADO, diaCorto, hora, numero, vehiculoTexto } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Avatar, Empty, ErrorMsg, Plate, SkeletonList, StatusPill } from '../../components/ui.jsx';

const ESTADOS = ['', 'programado', 'asignado', 'en_curso', 'finalizado', 'conforme', 'con_observaciones', 'cancelado'];
const DIAS = [['todos', 'Todos'], ['hoy', 'Hoy'], ['manana', 'Mañana'], ['semana', '7 días']];

function rango(dia) {
  const ini = new Date(); ini.setHours(0, 0, 0, 0);
  const d = (n) => new Date(ini.getTime() + n * 864e5);
  if (dia === 'hoy') return [ini, d(1)];
  if (dia === 'manana') return [d(1), d(2)];
  if (dia === 'semana') return [ini, d(7)];
  return null;
}

export default function Servicios() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const estado = params.get('estado') || '';
  const dia = params.get('dia') || 'todos';
  const [q, setQ] = useState(params.get('q') || '');
  const [qDeb, setQDeb] = useState(q);

  useEffect(() => { const t = setTimeout(() => setQDeb(q.trim()), 280); return () => clearTimeout(t); }, [q]);

  const qs = new URLSearchParams();
  if (estado) qs.set('estado', estado);
  if (qDeb) qs.set('q', qDeb);
  const r = rango(dia);
  if (r) { qs.set('desde', r[0].toISOString()); qs.set('hasta', r[1].toISOString()); }
  const { data, error, cargando } = useApi(`/servicios?${qs}`, [], { refresco: 30000 });
  const items = data?.items || [];
  const conteo = data?.conteo || {};
  const total = Object.values(conteo).reduce((a, b) => a + b, 0);

  const setParam = (k, v, def) => {
    const p = new URLSearchParams(params);
    if (v && v !== def) p.set(k, v); else p.delete(k);
    setParams(p, { replace: true });
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Servicios</h1><p className="muted">{total} en total · se actualiza solo cada 30 s</p></div>
        <Link to="/admin/servicios/nuevo" className="btn btn-pri desktop-only"><Icon name="plus" size={18} strokeWidth={2.6} />Nuevo servicio</Link>
      </div>

      <div className="stack">
        <div className="row wrap-row" style={{ gap: 10 }}>
          <div className="input-ic grow" style={{ minWidth: 220, maxWidth: 420 }}>
            <span className="ic"><Icon name="search" size={18} /></span>
            <input className="input" type="search" placeholder="Cliente, placa o N° de servicio" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="seg" style={{ minWidth: 0 }}>
            {DIAS.map(([v, l]) => <button type="button" key={v} className={dia === v ? 'on' : ''} onClick={() => setParam('dia', v, 'todos')}>{l}</button>)}
          </div>
        </div>
        <div className="chips-scroll">
          {ESTADOS.map((f) => (
            <button key={f || 'todos'} className={`chip${estado === f ? ' on' : ''}`} onClick={() => setParam('estado', f, '')}>
              {f ? ESTADO[f].label : 'Todos'}<span className="n">{f ? conteo[f] || 0 : total}</span>
            </button>
          ))}
        </div>

        <ErrorMsg error={error} />
        {cargando && !data ? <SkeletonList n={6} h={64} /> : items.length === 0 ? (
          <div className="card"><Empty icon="search" titulo="No hay servicios" texto={estado || dia !== 'todos' || qDeb ? 'Prueba con otros filtros.' : 'Crea el primer servicio.'}>
            <Link to="/admin/servicios/nuevo" className="btn btn-pri btn-sm"><Icon name="plus" size={16} />Nuevo servicio</Link>
          </Empty></div>
        ) : (
          <>
            <div className="table-wrap desktop-only">
              <table className="table">
                <thead><tr><th>N°</th><th>Programado</th><th>Cliente</th><th>Vehículo</th><th>Ruta</th><th>Conductor</th><th>Estado</th></tr></thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s._id} className="tr-link" onClick={() => nav(`/admin/servicios/${s._id}`)}>
                      <td className="mono muted">{numero(s.numero)}</td>
                      <td className="mono"><b>{hora(s.programadoPara)}</b><div className="xs muted">{diaCorto(s.programadoPara)}</div></td>
                      <td><b>{s.cliente.nombre}</b>{s.conformidad && <div className="xs muted">★ {s.conformidad.calificacion}/5</div>}</td>
                      <td><div className="small">{vehiculoTexto(s.vehiculo)}</div><Plate placa={s.vehiculo.placa} /></td>
                      <td className="small" style={{ maxWidth: 260 }}><div className="truncate">{s.origen}</div><div className="truncate muted">→ {s.destino}</div></td>
                      <td>{s.conductor ? <div className="row" style={{ gap: 8 }}><Avatar nombre={s.conductor.nombre} size={28} /><span className="small">{s.conductor.nombre}</span></div> : <span className="small muted">Sin asignar</span>}</td>
                      <td><StatusPill estado={s.estado} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mobile-only stack-sm stagger">
              {items.map((s) => (
                <Link key={s._id} to={`/admin/servicios/${s._id}`} className="card card-link card-pad-sm">
                  <div className="row between">
                    <div className="row" style={{ gap: 8 }}><span className="mono bb">{hora(s.programadoPara)}</span><span className="xs muted">{diaCorto(s.programadoPara)} · {numero(s.numero)}</span></div>
                    <StatusPill estado={s.estado} />
                  </div>
                  <div className="row between mt-sm"><b className="truncate">{s.cliente.nombre}</b><Plate placa={s.vehiculo.placa} /></div>
                  <div className="small muted truncate" style={{ marginTop: 4 }}>{s.origen} → {s.destino}</div>
                  <div className="row xs muted" style={{ marginTop: 8, gap: 6 }}>{s.conductor ? <><Avatar nombre={s.conductor.nombre} size={20} />{s.conductor.nombre}</> : <><Icon name="user" size={14} />Sin asignar</>}</div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
