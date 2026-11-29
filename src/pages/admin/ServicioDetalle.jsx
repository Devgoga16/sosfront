import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { abrirActa, api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { fechaHora, numero, vehiculoTexto, waLink, telLimpio, relativo } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Avatar, ErrorMsg, Plate, Skeleton, StarRating, StatusPill } from '../../components/ui.jsx';
import InspeccionView from '../../components/InspeccionView.jsx';
import Timeline from '../../components/Timeline.jsx';
import { ComoLlegar, MapaRuta, Ruta } from '../../components/Ruta.jsx';
import { Sheet, useConfirm } from '../../components/Sheet.jsx';
import { useToast } from '../../components/Toast.jsx';

export default function ServicioDetalle() {
  const { id } = useParams();
  const { data: s, error, cargando, setData } = useApi(`/servicios/${id}`, [], { refresco: 20000 });
  const { data: conductores } = useApi('/conductores');
  const toast = useToast();
  const confirmar = useConfirm();
  const [ocupado, setOcupado] = useState(false);
  const [reasignar, setReasignar] = useState(false);

  async function accion(fn, okMsg) {
    setOcupado(true);
    try { const r = await fn(); if (r?._id) setData(r); if (okMsg) toast(okMsg); }
    catch (e) { toast(e.message, 'error'); }
    finally { setOcupado(false); }
  }

  if (cargando && !s) return <div className="stack"><Skeleton h={36} w={240} /><Skeleton h={180} r={18} /><Skeleton h={260} r={18} /></div>;
  if (error) return <ErrorMsg error={error} />;
  if (!s) return null;

  const editable = ['programado', 'asignado'].includes(s.estado);
  const conf = s.conformidad;
  const origen = { direccion: s.origen, ...(s.origenUbicacion || {}) };
  const destino = { direccion: s.destino, ...(s.destinoUbicacion || {}) };
  const msgConductor = `Hola ${s.conductor?.nombre?.split(' ')[0] || ''}, tienes el servicio ${numero(s.numero)}: recojo ${fechaHora(s.programadoPara)} en ${s.origen}. Revisa los detalles en la app de SOS Conductores.`;

  return (
    <div style={{ maxWidth: 1060 }}>
      <Link to="/admin/servicios" className="back"><Icon name="left" size={18} />Servicios</Link>
      <div className="page-head">
        <div>
          <div className="row wrap-row" style={{ gap: 10 }}><h1 className="mono">{numero(s.numero)}</h1><StatusPill estado={s.estado} /></div>
          <p className="muted">{s.cliente.nombre} · {fechaHora(s.programadoPara)} · {relativo(s.programadoPara)}</p>
        </div>
        <div className="row wrap-row">
          {conf && <button className="btn btn-dark" onClick={() => accion(() => abrirActa(s._id))} disabled={ocupado}><Icon name="file" size={18} />Acta PDF</button>}
          {conf && s.cliente.correo && <button className="btn btn-out" disabled={ocupado} onClick={() => accion(() => api(`/servicios/${s._id}/acta/enviar`, { method: 'POST', body: {} }), `Acta enviada a ${s.cliente.correo}`)}><Icon name="send" size={16} />Reenviar acta</button>}
          {editable && <Link to={`/admin/servicios/${s._id}/editar`} className="btn btn-out"><Icon name="edit" size={16} />Editar</Link>}
          {editable && <button className="btn btn-danger" disabled={ocupado} onClick={async () => {
            if (await confirmar({ titulo: `¿Cancelar el servicio ${numero(s.numero)}?`, texto: s.conductor ? `Le avisaremos a ${s.conductor.nombre}.` : 'Esta acción no se puede deshacer.', accion: 'Cancelar servicio', cancelar: 'No, volver', peligro: true })) {
              accion(() => api(`/servicios/${s._id}/cancelar`, { method: 'POST', body: {} }), 'Servicio cancelado');
            }
          }}>Cancelar</button>}
        </div>
      </div>

      <div className="stack">
        {conf && s.acta?.enviadaA && <div className="alert alert-ok"><Icon name="check" size={18} /><span>Acta enviada a {s.acta.enviadaA} · {fechaHora(s.acta.enviadaEn)}</span></div>}
        {conf && s.acta?.error && !s.acta?.enviadaA && <div className="alert alert-warn"><Icon name="alert" size={18} /><span>El acta no se envió por correo ({s.acta.error}).</span></div>}

        <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>
          <div className="stack">
            <div className="card">
              <div className="card-title"><h2>Ruta</h2><ComoLlegar destino={origen} label="Abrir en mapas" className="btn btn-sm btn-out" titulo="Ver el recojo en" /></div>
              <Ruta origen={s.origen} destino={s.destino} />
              <div className="mt"><MapaRuta origen={origen} destino={destino} /></div>
              {s.notas && <div className="alert alert-info mt"><Icon name="file" size={18} /><span>{s.notas}</span></div>}
            </div>

            <div className="grid2">
              <div className="card">
                <div className="card-title"><h3>Cliente</h3></div>
                <div className="b" style={{ fontSize: 16 }}>{s.cliente.nombre}</div>
                <div className="small muted">{s.cliente.correo || 'Sin correo'}</div>
                {s.cliente.telefono && (
                  <div className="row mt-sm" style={{ gap: 8 }}>
                    <a className="btn btn-sm btn-out" href={`tel:${telLimpio(s.cliente.telefono)}`}><Icon name="phone" size={15} />{s.cliente.telefono}</a>
                    <a className="btn btn-sm btn-wa" href={waLink(s.cliente.telefono)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={15} />WhatsApp</a>
                  </div>
                )}
              </div>
              <div className="card">
                <div className="card-title"><h3>Vehículo</h3><Plate placa={s.vehiculo.placa} /></div>
                <div className="b" style={{ fontSize: 16 }}>{vehiculoTexto(s.vehiculo)}</div>
                <div className="small muted">{s.vehiculo.color || 'Color no indicado'} · {s.duracionMin / 60} h estimadas</div>
              </div>
            </div>

            {(s.inicio?.inspeccion || s.fin?.inspeccion) && (
              <div className="grid2">
                <InspeccionView titulo="Al recoger" insp={s.inicio?.inspeccion} />
                <InspeccionView titulo="Al entregar" insp={s.fin?.inspeccion} />
              </div>
            )}

            {conf && (
              <div className="card" style={s.estado === 'con_observaciones' ? { borderColor: '#F0C4C0', background: '#FFFBFA' } : undefined}>
                <div className="card-title"><h2>Conformidad del cliente</h2><span className="xs muted">{fechaHora(conf.fecha)}</span></div>
                <div className="grid2">
                  <div className="stack-sm">
                    <div className="row"><span style={{ fontSize: 34, fontWeight: 700 }}>{conf.calificacion}</span><StarRating value={conf.calificacion} small /></div>
                    <div className="row" style={{ gap: 6 }}><Icon name={conf.recomienda ? 'thumbUp' : 'thumbDown'} size={16} style={{ color: conf.recomienda ? 'var(--green)' : 'var(--red)' }} /><span className="b">{conf.recomienda ? 'Recomendaría el servicio' : 'No recomendaría el servicio'}</span></div>
                    {conf.comentarios ? <p style={{ fontSize: 15 }}>«{conf.comentarios}»</p> : <p className="small muted">Sin comentarios.</p>}
                  </div>
                  <div className="stack-sm">
                    <img className="sig-img" src={conf.firmaUrl} alt={`Firma de ${conf.nombre}`} />
                    <p className="small"><b>{conf.nombre}</b> · DNI {conf.dni}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="stack">
            <div className="card">
              <div className="card-title"><h3>Conductor</h3>{editable && <button className="btn btn-sm btn-ghost" onClick={() => setReasignar(true)}><Icon name="refresh" size={15} />{s.conductor ? 'Cambiar' : 'Asignar'}</button>}</div>
              {s.conductor ? (
                <>
                  <div className="row"><Avatar nombre={s.conductor.nombre} size={44} /><div><div className="b">{s.conductor.nombre}</div><div className="xs muted">{s.conductor.telefono || s.conductor.email}</div></div></div>
                  {s.conductor.telefono && (
                    <div className="row mt" style={{ gap: 8 }}>
                      <a className="btn btn-sm btn-out grow" href={`tel:${telLimpio(s.conductor.telefono)}`}><Icon name="phone" size={15} />Llamar</a>
                      <a className="btn btn-sm btn-wa grow" href={waLink(s.conductor.telefono, msgConductor)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={15} />Avisar</a>
                    </div>
                  )}
                </>
              ) : (
                <div className="stack-sm"><p className="small muted">Este servicio aún no tiene conductor.</p><button className="btn btn-pri" onClick={() => setReasignar(true)}><Icon name="user" size={16} />Asignar conductor</button></div>
              )}
            </div>
            <div className="card"><div className="card-title"><h3>Seguimiento</h3></div><Timeline s={s} /></div>
          </div>
        </div>
      </div>

      <Sheet open={reasignar} onClose={() => setReasignar(false)} title={s.conductor ? 'Cambiar conductor' : 'Asignar conductor'}>
        <div className="opt-list">
          {(conductores || []).filter((c) => c.activo).map((c) => (
            <button key={c.id} className="opt" disabled={ocupado} onClick={() => { setReasignar(false); accion(() => api(`/servicios/${s._id}`, { method: 'PATCH', body: { conductor: c.id } }), `Asignado a ${c.nombre}`); }}
              style={s.conductor?._id === c.id ? { borderColor: 'var(--ink)' } : undefined}>
              <Avatar nombre={c.nombre} size={40} />
              <span className="grow"><b>{c.nombre}</b><div className="xs muted">{c.stats?.hoy || 0} servicio(s) hoy{c.stats?.promedio ? ` · ★ ${c.stats.promedio}` : ''}</div></span>
              {s.conductor?._id === c.id ? <span className="pill a">Actual</span> : <Icon name="right" size={18} />}
            </button>
          ))}
          {s.conductor && <button className="opt" onClick={() => { setReasignar(false); accion(() => api(`/servicios/${s._id}`, { method: 'PATCH', body: { conductor: null } }), 'Conductor quitado'); }}><span className="oic" style={{ background: 'var(--bg-2)' }}><Icon name="x" size={18} /></span><span className="grow b">Quitar conductor</span></button>}
        </div>
      </Sheet>
      <style>{'@media (max-width:960px){.detail-grid{grid-template-columns:minmax(0,1fr)!important}}'}</style>
    </div>
  );
}
