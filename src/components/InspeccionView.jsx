import DamageDiagram from './DamageDiagram.jsx';
import { PhotoGrid } from './PhotoUploader.jsx';
import { COMBUSTIBLE, fechaHora } from '../lib/format.js';

// Vista de solo lectura de una inspección (recojo o entrega)
export default function InspeccionView({ titulo, insp }) {
  return (
    <div className="card">
      <h3>{titulo}</h3>
      {!insp ? (
        <p className="muted small mt">Aún no registrada</p>
      ) : (
        <div className="row mt" style={{ alignItems: 'flex-start', gap: 18 }}>
          <DamageDiagram danos={insp.danos} readOnly />
          <div className="stack-sm" style={{ flex: 1, minWidth: 0 }}>
            <dl className="kv" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div><dt>Hora</dt><dd>{fechaHora(insp.fecha)}</dd></div>
              <div><dt>Combustible</dt><dd>{COMBUSTIBLE[insp.combustible]}</dd></div>
              <div><dt>Lunas polarizadas</dt><dd>{insp.lunasPolarizadas ? 'Sí' : 'No'}</dd></div>
              <div><dt>Daños</dt><dd>{insp.danos?.length || 0}</dd></div>
            </dl>
            {insp.danos?.length > 0 && (
              <ol className="small" style={{ paddingLeft: 18 }}>
                {insp.danos.map((d, i) => <li key={i}>{d.nota || 'Sin detalle'}</li>)}
              </ol>
            )}
            {insp.observaciones && <p className="small"><b>Observaciones:</b> {insp.observaciones}</p>}
          </div>
        </div>
      )}
      {insp?.fotos?.length > 0 && <div className="mt"><PhotoGrid fotos={insp.fotos} /></div>}
    </div>
  );
}
