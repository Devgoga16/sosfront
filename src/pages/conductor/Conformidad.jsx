import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { numero, vehiculoTexto } from '../../lib/format.js';
import { vibrar } from '../../lib/haptics.js';
import Icon from '../../components/Icon.jsx';
import { ErrorMsg, Field, Skeleton, StarRating } from '../../components/ui.jsx';
import SignaturePad from '../../components/SignaturePad.jsx';

const ETIQUETA = { 1: 'Totalmente insatisfecho', 2: 'Insatisfecho', 3: 'Regular', 4: 'Satisfecho', 5: '¡Totalmente satisfecho!' };

export default function Conformidad() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: s, cargando } = useApi(`/servicios/${id}`);
  const sigRef = useRef(null);
  const [entregado, setEntregado] = useState(false);
  const [calif, setCalif] = useState(0);
  const [recomienda, setRecomienda] = useState(null);
  const [comentarios, setComentarios] = useState('');
  const [nombre, setNombre] = useState(null);
  const [dni, setDni] = useState('');
  const [firmado, setFirmado] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null);

  if (cargando && !s) return <div className="stack"><Skeleton h={30} w={220} /><Skeleton h={300} r={20} /></div>;
  const nombreValor = nombre ?? s?.cliente?.nombre ?? '';

  // Paso 0: el conductor entrega el celular al cliente
  if (!entregado && !hecho) {
    return (
      <div className="handoff">
        <div className="hic"><Icon name="edit" size={44} strokeWidth={2.2} /></div>
        <h1>Entrega tu celular a {s?.cliente?.nombre?.split(' ')[0] || 'el cliente'}</h1>
        <p className="muted" style={{ maxWidth: 340 }}>Le pediremos que califique el servicio y firme la conformidad. Solo toma un minuto.</p>
        <button className="btn btn-pri btn-lg" style={{ minWidth: 260 }} onClick={() => { vibrar('tap'); setEntregado(true); }}>Empezar<Icon name="arrow" size={18} /></button>
        <button className="btn btn-ghost btn-sm" onClick={() => nav(`/conductor/servicios/${id}`)}>Volver</button>
      </div>
    );
  }

  async function confirmar(e) {
    e.preventDefault();
    const falta = !calif ? 'Elige una calificación de 1 a 5'
      : recomienda === null ? 'Indica si recomendarías el servicio'
      : !firmado ? 'Falta la firma'
      : !nombreValor.trim() ? 'Escribe tu nombre'
      : !/^\d{8}$/.test(dni) ? 'El DNI debe tener 8 dígitos' : null;
    if (falta) { setError(new Error(falta)); vibrar('error'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setError(null); setEnviando(true);
    try {
      const r = await api(`/servicios/${id}/conformidad`, {
        method: 'POST',
        body: { calificacion: calif, recomienda, comentarios, nombre: nombreValor.trim(), dni, firma: sigRef.current.toDataURL() },
      });
      vibrar('ok');
      setHecho(r);
      window.scrollTo({ top: 0 });
    } catch (err) { setError(err); vibrar('error'); }
    finally { setEnviando(false); }
  }

  if (hecho) {
    return (
      <div className="handoff">
        <svg className="check-anim" viewBox="0 0 52 52" width="96" height="96" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="var(--green-soft)" stroke="var(--green)" strokeWidth="2.5" />
          <path d="M15 27l7 7 15-16" fill="none" stroke="var(--green)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1>¡Gracias, {nombreValor.split(' ')[0]}!</h1>
        <p className="muted" style={{ maxWidth: 340 }}>
          {hecho.acta?.enviadaA ? <>Enviamos el acta de conformidad a <b>{hecho.acta.enviadaA}</b>.</> : 'Tu conformidad quedó registrada.'}
        </p>
        <p className="small muted">Ya puedes devolver el celular al conductor.</p>
        <button className="btn btn-dark btn-lg" style={{ minWidth: 260 }} onClick={() => nav('/conductor', { replace: true })}>Volver a mis servicios</button>
      </div>
    );
  }

  return (
    <form onSubmit={confirmar} className="stack">
      <div>
        <div className="xs muted b">CONFORMIDAD DEL SERVICIO · {s && numero(s.numero)}</div>
        <h1 style={{ marginTop: 2 }}>¿Cómo te fue con el servicio?</h1>
        <p className="muted small">{s && `${vehiculoTexto(s.vehiculo)} · ${s.vehiculo.placa}`}</p>
      </div>
      <ErrorMsg error={error} />

      <div className="card stack-sm" style={{ alignItems: 'center', textAlign: 'center', padding: '22px 16px' }}>
        <StarRating value={calif} onChange={(n) => { setCalif(n); setError(null); vibrar('tap'); }} />
        <p className="b" style={{ minHeight: 22, color: calif >= 4 ? 'var(--green)' : calif ? 'var(--amber-deep)' : 'var(--muted-2)' }}>{calif ? ETIQUETA[calif] : 'Toca una estrella'}</p>
      </div>

      <div className="stack-sm">
        <div className="label">¿Recomendarías el servicio?</div>
        <div className="reco">
          <button type="button" className={`yes${recomienda === true ? ' on' : ''}`} onClick={() => { setRecomienda(true); setError(null); vibrar('tap'); }}><Icon name="thumbUp" size={26} />Sí</button>
          <button type="button" className={`no${recomienda === false ? ' on' : ''}`} onClick={() => { setRecomienda(false); setError(null); vibrar('tap'); }}><Icon name="thumbDown" size={26} />No</button>
        </div>
      </div>

      <Field label="Comentarios o sugerencias (opcional)">
        <textarea className="input" value={comentarios} onChange={(e) => setComentarios(e.target.value)} placeholder="Cuéntanos cómo fue tu experiencia" style={{ minHeight: 76 }} />
      </Field>

      <div className="stack-sm">
        <div className="row between"><div className="label">Firma de conformidad</div>{firmado && <button type="button" className="btn btn-sm btn-ghost" onClick={() => sigRef.current.clear()}><Icon name="refresh" size={14} />Borrar</button>}</div>
        <SignaturePad ref={sigRef} onChange={(vacio) => { setFirmado(!vacio); if (!vacio) setError(null); }} />
      </div>

      <div className="grid2">
        <Field label="Nombre"><input className="input" value={nombreValor} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></Field>
        <Field label="DNI"><input className="input mono" inputMode="numeric" maxLength={8} value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))} placeholder="8 dígitos" /></Field>
      </div>
      <p className="xs muted">Al confirmar, declaras tu conformidad con el servicio recibido. Recibirás el acta en PDF{s?.cliente?.correo ? ` en ${s.cliente.correo}` : ''}.</p>

      <div className="app-foot"><div className="inner">
        <button className="btn btn-dark btn-lg btn-block" disabled={enviando}>{enviando ? <div className="spinner" /> : <Icon name="check" size={18} strokeWidth={2.6} />}{enviando ? 'Enviando…' : 'Confirmar conformidad'}</button>
      </div></div>
    </form>
  );
}
