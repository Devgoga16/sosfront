import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { abrirActa, api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { fechaHora, numero } from '../../lib/format.js';
import { ErrorMsg, Spinner, StarRating, StatusPill } from '../../components/ui.jsx';
import InspeccionView from '../../components/InspeccionView.jsx';

export default function ServicioDetalle() {
  const { id } = useParams();
  const { data: s, error, cargando, setData } = useApi(`/servicios/${id}`);
  const [accionError, setAccionError] = useState(null);
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function accion(fn, okMsg) {
    setAccionError(null); setAviso(''); setOcupado(true);
    try { const r = await fn(); if (r?._id) setData(r); if (okMsg) setAviso(okMsg); }
    catch (e) { setAccionError(e); }
    finally { setOcupado(false); }
  }

  if (cargando && !s) return <Spinner />;
  if (error) return <ErrorMsg error={error} />;
  if (!s) return null;

  const editable = ['programado', 'asignado'].includes(s.estado);
  const conf = s.conformidad;

  return (
    <div style={{ maxWidth: 980 }}>
      <Link to="/admin" className="back">← Servicios</Link>
      <div className="page-head">
        <div className="row wrap-row"><h1 className="mono">Servicio {numero(s.numero)}</h1><StatusPill estado={s.estado} /></div>
        <div className="row wrap-row">
          {conf && <button className="btn btn-out" onClick={() => accion(() => abrirActa(s._id))} disabled={ocupado}>Ver acta PDF</button>}
          {conf && <button className="btn btn-out" disabled={ocupado || !s.cliente.correo} onClick={() => accion(() => api(`/servicios/${s._id}/acta/enviar`, { method: 'POST', body: {} }), 'Acta generada y enviada.')}>Reenviar acta</button>}
          {editable && <Link to={`/admin/servicios/${s._id}/editar`} className="btn btn-out">Editar / asignar</Link>}
          {editable && <button className="btn btn-danger" disabled={ocupado} onClick={() => { if (confirm('¿Cancelar este servicio?')) accion(() => api(`/servicios/${s._id}/cancelar`, { method: 'POST', body: {} })); }}>Cancelar servicio</button>}
        </div>
      </div>

      <div className="stack">
        <ErrorMsg error={accionError} />
        {aviso && <div className="alert alert-ok">{aviso}</div>}
        {s.acta?.error && conf && <div className="alert alert-warn">El acta no se envió por correo: {s.acta.error}.</div>}
        {s.acta?.enviadaA && <div className="alert alert-ok">Acta enviada a {s.acta.enviadaA} · {fechaHora(s.acta.enviadaEn)}</div>}

        <div className="card">
          <dl className="kv">
            <div><dt>Cliente</dt><dd>{s.cliente.nombre}</dd></div>
            <div><dt>Teléfono</dt><dd>{s.cliente.telefono || '—'}</dd></div>
            <div><dt>Correo</dt><dd>{s.cliente.correo || '—'}</dd></div>
            <div><dt>Placa</dt><dd className="mono">{s.vehiculo.placa}</dd></div>
            <div><dt>Marca / modelo</dt><dd>{[s.vehiculo.marca, s.vehiculo.modelo].filter(Boolean).join(' ') || '—'}</dd></div>
            <div><dt>Color</dt><dd>{s.vehiculo.color || '—'}</dd></div>
            <div><dt>Programado</dt><dd className="mono">{fechaHora(s.programadoPara)}</dd></div>
            <div><dt>Origen (recojo)</dt><dd>{s.origen}</dd></div>
            <div><dt>Destino</dt><dd>{s.destino}</dd></div>
            <div><dt>Conductor</dt><dd>{s.conductor?.nombre || 'Sin asignar'}</dd></div>
            <div><dt>Inicio</dt><dd className="mono">{fechaHora(s.inicio?.fecha)}</dd></div>
            <div><dt>Culminación</dt><dd className="mono">{fechaHora(s.fin?.fecha)}</dd></div>
          </dl>
          {s.notas && <p className="small mt"><b>Notas:</b> {s.notas}</p>}
        </div>

        <div className="grid2">
          <InspeccionView titulo="Inspección al recoger" insp={s.inicio?.inspeccion} />
          <InspeccionView titulo="Inspección al entregar" insp={s.fin?.inspeccion} />
        </div>

        <div className="card">
          <h3>Conformidad del cliente</h3>
          {!conf ? <p className="muted small mt">Pendiente. El cliente firma y califica al terminar el servicio.</p> : (
            <div className="grid2 mt">
              <div className="stack-sm">
                <StarRating value={conf.calificacion} size={28} />
                <p><b>{conf.calificacion} de 5</b> · {conf.recomienda ? 'Sí recomendaría el servicio' : 'No recomendaría el servicio'}</p>
                <p className="small"><b>Comentarios:</b> {conf.comentarios || '—'}</p>
                <p className="small muted">{fechaHora(conf.fecha)}</p>
              </div>
              <div className="stack-sm">
                <img className="sig-img" src={conf.firmaUrl} alt={`Firma de ${conf.nombre}`} />
                <p className="small"><b>{conf.nombre}</b> · DNI {conf.dni}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
