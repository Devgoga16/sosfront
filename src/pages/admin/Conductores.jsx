import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { waLink, telLimpio } from '../../lib/format.js';
import Icon from '../../components/Icon.jsx';
import { Avatar, Empty, ErrorMsg, Field, SkeletonList } from '../../components/ui.jsx';
import { Sheet, useConfirm } from '../../components/Sheet.jsx';
import { useToast } from '../../components/Toast.jsx';

const VACIO = { nombre: '', email: '', telefono: '', dni: '', password: '' };

function claveAleatoria() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => a[n % a.length]).join('');
}

export default function Conductores() {
  const { data, error, cargando, recargar } = useApi('/conductores', [], { refresco: 45000 });
  const toast = useToast();
  const confirmar = useConfirm();
  const [nuevo, setNuevo] = useState(false);
  const [f, setF] = useState(VACIO);
  const [formError, setFormError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [creado, setCreado] = useState(null);

  async function crear(e) {
    e.preventDefault();
    setFormError(null); setEnviando(true);
    try {
      await api('/conductores', { method: 'POST', body: f });
      setCreado({ ...f });
      setF(VACIO);
      recargar({ silencioso: true });
    } catch (err) { setFormError(err); }
    finally { setEnviando(false); }
  }

  async function toggle(c) {
    if (c.activo && !(await confirmar({ titulo: `¿Desactivar a ${c.nombre}?`, texto: 'No podrá iniciar sesión ni recibir servicios hasta que lo vuelvas a activar.', accion: 'Desactivar', peligro: true }))) return;
    try {
      await api(`/conductores/${c.id}`, { method: 'PATCH', body: { activo: !c.activo } });
      toast(c.activo ? `${c.nombre} desactivado` : `${c.nombre} activado`);
      recargar({ silencioso: true });
    } catch (err) { toast(err.message, 'error'); }
  }

  const lista = data || [];
  const activos = lista.filter((c) => c.activo);

  return (
    <>
      <div className="page-head">
        <div><h1>Conductores</h1><p className="muted">{activos.length} activos · {lista.reduce((a, c) => a + c.stats.enCurso, 0)} en ruta ahora</p></div>
        <button className="btn btn-pri" onClick={() => { setNuevo(true); setCreado(null); setFormError(null); setF({ ...VACIO, password: claveAleatoria() }); }}><Icon name="plus" size={18} strokeWidth={2.6} />Agregar conductor</button>
      </div>

      <ErrorMsg error={error} />
      {cargando && !data ? <SkeletonList n={4} h={150} /> : lista.length === 0 ? (
        <div className="card"><Empty icon="users" titulo="Aún no hay conductores" texto="Agrega a tu equipo para empezar a asignar servicios." /></div>
      ) : (
        <div className="grid3 stagger" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))' }}>
          {lista.map((c) => (
            <div key={c.id} className="card" style={!c.activo ? { opacity: 0.6 } : undefined}>
              <div className="row">
                <Avatar nombre={c.nombre} size={48} />
                <div className="grow">
                  <div className="b truncate" style={{ fontSize: 16 }}>{c.nombre}</div>
                  <div className="xs muted truncate">{c.email}</div>
                </div>
                {c.stats.enCurso > 0 ? <span className="pill b">En ruta</span> : !c.activo ? <span className="pill x">Inactivo</span> : <span className="pill g">Disponible</span>}
              </div>
              <div className="grid3 mt" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                {[['Hoy', c.stats.hoy], ['Cerrados', c.stats.cerrados], ['Nota', c.stats.promedio ? `★ ${c.stats.promedio}` : '—']].map(([l, v]) => (
                  <div key={l} style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 12, padding: '8px 10px' }}>
                    <div className="xs muted">{l}</div><div className="bb mono" style={{ fontSize: 17 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="row mt" style={{ gap: 8 }}>
                {c.telefono && <a className="btn btn-sm btn-out" href={`tel:${telLimpio(c.telefono)}`} aria-label={`Llamar a ${c.nombre}`}><Icon name="phone" size={15} /></a>}
                {c.telefono && <a className="btn btn-sm btn-wa" href={waLink(c.telefono)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${c.nombre}`}><Icon name="whatsapp" size={15} /></a>}
                <button className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => toggle(c)}><Icon name="power" size={15} />{c.activo ? 'Desactivar' : 'Activar'}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Sheet open={nuevo} onClose={() => setNuevo(false)} title={creado ? 'Conductor agregado' : 'Agregar conductor'}
        footer={creado ? (
          <>
            {creado.telefono && <a className="btn btn-wa" target="_blank" rel="noreferrer" href={waLink(creado.telefono, `Hola ${creado.nombre.split(' ')[0]}, ya tienes acceso a la app de SOS Conductores.\nUsuario: ${creado.email}\nContraseña: ${creado.password}\nIngresa en: ${window.location.origin}`)}><Icon name="whatsapp" size={16} />Enviar acceso</a>}
            <button className="btn btn-dark" onClick={() => setNuevo(false)}>Listo</button>
          </>
        ) : null}>
        {creado ? (
          <div className="stack-sm">
            <div className="alert alert-ok"><Icon name="check" size={18} /><span>{creado.nombre} ya puede ingresar a la app.</span></div>
            <div className="card card-pad-sm" style={{ background: 'var(--surface-2)' }}>
              <div className="xs muted">Usuario</div><div className="b">{creado.email}</div>
              <div className="xs muted mt-sm">Contraseña inicial</div><div className="b mono">{creado.password}</div>
            </div>
            <p className="xs muted">Compártela solo con el conductor. Podrás cambiarla después.</p>
          </div>
        ) : (
          <form className="stack" onSubmit={crear} id="form-conductor">
            <ErrorMsg error={formError} />
            <Field label="Nombre completo"><input className="input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required autoFocus /></Field>
            <Field label="Correo (para iniciar sesión)"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field>
            <div className="grid2">
              <Field label="Celular"><input className="input" type="tel" inputMode="tel" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} placeholder="9XX XXX XXX" /></Field>
              <Field label="DNI"><input className="input" inputMode="numeric" maxLength={8} value={f.dni} onChange={(e) => setF({ ...f, dni: e.target.value.replace(/\D/g, '') })} /></Field>
            </div>
            <Field label="Contraseña inicial" hint="Generamos una segura; puedes cambiarla.">
              <div className="row" style={{ gap: 8 }}>
                <input className="input mono" value={f.password} minLength={8} onChange={(e) => setF({ ...f, password: e.target.value })} required />
                <button type="button" className="icon-btn" style={{ border: '1px solid var(--line-2)', width: 46, height: 46 }} onClick={() => setF({ ...f, password: claveAleatoria() })} aria-label="Generar otra contraseña"><Icon name="refresh" size={18} /></button>
              </div>
            </Field>
            <button className="btn btn-pri btn-lg" disabled={enviando}>{enviando ? <div className="spinner" /> : <Icon name="plus" size={18} />}Agregar conductor</button>
          </form>
        )}
      </Sheet>
    </>
  );
}
