import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { aInputLocal, numero } from '../../lib/format.js';
import { ErrorMsg, Field, Spinner } from '../../components/ui.jsx';

const VACIO = {
  cliente: { nombre: '', correo: '', telefono: '' },
  vehiculo: { placa: '', marca: '', modelo: '', color: '' },
  programadoPara: '', duracionMin: 120, origen: '', destino: '', notas: '', conductor: '',
};

function proximaHora() {
  const d = new Date(Date.now() + 3600000);
  d.setMinutes(0, 0, 0);
  return aInputLocal(d);
}

export default function ServicioForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const nav = useNavigate();
  const { data: conductores } = useApi('/conductores');
  const { data: existente, cargando } = useApi(editando ? `/servicios/${id}` : null);
  const [f, setF] = useState({ ...VACIO, programadoPara: proximaHora() });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [placaInfo, setPlacaInfo] = useState('');
  const [dispo, setDispo] = useState(null);

  useEffect(() => {
    if (!existente) return;
    setF({
      cliente: { ...VACIO.cliente, ...existente.cliente },
      vehiculo: { ...VACIO.vehiculo, ...existente.vehiculo },
      programadoPara: aInputLocal(existente.programadoPara),
      duracionMin: existente.duracionMin || 120,
      origen: existente.origen, destino: existente.destino, notas: existente.notas || '',
      conductor: existente.conductor?._id || '',
    });
  }, [existente]);

  const set = (path, value) => setF((prev) => {
    const [a, b] = path.split('.');
    return b ? { ...prev, [a]: { ...prev[a], [b]: value } } : { ...prev, [a]: value };
  });

  // Disponibilidad del conductor en el horario elegido
  useEffect(() => {
    setDispo(null);
    if (!f.conductor || !f.programadoPara) return;
    const t = setTimeout(async () => {
      try {
        const qs = new URLSearchParams({ conductor: f.conductor, fecha: new Date(f.programadoPara).toISOString(), duracion: f.duracionMin });
        if (editando) qs.set('excluir', id);
        setDispo(await api(`/servicios/agenda/disponibilidad?${qs}`));
      } catch { /* sin datos de disponibilidad */ }
    }, 250);
    return () => clearTimeout(t);
  }, [f.conductor, f.programadoPara, f.duracionMin, editando, id]);

  async function buscarPlaca() {
    const placa = f.vehiculo.placa.trim();
    if (placa.length < 5 || editando) return;
    try {
      const r = await api(`/vehiculos/placa/${encodeURIComponent(placa)}`);
      if (!r.encontrado) { setPlacaInfo(''); return; }
      setF((prev) => ({
        ...prev,
        vehiculo: { ...prev.vehiculo, marca: prev.vehiculo.marca || r.marca, modelo: prev.vehiculo.modelo || r.modelo, color: prev.vehiculo.color || r.color },
        cliente: r.cliente && !prev.cliente.nombre ? { ...prev.cliente, ...r.cliente } : prev.cliente,
      }));
      setPlacaInfo(r.fuente === 'historial' ? 'Datos completados con el último servicio de esta placa.' : 'Datos completados por consulta de placa.');
    } catch { /* sin autocompletar */ }
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const body = { ...f, programadoPara: new Date(f.programadoPara).toISOString(), conductor: f.conductor || null };
      const s = editando
        ? await api(`/servicios/${id}`, { method: 'PATCH', body })
        : await api('/servicios', { method: 'POST', body });
      nav(`/admin/servicios/${s._id}`);
    } catch (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setEnviando(false);
    }
  }

  if (editando && cargando) return <Spinner />;
  const activos = (conductores || []).filter((c) => c.activo);

  return (
    <form onSubmit={submit} style={{ maxWidth: 860 }}>
      <div className="page-head">
        <div>
          <Link to={editando ? `/admin/servicios/${id}` : '/admin'} className="back">← Volver</Link>
          <h1>{editando ? `Editar servicio ${numero(existente?.numero)}` : 'Nuevo servicio'}</h1>
        </div>
      </div>
      <div className="stack">
        <ErrorMsg error={error} />

        <div className="card stack">
          <h2>Vehículo</h2>
          <div className="grid2">
            <Field label="Placa" hint={placaInfo || 'Al salir del campo, se completan los datos si la placa ya fue atendida.'}>
              <input className="input mono" value={f.vehiculo.placa} onChange={(e) => set('vehiculo.placa', e.target.value.toUpperCase())} onBlur={buscarPlaca} placeholder="ABC-123" required />
            </Field>
            <Field label="Marca"><input className="input" value={f.vehiculo.marca} onChange={(e) => set('vehiculo.marca', e.target.value)} /></Field>
            <Field label="Modelo"><input className="input" value={f.vehiculo.modelo} onChange={(e) => set('vehiculo.modelo', e.target.value)} /></Field>
            <Field label="Color"><input className="input" value={f.vehiculo.color} onChange={(e) => set('vehiculo.color', e.target.value)} /></Field>
          </div>
        </div>

        <div className="card stack">
          <h2>Cliente</h2>
          <div className="grid2">
            <Field label="Nombre"><input className="input" value={f.cliente.nombre} onChange={(e) => set('cliente.nombre', e.target.value)} required /></Field>
            <Field label="Teléfono"><input className="input" type="tel" value={f.cliente.telefono} onChange={(e) => set('cliente.telefono', e.target.value)} /></Field>
            <Field label="Correo" hint="Se le enviará el acta de conformidad en PDF.">
              <input className="input" type="email" value={f.cliente.correo} onChange={(e) => set('cliente.correo', e.target.value)} />
            </Field>
          </div>
        </div>

        <div className="card stack">
          <h2>Servicio</h2>
          <div className="grid2">
            <Field label="Fecha y hora programada"><input className="input" type="datetime-local" value={f.programadoPara} onChange={(e) => set('programadoPara', e.target.value)} required /></Field>
            <Field label="Duración estimada">
              <select className="input" value={f.duracionMin} onChange={(e) => set('duracionMin', Number(e.target.value))}>
                {[60, 90, 120, 180, 240, 360].map((m) => <option key={m} value={m}>{m < 120 ? `${m} min` : `${m / 60} horas`}</option>)}
              </select>
            </Field>
            <Field label="Lugar de origen (recojo)"><input className="input" value={f.origen} onChange={(e) => set('origen', e.target.value)} required /></Field>
            <Field label="Lugar de destino"><input className="input" value={f.destino} onChange={(e) => set('destino', e.target.value)} required /></Field>
          </div>
          <Field label="Notas para el conductor (opcional)"><textarea className="input" value={f.notas} onChange={(e) => set('notas', e.target.value)} /></Field>
        </div>

        <div className="card stack">
          <h2>Asignación</h2>
          <Field label="Conductor" hint="Puedes dejarlo sin asignar y asignarlo después.">
            <select className="input" value={f.conductor} onChange={(e) => set('conductor', e.target.value)}>
              <option value="">Sin asignar</option>
              {activos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </Field>
          {dispo && (dispo.libre
            ? <div className="alert alert-ok">El conductor está libre en ese horario.</div>
            : <div className="alert alert-warn">El conductor ya tiene el servicio {numero(dispo.cruce.numero)} en ese horario.</div>)}
        </div>

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Link to={editando ? `/admin/servicios/${id}` : '/admin'} className="btn btn-out">Cancelar</Link>
          <button className="btn btn-pri" disabled={enviando || (dispo && !dispo.libre)}>
            {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : f.conductor ? 'Crear y asignar' : 'Crear servicio'}
          </button>
        </div>
      </div>
    </form>
  );
}
