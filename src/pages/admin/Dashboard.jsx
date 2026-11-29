import { Link } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { useAuth } from '../../lib/auth.jsx';
import { diaLargo, hora, numero, relativo, saludo, vehiculoTexto } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Avatar, Empty, ErrorMsg, Plate, Skeleton, StarRating, StatusPill } from '../../components/ui.jsx';

function Stat({ icon, label, value, sub, tone = 'amber', dark, to }) {
  const tones = { amber: ['var(--amber-soft)', 'var(--amber-deep)'], blue: ['var(--blue-soft)', 'var(--blue)'], green: ['var(--green-soft)', 'var(--green)'], red: ['var(--red-soft)', 'var(--red)'] };
  const [bg, c] = tones[tone];
  const body = (
    <>
      <div className="lbl"><span className="ic" style={{ background: dark ? 'rgba(255,179,61,.16)' : bg, color: dark ? 'var(--amber)' : c }}><Icon name={icon} size={16} /></span>{label}</div>
      <div className="val mono">{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </>
  );
  return to ? <Link to={to} className={`stat card-link${dark ? ' dark' : ''}`}>{body}</Link> : <div className={`stat${dark ? ' dark' : ''}`}>{body}</div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: d, error, cargando } = useApi('/servicios/agenda/resumen', [], { refresco: 30000 });

  if (error) return <ErrorMsg error={error} />;
  const pe = d?.hoy.porEstado || {};
  const sat = d?.satisfaccion;
  const maxSerie = Math.max(1, ...(d?.ultimos7Dias || []).map((x) => x.n));

  return (
    <>
      <div className="page-head">
        <div>
          <p className="small muted">{diaLargo(new Date())}</p>
          <h1>{saludo()}, {user?.nombre?.split(' ')[0]}</h1>
        </div>
        <Link to="/admin/servicios/nuevo" className="btn btn-pri desktop-only"><Icon name="plus" size={18} strokeWidth={2.6} />Nuevo servicio</Link>
      </div>

      {cargando && !d ? (
        <div className="stack">
          <div className="stats">{[0, 1, 2, 3].map((i) => <Skeleton key={i} h={118} r={18} />)}</div>
          <Skeleton h={320} r={18} />
        </div>
      ) : (
        <div className="stack-lg">
          <div className="stats stagger">
            <Stat dark icon="calendar" label="Servicios hoy" value={d.hoy.total} sub={`${(pe.conforme || 0) + (pe.con_observaciones || 0)} cerrados · ${pe.asignado || 0} por empezar`} to="/admin/servicios?dia=hoy" />
            <Stat icon="car" tone="blue" label="En curso ahora" value={d.enCurso.length} sub={d.enCurso.length ? d.enCurso.map((s) => s.conductor?.nombre?.split(' ')[0]).join(', ') : 'Ningún conductor en ruta'} to="/admin/servicios?estado=en_curso" />
            <Stat icon="user" tone={d.sinAsignar ? 'red' : 'green'} label="Sin conductor" value={d.sinAsignar} sub={d.sinAsignar ? 'Pendientes de asignar' : 'Todo asignado'} to="/admin/servicios?estado=programado" />
            <Stat icon="star" tone="green" label="Satisfacción (30 días)" value={sat.promedio ? `${sat.promedio.toFixed(1)}` : '—'} sub={sat.total ? `${sat.recomiendanPct}% lo recomienda · ${sat.total} firmas` : 'Aún sin calificaciones'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 16 }} className="dash-grid">
            <div className="card">
              <div className="card-title"><h2>Agenda de hoy</h2><Link to="/admin/servicios?dia=hoy" className="btn btn-sm btn-ghost">Ver todo<Icon name="right" size={16} /></Link></div>
              {d.agendaHoy.length === 0 ? (
                <Empty icon="calendar" titulo="Sin servicios hoy" texto="Crea un servicio y asígnalo a un conductor.">
                  <Link to="/admin/servicios/nuevo" className="btn btn-pri btn-sm"><Icon name="plus" size={16} />Nuevo servicio</Link>
                </Empty>
              ) : (
                <div className="stack-sm stagger">
                  {d.agendaHoy.map((s) => (
                    <Link key={s._id} to={`/admin/servicios/${s._id}`} className="row card-link" style={{ padding: '10px 12px', borderRadius: 14, border: '1px solid var(--line)' }}>
                      <div style={{ width: 78, whiteSpace: 'nowrap' }} className="mono bb">{hora(s.programadoPara)}</div>
                      <div className="grow">
                        <div className="b truncate">{s.cliente.nombre}</div>
                        <div className="xs muted truncate">{s.origen} → {s.destino}</div>
                      </div>
                      <div className="desktop-only row" style={{ gap: 8 }}>{s.conductor ? <><Avatar nombre={s.conductor.nombre} size={26} /><span className="small">{s.conductor.nombre.split(' ')[0]}</span></> : <span className="small muted">Sin asignar</span>}</div>
                      <StatusPill estado={s.estado} />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="stack">
              <div className="card">
                <div className="card-title"><h2>Calificaciones</h2><span className="xs muted">últimos 30 días</span></div>
                {sat.total === 0 ? <p className="small muted">Las calificaciones aparecerán cuando los clientes firmen.</p> : (
                  <div className="stack-sm">
                    <div className="row"><span style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-.03em' }}>{sat.promedio.toFixed(1)}</span><div><StarRating value={Math.round(sat.promedio)} small /><div className="xs muted">{sat.total} conformidades</div></div></div>
                    {[...sat.distribucion].reverse().map((x) => (
                      <div key={x.nota} className="row" style={{ gap: 10 }}>
                        <span className="xs mono" style={{ width: 10 }}>{x.nota}</span>
                        <div className="meter grow"><span style={{ width: `${(x.n / sat.total) * 100}%`, background: x.nota <= 3 ? '#E8A49E' : undefined }} /></div>
                        <span className="xs muted mono" style={{ width: 18, textAlign: 'right' }}>{x.n}</span>
                      </div>
                    ))}
                    {sat.conObservaciones > 0 && <Link to="/admin/servicios?estado=con_observaciones" className="alert alert-err" style={{ marginTop: 6 }}><Icon name="alert" size={18} /><span>{sat.conObservaciones} con observaciones por revisar</span></Link>}
                  </div>
                )}
              </div>
              <div className="card">
                <div className="card-title"><h2>Últimos 7 días</h2><Icon name="trend" size={18} style={{ color: 'var(--muted)' }} /></div>
                <div className="bars">
                  {d.ultimos7Dias.map((x, i) => <span key={x.fecha} className={i === 6 ? 'hi' : ''} style={{ height: `${(x.n / maxSerie) * 100}%`, animationDelay: `${i * 50}ms` }} title={`${x.fecha}: ${x.n}`} />)}
                </div>
                <div className="row between xs muted mt-sm"><span>{d.ultimos7Dias[0]?.fecha.slice(5).split('-').reverse().join('/')}</span><span>Hoy</span></div>
              </div>
            </div>
          </div>

          {d.comentarios.length > 0 && (
            <div className="card">
              <div className="card-title"><h2>Lo que dicen los clientes</h2></div>
              <div className="grid3 stagger">
                {d.comentarios.slice(0, 3).map((s) => (
                  <Link key={s._id} to={`/admin/servicios/${s._id}`} className="card card-link card-pad-sm" style={{ background: s.estado === 'con_observaciones' ? '#FFF6F5' : 'var(--surface-2)' }}>
                    <StarRating value={s.conformidad.calificacion} small />
                    <p className="mt-sm" style={{ fontSize: 14 }}>«{s.conformidad.comentarios}»</p>
                    <div className="xs muted mt-sm">{s.cliente.nombre} · {numero(s.numero)} · {relativo(s.conformidad.fecha)}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {d.enCurso.length > 0 && (
            <div className="card">
              <div className="card-title"><h2>En ruta ahora</h2><span className="pill b">{d.enCurso.length} en curso</span></div>
              <div className="stack-sm">
                {d.enCurso.map((s) => (
                  <Link key={s._id} to={`/admin/servicios/${s._id}`} className="row card-link" style={{ padding: '10px 12px', borderRadius: 14, border: '1px solid var(--line)' }}>
                    <Avatar nombre={s.conductor?.nombre} size={34} />
                    <div className="grow"><div className="b">{s.conductor?.nombre}</div><div className="xs muted truncate">{vehiculoTexto(s.vehiculo)} · inició {relativo(s.inicio?.fecha)}</div></div>
                    <Plate placa={s.vehiculo.placa} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <style>{'@media (max-width:960px){.dash-grid{grid-template-columns:minmax(0,1fr)!important}}'}</style>
    </>
  );
}
