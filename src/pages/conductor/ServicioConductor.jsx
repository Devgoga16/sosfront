import { Link, useNavigate, useParams } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { abrirActa } from '../../lib/api.js';
import { fechaHora, hora, numero, relativo, telLimpio, vehiculoTexto, waLink } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { ErrorMsg, Plate, Skeleton, StarRating, StatusPill } from '../../components/ui.jsx';
import InspeccionView from '../../components/InspeccionView.jsx';
import { ComoLlegar, MapaRuta, Ruta } from '../../components/Ruta.jsx';

const PASOS = ['asignado', 'en_curso', 'finalizado', 'cerrado'];

export default function ServicioConductor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: s, error, cargando } = useApi(`/servicios/${id}`);
  if (cargando && !s) return <div className="stack"><Skeleton h={30} w={160} /><Skeleton h={220} r={22} /><Skeleton h={90} r={16} /></div>;
  if (error) return <ErrorMsg error={error} />;
  if (!s) return null;

  const origen = { direccion: s.origen, ...(s.origenUbicacion || {}) };
  const destino = { direccion: s.destino, ...(s.destinoUbicacion || {}) };
  const yendoA = s.estado === 'en_curso' ? destino : origen;
  const paso = PASOS.indexOf(['conforme', 'con_observaciones'].includes(s.estado) ? 'cerrado' : s.estado);
  const accion = {
    asignado: { label: 'Iniciar servicio', to: `/conductor/servicios/${id}/inspeccion/recojo`, hint: 'Primero revisarás el vehículo al recogerlo.', ic: 'car' },
    en_curso: { label: 'Entregar vehículo', to: `/conductor/servicios/${id}/inspeccion/entrega`, hint: 'Revisarás el vehículo antes de entregarlo.', ic: 'flag' },
    finalizado: { label: 'Firma del cliente', to: `/conductor/servicios/${id}/conformidad`, hint: 'Entrega tu celular al cliente.', ic: 'edit' },
  }[s.estado];
  const msgCliente = `Hola ${s.cliente.nombre.split(' ')[0]}, le saluda su conductor de SOS Conductores para el servicio de las ${hora(s.programadoPara)}.`;

  return (
    <>
      <button className="back" onClick={() => nav('/conductor')}><Icon name="left" size={18} />Mis servicios</button>
      <div className="row between"><h1 className="mono">{numero(s.numero)}</h1><StatusPill estado={s.estado} /></div>
      <p className="muted">{fechaHora(s.programadoPara)} · {relativo(s.programadoPara)}</p>

      {paso >= 0 && <div className="prog mt" aria-label={`Paso ${paso + 1} de 4`}>{PASOS.map((p, i) => <span key={p} className={i <= paso ? 'on' : ''} style={{ animationDelay: `${i * 80}ms` }} />)}</div>}

      <div className="card mt">
        <div className="row between" style={{ marginBottom: 14 }}>
          <div><div className="b" style={{ fontSize: 17 }}>{s.cliente.nombre}</div><div className="small muted">{vehiculoTexto(s.vehiculo)}{s.vehiculo.color ? ` · ${s.vehiculo.color}` : ''}</div></div>
          <Plate placa={s.vehiculo.placa} />
        </div>
        <Ruta origen={s.origen} destino={s.destino} />
        <div className="mt"><MapaRuta origen={origen} destino={destino} /></div>
        {s.notas && <div className="alert alert-info mt"><Icon name="file" size={18} /><span>{s.notas}</span></div>}
      </div>

      {!['conforme', 'con_observaciones', 'cancelado'].includes(s.estado) && (
        <div className="quick mt">
          <ComoLlegar destino={yendoA} label={s.estado === 'en_curso' ? 'Ir al destino' : 'Ir al recojo'} quick titulo={s.estado === 'en_curso' ? 'Ir al destino con' : 'Ir al recojo con'} />
          {s.cliente.telefono ? <a href={`tel:${telLimpio(s.cliente.telefono)}`}><span className="qic" style={{ background: 'var(--bg-2)' }}><Icon name="phone" size={19} /></span>Llamar</a> : <button disabled style={{ opacity: 0.4 }}><span className="qic" style={{ background: 'var(--bg-2)' }}><Icon name="phone" size={19} /></span>Llamar</button>}
          {s.cliente.telefono ? <a href={waLink(s.cliente.telefono, msgCliente)} target="_blank" rel="noreferrer"><span className="qic" style={{ background: '#DDF7E6', color: '#1DA851' }}><Icon name="whatsapp" size={19} /></span>WhatsApp</a> : <button disabled style={{ opacity: 0.4 }}><span className="qic" style={{ background: 'var(--bg-2)' }}><Icon name="whatsapp" size={19} /></span>WhatsApp</button>}
        </div>
      )}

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
        <div className="card mt" style={{ textAlign: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--green-soft)', color: 'var(--green)', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}><Icon name="check" size={26} strokeWidth={2.6} /></div>
          <h2>Servicio cerrado</h2>
          <div className="mt-sm"><StarRating value={s.conformidad.calificacion} small /></div>
          <p className="small muted mt-sm">Firmado por {s.conformidad.nombre}</p>
          <button className="btn btn-out mt" onClick={() => abrirActa(s._id)}><Icon name="file" size={16} />Ver acta PDF</button>
        </div>
      )}

      {s.estado === 'cancelado' && <div className="alert alert-err mt"><Icon name="x" size={18} /><span>Este servicio fue cancelado.</span></div>}

      {accion && (
        <div className="app-foot">
          <div className="inner">
            <Link to={accion.to} className="btn btn-pri btn-lg btn-block"><Icon name={accion.ic} size={19} />{accion.label}</Link>
            <p className="xs muted" style={{ textAlign: 'center' }}>{accion.hint}</p>
          </div>
        </div>
      )}
    </>
  );
}
