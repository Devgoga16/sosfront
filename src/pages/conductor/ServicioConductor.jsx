import { Link, useNavigate, useParams } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { abrirActa } from '../../lib/api.js';
import { fechaHora, numero, vehiculoTexto } from '../../lib/format.js';
import { ErrorMsg, Spinner, StatusPill } from '../../components/ui.jsx';
import InspeccionView from '../../components/InspeccionView.jsx';

export default function ServicioConductor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: s, error, cargando } = useApi(`/servicios/${id}`);
  if (cargando && !s) return <Spinner />;
  if (error) return <ErrorMsg error={error} />;
  if (!s) return null;

  const accion = {
    asignado: { label: 'Iniciar servicio', to: `/conductor/servicios/${id}/inspeccion/recojo`, hint: 'Primero registra el estado del vehículo al recogerlo.' },
    en_curso: { label: 'Finalizar servicio', to: `/conductor/servicios/${id}/inspeccion/entrega`, hint: 'Registra el estado del vehículo al entregarlo.' },
    finalizado: { label: 'Firma y calificación del cliente', to: `/conductor/servicios/${id}/conformidad`, hint: 'Entrega tu celular al cliente para que firme y califique.' },
  }[s.estado];

  return (
    <>
      <button className="back" onClick={() => nav('/conductor')}>← Mis servicios</button>
      <div className="row between"><h1 className="mono">{numero(s.numero)}</h1><StatusPill estado={s.estado} /></div>

      <div className="card mt stack-sm">
        <div><div className="small muted">Cliente</div><b>{s.cliente.nombre}</b></div>
        <div><div className="small muted">Vehículo</div><b>{vehiculoTexto(s.vehiculo)} · {s.vehiculo.color || '—'} · <span className="mono">{s.vehiculo.placa}</span></b></div>
        <div><div className="small muted">Recojo · {fechaHora(s.programadoPara)}</div><b>{s.origen}</b></div>
        <div><div className="small muted">Destino</div><b>{s.destino}</b></div>
        {s.notas && <div className="alert alert-warn">{s.notas}</div>}
        {s.cliente.telefono && (
          <a className="btn btn-out" href={`tel:${s.cliente.telefono.replace(/\s/g, '')}`}>Llamar al cliente</a>
        )}
      </div>

      {(s.inicio?.inspeccion || s.fin?.inspeccion) && (
        <>
          <div className="section-title">Inspecciones</div>
          <div className="stack-sm">
            {s.inicio?.inspeccion && <InspeccionView titulo="Al recoger" insp={s.inicio.inspeccion} />}
            {s.fin?.inspeccion && <InspeccionView titulo="Al entregar" insp={s.fin.inspeccion} />}
          </div>
        </>
      )}

      {s.conformidad && (
        <div className="card mt">
          <h3>Servicio conforme</h3>
          <p className="small muted" style={{ marginTop: 4 }}>Firmado por {s.conformidad.nombre} · {s.conformidad.calificacion} de 5</p>
          <button className="btn btn-out mt" onClick={() => abrirActa(s._id)}>Ver acta PDF</button>
        </div>
      )}

      {accion && (
        <div className="app-foot">
          <div className="inner" style={{ flexDirection: 'column', gap: 6 }}>
            <Link to={accion.to} className="btn btn-pri btn-lg">{accion.label}</Link>
            <p className="small muted" style={{ textAlign: 'center' }}>{accion.hint}</p>
          </div>
        </div>
      )}
    </>
  );
}
