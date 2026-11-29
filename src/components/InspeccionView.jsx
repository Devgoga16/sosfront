import DamageDiagram from './DamageDiagram.jsx';
import { PhotoGrid } from './PhotoUploader.jsx';
import Icon from './Icon.jsx';
import { COMBUSTIBLE, hora } from '../lib/format.js';

// Vista de solo lectura de una inspección (recojo o entrega)
export default function InspeccionView({ titulo, insp }) {
  return (
    <div className="card">
      <div className="card-title"><h3>{titulo}</h3>{insp && <span className="tag mono"><Icon name="clock" size={13} />{hora(insp.fecha)}</span>}</div>
      {!insp ? (
        <p className="muted small">Aún no registrada.</p>
      ) : (
        <>
          <div className="row" style={{ alignItems: 'flex-start', gap: 18 }}>
            <DamageDiagram danos={insp.danos} readOnly />
            <div className="stack-sm grow">
              <dl className="kv" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><dt>Combustible</dt><dd>{COMBUSTIBLE[insp.combustible]}</dd></div>
                <div><dt>Lunas polarizadas</dt><dd>{insp.lunasPolarizadas ? 'Sí' : 'No'}</dd></div>
                <div><dt>Daños</dt><dd>{insp.danos?.length || 'Ninguno'}</dd></div>
                <div><dt>Fotos</dt><dd>{insp.fotos?.length || 'Ninguna'}</dd></div>
              </dl>
              {insp.danos?.length > 0 && (
                <ol className="small" style={{ paddingLeft: 18 }}>
                  {insp.danos.map((d, i) => <li key={i}>{d.nota || 'Sin detalle'}</li>)}
                </ol>
              )}
              {insp.observaciones && <p className="small"><b>Observaciones:</b> {insp.observaciones}</p>}
            </div>
          </div>
          {insp.fotos?.length > 0 && <div className="mt"><PhotoGrid fotos={insp.fotos} /></div>}
        </>
      )}
    </div>
  );
}
