import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { numero } from '../../lib/format.js';
import { ErrorMsg, Field, FuelSelector, Seg, Spinner } from '../../components/ui.jsx';
import DamageDiagram from '../../components/DamageDiagram.jsx';
import PhotoUploader from '../../components/PhotoUploader.jsx';

// tipo = "recojo" (al iniciar) o "entrega" (al finalizar)
export default function Inspeccion() {
  const { id, tipo } = useParams();
  const nav = useNavigate();
  const esRecojo = tipo === 'recojo';
  const { data: s, cargando } = useApi(`/servicios/${id}`);
  const [combustible, setCombustible] = useState('');
  const [danos, setDanos] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [lunas, setLunas] = useState(null);
  const [obs, setObs] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // En la entrega, parte de lo registrado al recoger
  useEffect(() => {
    if (!s || esRecojo) return;
    const prev = s.inicio?.inspeccion;
    if (prev) { setDanos(prev.danos || []); setLunas(prev.lunasPolarizadas); }
  }, [s, esRecojo]);

  if (cargando && !s) return <Spinner />;

  async function guardar(e) {
    e.preventDefault();
    if (!combustible) { setError(new Error('Indica el nivel de combustible')); return; }
    if (lunas === null) { setError(new Error('Indica si tiene lunas polarizadas')); return; }
    setError(null); setEnviando(true);
    try {
      await api(`/servicios/${id}/${esRecojo ? 'iniciar' : 'finalizar'}`, {
        method: 'POST',
        body: { inspeccion: { combustible, danos, fotos, lunasPolarizadas: lunas, observaciones: obs } },
      });
      nav(esRecojo ? `/conductor/servicios/${id}` : `/conductor/servicios/${id}/conformidad`, { replace: true });
    } catch (err) { setError(err); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    finally { setEnviando(false); }
  }

  return (
    <form onSubmit={guardar} className="stack">
      <div>
        <button type="button" className="back" onClick={() => nav(`/conductor/servicios/${id}`)}>← Volver</button>
        <h1>{esRecojo ? 'Inspección de recojo' : 'Inspección de entrega'}</h1>
        <p className="muted">{s && numero(s.numero)} · <span className="mono">{s?.vehiculo.placa}</span></p>
      </div>
      <ErrorMsg error={error} />

      <Field label="Combustible"><FuelSelector value={combustible} onChange={setCombustible} /></Field>

      <div className="card stack-sm">
        <div className="row between"><h3>Daños</h3><span className="small muted">Toca el auto para marcar</span></div>
        <DamageDiagram danos={danos} onAdd={(d) => setDanos((p) => [...p, d])} />
        {danos.map((d, i) => (
          <div className="row" key={i}>
            <span className="pill r" style={{ minWidth: 28, justifyContent: 'center' }}>{i + 1}</span>
            <input className="input" placeholder="Detalle (ej.: rayón en puerta)" value={d.nota}
              onChange={(e) => setDanos((p) => p.map((x, j) => (j === i ? { ...x, nota: e.target.value } : x)))} />
            <button type="button" className="btn btn-sm btn-ghost" aria-label={`Quitar daño ${i + 1}`} onClick={() => setDanos((p) => p.filter((_, j) => j !== i))}>Quitar</button>
          </div>
        ))}
      </div>

      <Field label="Fotos del vehículo" hint="Toma fotos de los cuatro lados y de cualquier daño.">
        <PhotoUploader fotos={fotos} onChange={setFotos} />
      </Field>

      <Field label="Lunas polarizadas"><Seg value={lunas} onChange={setLunas} options={[{ value: true, label: 'Sí' }, { value: false, label: 'No' }]} /></Field>
      <Field label="Observaciones (opcional)"><textarea className="input" value={obs} onChange={(e) => setObs(e.target.value)} /></Field>

      <div className="app-foot"><div className="inner">
        <button className="btn btn-pri btn-lg" disabled={enviando}>
          {enviando ? 'Guardando…' : esRecojo ? 'Guardar e iniciar servicio' : 'Guardar y finalizar servicio'}
        </button>
      </div></div>
    </form>
  );
}
