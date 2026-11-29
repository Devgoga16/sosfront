import { useState } from 'react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { ErrorMsg, Field, Spinner } from '../../components/ui.jsx';

const VACIO = { nombre: '', email: '', telefono: '', dni: '', password: '' };

export default function Conductores() {
  const { data, error, cargando, recargar } = useApi('/conductores');
  const [f, setF] = useState(VACIO);
  const [formError, setFormError] = useState(null);
  const [ok, setOk] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function crear(e) {
    e.preventDefault();
    setFormError(null); setOk(''); setEnviando(true);
    try {
      await api('/conductores', { method: 'POST', body: f });
      setOk(`${f.nombre} ya puede ingresar con su correo y la contraseña indicada.`);
      setF(VACIO);
      recargar();
    } catch (err) { setFormError(err); }
    finally { setEnviando(false); }
  }

  async function toggle(c) {
    await api(`/conductores/${c.id}`, { method: 'PATCH', body: { activo: !c.activo } });
    recargar();
  }

  return (
    <>
      <div className="page-head"><div><h1>Conductores</h1><p className="muted">Quienes pueden recibir servicios en la app.</p></div></div>
      <div className="grid2" style={{ alignItems: 'start' }}>
        <div className="stack-sm">
          <ErrorMsg error={error} />
          {cargando && !data ? <Spinner /> : (data || []).length === 0 ? <div className="card empty">Aún no hay conductores.</div> : (data || []).map((c) => (
            <div className="card row between" key={c.id}>
              <div>
                <b>{c.nombre}</b> {!c.activo && <span className="pill x">Inactivo</span>}
                <div className="small muted">{c.email}{c.telefono ? ` · ${c.telefono}` : ''}</div>
              </div>
              <button className="btn btn-sm btn-out" onClick={() => toggle(c)}>{c.activo ? 'Desactivar' : 'Activar'}</button>
            </div>
          ))}
        </div>
        <form className="card stack" onSubmit={crear}>
          <h2>Agregar conductor</h2>
          <ErrorMsg error={formError} />
          {ok && <div className="alert alert-ok">{ok}</div>}
          <Field label="Nombre completo"><input className="input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></Field>
          <Field label="Correo (para iniciar sesión)"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field>
          <div className="grid2">
            <Field label="Teléfono"><input className="input" type="tel" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></Field>
            <Field label="DNI"><input className="input" inputMode="numeric" value={f.dni} onChange={(e) => setF({ ...f, dni: e.target.value })} /></Field>
          </div>
          <Field label="Contraseña inicial" hint="Mínimo 8 caracteres. Compártela con el conductor por un medio seguro.">
            <input className="input" type="password" autoComplete="new-password" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
          </Field>
          <button className="btn btn-pri" disabled={enviando}>{enviando ? 'Guardando…' : 'Agregar conductor'}</button>
        </form>
      </div>
    </>
  );
}
