import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { aInputLocal, numero } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Avatar, ErrorMsg, Field, Skeleton } from '../../components/ui.jsx';
import AddressInput from '../../components/AddressInput.jsx';
import { MapaRuta } from '../../components/Ruta.jsx';
import { useToast } from '../../components/Toast.jsx';

const VACIO = {
  cliente: { nombre: '', correo: '', telefono: '' },
  vehiculo: { placa: '', marca: '', modelo: '', color: '' },
  programadoPara: '', duracionMin: 120,
  origen: { direccion: '' }, destino: { direccion: '' },
  notas: '', conductor: '',
};

function enHoras(h, base = new Date()) {
  const d = new Date(base); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0); d.setTime(d.getTime() + h * 3600000);
  return aInputLocal(d);
}
function hoyA(hh) { const d = new Date(); d.setHours(hh, 0, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); return aInputLocal(d); }

const lugar = (texto, u) => ({ direccion: texto || '', ...(u ? { lat: u.lat, lng: u.lng, placeId: u.placeId } : {}) });
const ubic = (l) => (l?.lat != null ? { lat: l.lat, lng: l.lng, placeId: l.placeId || '' } : null);

function Seccion({ n, titulo, sub, children }) {
  return (
    <div className="card stack">
      <div className="row" style={{ gap: 12 }}>
        <span style={{ width: 28, height: 28, borderRadius: 9, background: 'var(--ink)', color: 'var(--amber)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 13 }}>{n}</span>
        <div><h2>{titulo}</h2>{sub && <div className="xs muted">{sub}</div>}</div>
      </div>
      {children}
    </div>
  );
}

export default function ServicioForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const nav = useNavigate();
  const toast = useToast();
  const { data: conductores } = useApi('/conductores');
  const { data: existente, cargando } = useApi(editando ? `/servicios/${id}` : null);
  const [f, setF] = useState({ ...VACIO, programadoPara: enHoras(1) });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [placaInfo, setPlacaInfo] = useState('');
  const [dispo, setDispo] = useState({});

  useEffect(() => {
    if (!existente) return;
    setF({
      cliente: { ...VACIO.cliente, ...existente.cliente },
      vehiculo: { ...VACIO.vehiculo, ...existente.vehiculo },
      programadoPara: aInputLocal(existente.programadoPara),
      duracionMin: existente.duracionMin || 120,
      origen: lugar(existente.origen, existente.origenUbicacion),
      destino: lugar(existente.destino, existente.destinoUbicacion),
      notas: existente.notas || '',
      conductor: existente.conductor?._id || '',
    });
  }, [existente]);

  const set = (path, value) => setF((prev) => {
    const [a, b] = path.split('.');
    return b ? { ...prev, [a]: { ...prev[a], [b]: value } } : { ...prev, [a]: value };
  });

  // Disponibilidad de todos los conductores para el horario elegido
  const activos = (conductores || []).filter((c) => c.activo);
  useEffect(() => {
    if (!activos.length || !f.programadoPara) return;
    const t = setTimeout(async () => {
      const res = {};
      await Promise.all(activos.map(async (c) => {
        try {
          const qs = new URLSearchParams({ conductor: c.id, fecha: new Date(f.programadoPara).toISOString(), duracion: f.duracionMin });
          if (editando) qs.set('excluir', id);
          res[c.id] = await api(`/servicios/agenda/disponibilidad?${qs}`);
        } catch { /* sin dato */ }
      }));
      setDispo(res);
    }, 250);
    return () => clearTimeout(t);
  }, [conductores, f.programadoPara, f.duracionMin]); // eslint-disable-line react-hooks/exhaustive-deps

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
      setPlacaInfo(r.fuente === 'historial' ? 'Cliente frecuente: completamos los datos de su último servicio.' : 'Datos completados por la consulta de placa.');
    } catch { /* sin autocompletar */ }
  }

  async function submit(e) {
    e.preventDefault();
    setError(null);
    if (!f.origen.direccion.trim() || !f.destino.direccion.trim()) { setError(new Error('Indica el origen y el destino')); return; }
    setEnviando(true);
    try {
      const body = {
        ...f,
        origen: f.origen.direccion.trim(), destino: f.destino.direccion.trim(),
        origenUbicacion: ubic(f.origen), destinoUbicacion: ubic(f.destino),
        programadoPara: new Date(f.programadoPara).toISOString(), conductor: f.conductor || null,
      };
      const s = editando
        ? await api(`/servicios/${id}`, { method: 'PATCH', body })
        : await api('/servicios', { method: 'POST', body });
      toast(editando ? 'Cambios guardados' : `Servicio ${numero(s.numero)} creado${s.conductor ? ` y asignado a ${s.conductor.nombre.split(' ')[0]}` : ''}`);
      nav(`/admin/servicios/${s._id}`);
    } catch (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setEnviando(false);
    }
  }

  if (editando && cargando) return <div className="stack"><Skeleton h={40} w={260} /><Skeleton h={300} r={18} /></div>;
  const elegido = activos.find((c) => c.id === f.conductor);
  const cruceElegido = f.conductor && dispo[f.conductor] && !dispo[f.conductor].libre;

  return (
    <form onSubmit={submit} style={{ maxWidth: 900 }}>
      <Link to={editando ? `/admin/servicios/${id}` : '/admin/servicios'} className="back"><Icon name="left" size={18} />Volver</Link>
      <div className="page-head"><div><h1>{editando ? `Editar ${numero(existente?.numero)}` : 'Nuevo servicio'}</h1><p className="muted">Los mismos datos de la hoja de conformidad, en un minuto.</p></div></div>

      <div className="stack">
        <ErrorMsg error={error} />

        <Seccion n="1" titulo="Vehículo" sub="Escribe la placa: si ya vino antes, completamos el resto.">
          <div className="grid2">
            <Field label="Placa" hint={placaInfo}>
              <input className="input mono" value={f.vehiculo.placa} onChange={(e) => set('vehiculo.placa', e.target.value.toUpperCase())} onBlur={buscarPlaca} placeholder="ABC-123" required style={{ letterSpacing: '.06em', fontWeight: 600 }} />
            </Field>
            <Field label="Marca"><input className="input" value={f.vehiculo.marca} onChange={(e) => set('vehiculo.marca', e.target.value)} placeholder="Toyota" /></Field>
            <Field label="Modelo"><input className="input" value={f.vehiculo.modelo} onChange={(e) => set('vehiculo.modelo', e.target.value)} placeholder="Yaris" /></Field>
            <Field label="Color"><input className="input" value={f.vehiculo.color} onChange={(e) => set('vehiculo.color', e.target.value)} placeholder="Gris" /></Field>
          </div>
        </Seccion>

        <Seccion n="2" titulo="Cliente">
          <div className="grid2">
            <Field label="Nombre"><input className="input" value={f.cliente.nombre} onChange={(e) => set('cliente.nombre', e.target.value)} required autoComplete="off" /></Field>
            <Field label="Celular"><input className="input" type="tel" inputMode="tel" value={f.cliente.telefono} onChange={(e) => set('cliente.telefono', e.target.value)} placeholder="9XX XXX XXX" /></Field>
          </div>
          <Field label="Correo" hint="Le enviaremos el acta de conformidad en PDF al terminar.">
            <input className="input" type="email" value={f.cliente.correo} onChange={(e) => set('cliente.correo', e.target.value)} placeholder="cliente@correo.com" />
          </Field>
        </Seccion>

        <Seccion n="3" titulo="Ruta y horario">
          <Field label="Recojo (origen)"><AddressInput value={f.origen} onChange={(v) => set('origen', v)} placeholder="Busca la dirección de recojo" required icon="pin" /></Field>
          <Field label="Destino"><AddressInput value={f.destino} onChange={(v) => set('destino', v)} placeholder="Busca la dirección de destino" required icon="flag" /></Field>
          {(f.origen.lat != null || f.destino.lat != null) && (
            <div>
              <MapaRuta origen={f.origen} destino={f.destino} onMover={(cual, c) => set(cual, { ...f[cual], ...c })} />
              <p className="xs muted" style={{ marginTop: 6 }}>¿El punto no es exacto? Arrastra el pin A o B en el mapa.</p>
            </div>
          )}
          <div className="grid2">
            <Field label="Fecha y hora de recojo">
              <input className="input" type="datetime-local" value={f.programadoPara} onChange={(e) => set('programadoPara', e.target.value)} required />
            </Field>
            <Field label="Duración estimada">
              <select className="input" value={f.duracionMin} onChange={(e) => set('duracionMin', Number(e.target.value))}>
                {[60, 90, 120, 180, 240, 360].map((m) => <option key={m} value={m}>{m < 120 ? `${m} min` : `${m / 60} horas`}</option>)}
              </select>
            </Field>
          </div>
          <div className="chips">
            {[['En 1 hora', enHoras(1)], ['En 2 horas', enHoras(2)], ['Hoy 8 p. m.', hoyA(20)], ['Hoy 10 p. m.', hoyA(22)]].map(([l, v]) => (
              <button type="button" key={l} className={`chip${f.programadoPara === v ? ' on' : ''}`} onClick={() => set('programadoPara', v)}><Icon name="clock" size={14} />{l}</button>
            ))}
          </div>
          <Field label="Notas para el conductor (opcional)"><textarea className="input" value={f.notas} onChange={(e) => set('notas', e.target.value)} placeholder="Ej.: el cliente espera en el lobby del edificio" style={{ minHeight: 70 }} /></Field>
        </Seccion>

        <Seccion n="4" titulo="Conductor" sub="Verde: libre en ese horario. Puedes dejarlo sin asignar.">
          {!conductores ? <Skeleton h={120} r={14} /> : (
            <div className="opt-list">
              <button type="button" className="opt" style={!f.conductor ? { borderColor: 'var(--ink)', background: 'var(--surface-2)' } : undefined} onClick={() => set('conductor', '')}>
                <span className="oic" style={{ background: 'var(--bg-2)' }}><Icon name="user" size={18} /></span>
                <span className="grow"><b>Sin asignar por ahora</b><div className="xs muted">Podrás asignarlo después</div></span>
                {!f.conductor && <Icon name="check" size={18} strokeWidth={2.6} />}
              </button>
              {activos.map((c) => {
                const d = dispo[c.id];
                const on = f.conductor === c.id;
                return (
                  <button type="button" key={c.id} className="opt" onClick={() => set('conductor', c.id)}
                    style={on ? { borderColor: 'var(--ink)', background: 'var(--surface-2)' } : undefined}>
                    <Avatar nombre={c.nombre} size={40} />
                    <span className="grow">
                      <b>{c.nombre}</b>
                      <div className="xs muted">{c.stats?.hoy || 0} servicio(s) hoy{c.stats?.promedio ? ` · ★ ${c.stats.promedio}` : ''}</div>
                    </span>
                    {d && (d.libre ? <span className="pill g">Libre</span> : <span className="pill r">Ocupado · {numero(d.cruce.numero)}</span>)}
                    {on && <Icon name="check" size={18} strokeWidth={2.6} />}
                  </button>
                );
              })}
            </div>
          )}
          {cruceElegido && <div className="alert alert-warn"><Icon name="alert" size={18} /><span>{elegido?.nombre} ya tiene el servicio {numero(dispo[f.conductor].cruce.numero)} en ese horario. Elige otra hora u otro conductor.</span></div>}
        </Seccion>

        <div className="row" style={{ justifyContent: 'flex-end', position: 'sticky', bottom: 'calc(84px + var(--safe-b))', zIndex: 5 }}>
          <Link to={editando ? `/admin/servicios/${id}` : '/admin/servicios'} className="btn btn-out btn-lg desktop-only">Cancelar</Link>
          <button className="btn btn-pri btn-lg" disabled={enviando || cruceElegido} style={{ boxShadow: 'var(--sh-3)', minWidth: 220 }}>
            {enviando ? <div className="spinner" /> : <Icon name={f.conductor ? 'send' : 'check'} size={18} />}
            {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : f.conductor ? `Crear y asignar a ${elegido?.nombre.split(' ')[0] || ''}` : 'Crear servicio'}
          </button>
        </div>
      </div>
    </form>
  );
}
