import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { numero } from '../../lib/format.js';
import { ErrorMsg, Field, Seg, Spinner, StarRating } from '../../components/ui.jsx';
import SignaturePad from '../../components/SignaturePad.jsx';

const ETIQUETA = { 1: 'Totalmente insatisfecho', 2: 'Insatisfecho', 3: 'Regular', 4: 'Satisfecho', 5: 'Totalmente satisfecho' };

export default function Conformidad() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: s, cargando } = useApi(`/servicios/${id}`);
  const sigRef = useRef(null);
  const [calif, setCalif] = useState(0);
  const [recomienda, setRecomienda] = useState(null);
  const [comentarios, setComentarios] = useState('');
  const [nombre, setNombre] = useState(null);
  const [dni, setDni] = useState('');
  const [firmado, setFirmado] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(null);

  if (cargando && !s) return <Spinner />;
  const nombreValor = nombre ?? s?.cliente?.nombre ?? '';

  async function confirmar(e) {
    e.preventDefault();
    const falta = !calif ? 'Elige una calificación de 1 a 5'
      : recomienda === null ? 'Indica si recomendarías el servicio'
      : !nombreValor.trim() ? 'Escribe el nombre'
      : !/^\d{8}$/.test(dni) ? 'El DNI debe tener 8 dígitos'
      : !firmado ? 'Falta la firma' : null;
    if (falta) { setError(new Error(falta)); return; }
    setError(null); setEnviando(true);
    try {
      const r = await api(`/servicios/${id}/conformidad`, {
        method: 'POST',
        body: { calificacion: calif, recomienda, comentarios, nombre: nombreValor.trim(), dni, firma: sigRef.current.toDataURL() },
      });
      setHecho(r);
      window.scrollTo({ top: 0 });
    } catch (err) { setError(err); }
    finally { setEnviando(false); }
  }

  if (hecho) {
    return (
      <div className="stack" style={{ textAlign: 'center', paddingTop: 40 }}>
        <svg viewBox="0 0 24 24" width="72" height="72" style={{ margin: '0 auto' }} aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#DDF3E6" /><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#1F7A4D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <h1>¡Gracias por tu conformidad!</h1>
        <p className="muted">
          {hecho.acta?.enviadaA ? `Enviamos el acta a ${hecho.acta.enviadaA}.` : 'El acta de conformidad quedó registrada.'}
        </p>
        <button className="btn btn-dark btn-lg mt" onClick={() => nav('/conductor', { replace: true })}>Volver a mis servicios</button>
      </div>
    );
  }

  return (
    <form onSubmit={confirmar} className="stack">
      <div>
        <h1>Conformidad del servicio</h1>
        <p className="muted">{s && numero(s.numero)} · Para el cliente</p>
      </div>
      <ErrorMsg error={error} />

      <div className="card stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
        <h3>¿Cómo calificas el servicio?</h3>
        <StarRating value={calif} onChange={setCalif} />
        <p className="small muted">{calif ? `${calif} de 5 · ${ETIQUETA[calif]}` : '1 = totalmente insatisfecho · 5 = totalmente satisfecho'}</p>
      </div>

      <Field label="¿Recomendarías el servicio?">
        <Seg value={recomienda} onChange={setRecomienda} options={[{ value: true, label: 'Sí' }, { value: false, label: 'No' }]} />
      </Field>
      <Field label="Comentarios o sugerencias (opcional)">
        <textarea className="input" value={comentarios} onChange={(e) => setComentarios(e.target.value)} />
      </Field>

      <div className="section-title" style={{ marginBottom: 0 }}>Firma de conformidad</div>
      <SignaturePad ref={sigRef} onChange={(vacio) => setFirmado(!vacio)} />
      {firmado && <button type="button" className="btn btn-sm btn-ghost" style={{ alignSelf: 'flex-end' }} onClick={() => sigRef.current.clear()}>Borrar firma</button>}

      <div className="grid2">
        <Field label="Nombre"><input className="input" value={nombreValor} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></Field>
        <Field label="DNI"><input className="input mono" inputMode="numeric" maxLength={8} value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))} /></Field>
      </div>

      <div className="app-foot"><div className="inner">
        <button className="btn btn-dark btn-lg" disabled={enviando}>{enviando ? 'Enviando…' : 'Confirmar conformidad'}</button>
      </div></div>
    </form>
  );
}
