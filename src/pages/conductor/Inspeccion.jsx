import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { COMBUSTIBLE, numero } from '../../lib/format.js';
import { vibrar } from '../../lib/haptics.js';
import Icon from '../../components/Icon.jsx';
import { ErrorMsg, Field, Plate, Skeleton } from '../../components/ui.jsx';
import FuelGauge from '../../components/FuelGauge.jsx';
import DamageDiagram from '../../components/DamageDiagram.jsx';
import PhotoUploader from '../../components/PhotoUploader.jsx';
import { useToast } from '../../components/Toast.jsx';

const PASOS = ['Combustible', 'Daños', 'Fotos', 'Detalles'];

// tipo = "recojo" (al iniciar) o "entrega" (al finalizar)
export default function Inspeccion() {
  const { id, tipo } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const esRecojo = tipo === 'recojo';
  const { data: s, cargando } = useApi(`/servicios/${id}`);
  const [paso, setPaso] = useState(0);
  const [combustible, setCombustible] = useState('');
  const [danos, setDanos] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [lunas, setLunas] = useState(null);
  const [obs, setObs] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // En la entrega se parte de lo registrado al recoger
  useEffect(() => {
    if (!s || esRecojo) return;
    const prev = s.inicio?.inspeccion;
    if (prev) { setDanos(prev.danos || []); setLunas(prev.lunasPolarizadas); }
  }, [s, esRecojo]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setError(null); }, [paso]);

  if (cargando && !s) return <div className="stack"><Skeleton h={30} w={200} /><Skeleton h={320} r={20} /></div>;

  const puede = [Boolean(combustible), true, true, lunas !== null][paso];
  const siguiente = () => {
    if (!puede) { setError(new Error(paso === 0 ? 'Elige el nivel de combustible' : 'Indica si tiene lunas polarizadas')); vibrar('error'); return; }
    vibrar('tap');
    if (paso < 3) setPaso(paso + 1); else guardar();
  };

  async function guardar() {
    setError(null); setEnviando(true);
    try {
      await api(`/servicios/${id}/${esRecojo ? 'iniciar' : 'finalizar'}`, {
        method: 'POST',
        body: { inspeccion: { combustible, danos, fotos, lunasPolarizadas: lunas, observaciones: obs } },
      });
      vibrar('ok');
      toast(esRecojo ? '¡Servicio iniciado! Buen viaje.' : 'Vehículo entregado. Ahora la firma del cliente.');
      nav(esRecojo ? `/conductor/servicios/${id}` : `/conductor/servicios/${id}/conformidad`, { replace: true });
    } catch (err) { setError(err); vibrar('error'); }
    finally { setEnviando(false); }
  }

  return (
    <>
      <div className="wiz-head">
        <button type="button" className="back" onClick={() => (paso ? setPaso(paso - 1) : nav(`/conductor/servicios/${id}`))}><Icon name="left" size={18} />{paso ? 'Atrás' : 'Cancelar'}</button>
        <div className="row between">
          <div><div className="xs muted b">{esRecojo ? 'INSPECCIÓN DE RECOJO' : 'INSPECCIÓN DE ENTREGA'} · PASO {paso + 1} DE 4</div><h1 style={{ marginTop: 2 }}>{PASOS[paso]}</h1></div>
          {s && <div style={{ textAlign: 'right' }}><Plate placa={s.vehiculo.placa} /><div className="xs muted mt-sm">{numero(s.numero)}</div></div>}
        </div>
        <div className="prog mt">{PASOS.map((p, i) => <span key={p} className={i <= paso ? 'on' : ''} />)}</div>
      </div>

      <ErrorMsg error={error} />

      <div className="wiz-step" key={paso}>
        {paso === 0 && (
          <div className="card stack" style={{ padding: '24px 18px' }}>
            <p className="muted small" style={{ textAlign: 'center' }}>¿Cuánto combustible tiene el vehículo {esRecojo ? 'al recogerlo' : 'al entregarlo'}?</p>
            <FuelGauge value={combustible} onChange={(v) => { setCombustible(v); setError(null); }} />
            {!esRecojo && s?.inicio?.inspeccion && <p className="xs muted" style={{ textAlign: 'center' }}>Al recoger tenía: <b>{COMBUSTIBLE[s.inicio.inspeccion.combustible]}</b></p>}
          </div>
        )}

        {paso === 1 && (
          <div className="card stack">
            <p className="muted small" style={{ textAlign: 'center' }}>Toca el auto donde veas un rayón, golpe o abolladura.{!esRecojo && ' Ya marcamos los del recojo.'}</p>
            <DamageDiagram danos={danos} onAdd={(d) => setDanos((p) => [...p, d])} />
            {danos.length === 0 ? (
              <div className="alert alert-ok" style={{ justifyContent: 'center' }}><Icon name="check" size={18} /><span>Sin daños marcados</span></div>
            ) : (
              <div className="stack-sm">
                {danos.map((d, i) => (
                  <div className="row" key={i} style={{ gap: 8 }}>
                    <span className="pill r" style={{ minWidth: 34, justifyContent: 'center' }}>{i + 1}</span>
                    <input className="input" placeholder="¿Qué daño es? (ej.: rayón en puerta)" value={d.nota}
                      onChange={(e) => setDanos((p) => p.map((x, j) => (j === i ? { ...x, nota: e.target.value } : x)))} />
                    <button type="button" className="icon-btn" aria-label={`Quitar daño ${i + 1}`} onClick={() => setDanos((p) => p.filter((_, j) => j !== i))}><Icon name="x" size={18} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {paso === 2 && (
          <div className="card stack">
            <p className="muted small">Toma fotos de los <b>cuatro lados</b> del vehículo y de cada daño. Sirven como respaldo ante cualquier reclamo.</p>
            <PhotoUploader fotos={fotos} onChange={setFotos} />
            <p className="xs muted">{fotos.length ? `${fotos.length} foto(s) lista(s).` : 'Puedes continuar sin fotos, pero te lo recomendamos.'}</p>
          </div>
        )}

        {paso === 3 && (
          <div className="stack">
            <div className="card stack">
              <div className="label">¿Tiene lunas polarizadas?</div>
              <div className="reco">
                <button type="button" className={`yes${lunas === true ? ' on' : ''}`} onClick={() => { setLunas(true); setError(null); vibrar('tap'); }}>Sí</button>
                <button type="button" className={`no${lunas === false ? ' on' : ''}`} onClick={() => { setLunas(false); setError(null); vibrar('tap'); }}>No</button>
              </div>
              <Field label="Observaciones (opcional)"><textarea className="input" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Algo más que deba quedar registrado" /></Field>
            </div>
            <div className="card card-pad-sm" style={{ background: 'var(--surface-2)' }}>
              <div className="xs muted b" style={{ marginBottom: 8 }}>RESUMEN</div>
              <div className="row between small"><span>Combustible</span><b>{COMBUSTIBLE[combustible] || '—'}</b></div>
              <div className="row between small mt-sm"><span>Daños marcados</span><b>{danos.length || 'Ninguno'}</b></div>
              <div className="row between small mt-sm"><span>Fotos</span><b>{fotos.length || 'Ninguna'}</b></div>
            </div>
          </div>
        )}
      </div>

      <div className="app-foot"><div className="inner">
        <button className="btn btn-pri btn-lg btn-block" onClick={siguiente} disabled={enviando}>
          {enviando ? <div className="spinner" /> : null}
          {enviando ? 'Guardando…' : paso < 3 ? 'Continuar' : esRecojo ? 'Guardar e iniciar servicio' : 'Guardar y entregar vehículo'}
          {!enviando && paso < 3 && <Icon name="arrow" size={18} />}
        </button>
      </div></div>
    </>
  );
}
