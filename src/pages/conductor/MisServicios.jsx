import { useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { useAuth } from '../../lib/auth.jsx';
import { diaLargo, esHoy, hora, numero, vehiculoTexto } from '../../lib/format.js';
import { ErrorMsg, Seg, Spinner, StatusPill } from '../../components/ui.jsx';

function Tarjeta({ s }) {
  const activo = s.estado === 'en_curso';
  return (
    <Link to={`/conductor/servicios/${s._id}`} className="card card-link svc-card" style={activo ? { borderColor: 'var(--amber)', borderWidth: 2 } : undefined}>
      <div className="row between"><b className="mono">{numero(s.numero)} · {hora(s.programadoPara)}</b><StatusPill estado={s.estado} /></div>
      <div className="small muted" style={{ marginTop: 6 }}>{vehiculoTexto(s.vehiculo)} · <span className="mono">{s.vehiculo.placa}</span></div>
      <div className="route" style={{ marginTop: 2 }}>{s.origen} → {s.destino}</div>
    </Link>
  );
}

export default function MisServicios() {
  const { user } = useAuth();
  const [vista, setVista] = useState('pendientes');
  const { data, error, cargando } = useApi(`/servicios/mios${vista === 'historial' ? '?historial=1' : ''}`, [vista]);
  const items = data || [];

  // Agrupa por día
  const grupos = [];
  for (const s of items) {
    const dia = esHoy(s.programadoPara) ? 'Hoy' : diaLargo(s.programadoPara);
    const g = grupos.find((x) => x.dia === dia);
    if (g) g.items.push(s); else grupos.push({ dia, items: [s] });
  }

  return (
    <>
      <h1>Hola, {user?.nombre?.split(' ')[0]}</h1>
      <p className="muted">Tus servicios asignados.</p>
      <div className="mt"><Seg value={vista} onChange={setVista} options={[{ value: 'pendientes', label: 'Pendientes' }, { value: 'historial', label: 'Historial' }]} /></div>
      <ErrorMsg error={error} />
      {cargando && !data ? <Spinner /> : items.length === 0 ? (
        <div className="empty">{vista === 'historial' ? 'Aún no tienes servicios terminados.' : 'No tienes servicios pendientes.'}</div>
      ) : grupos.map((g) => (
        <section key={g.dia}>
          <div className="section-title">{g.dia}</div>
          <div className="stack-sm">{g.items.map((s) => <Tarjeta key={s._id} s={s} />)}</div>
        </section>
      ))}
    </>
  );
}
